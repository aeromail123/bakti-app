-- BAKTI: profil orang tua + catatan persetujuan dokumen.
-- Password TIDAK pernah disimpan di sini; Supabase Auth yang mengelolanya (auth.users).

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- 1. Versi Syarat & Ketentuan / Kebijakan Privasi yang pernah berlaku -------------
create table public.legal_documents (
  document_type text not null check (document_type in ('terms', 'privacy')),
  version       text not null check (char_length(version) between 1 and 40),
  is_active     boolean not null default false,
  published_at  timestamptz not null default now(),
  primary key (document_type, version)
);
-- Hanya boleh ada satu versi aktif per jenis dokumen.
create unique index legal_documents_one_active on public.legal_documents (document_type) where is_active;

insert into public.legal_documents (document_type, version, is_active) values
  ('terms',   '0.1-draf', true),
  ('privacy', '0.1-draf', true);

-- 2. Profil ----------------------------------------------------------------------
create table public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  -- Baru ada satu role. Tambahkan role lain lewat migration saat modulnya dibangun.
  role       text not null default 'parent' check (role in ('parent')),
  full_name  text not null check (char_length(btrim(full_name)) between 2 and 100),
  phone      text not null check (phone ~ '^\+[1-9][0-9]{7,14}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Bukti persetujuan (hanya bertambah, tidak bisa diubah pengguna) --------------
create table public.policy_consents (
  id            bigint generated always as identity primary key,
  user_id       uuid not null references auth.users (id) on delete cascade,
  document_type text not null,
  version       text not null,
  accepted_at   timestamptz not null default now(),
  foreign key (document_type, version) references public.legal_documents (document_type, version),
  unique (user_id, document_type, version)
);
create index policy_consents_document_idx on public.policy_consents (document_type, version);

-- 4. Row Level Security + hak akses minimum ---------------------------------------
alter table public.legal_documents enable row level security;
alter table public.profiles        enable row level security;
alter table public.policy_consents enable row level security;

revoke all on public.legal_documents, public.profiles, public.policy_consents from anon, authenticated;
grant select on public.legal_documents to anon, authenticated;
grant select on public.profiles, public.policy_consents to authenticated;
-- Role sengaja tidak termasuk: pengguna tidak boleh menaikkan perannya sendiri.
grant update (full_name, phone) on public.profiles to authenticated;

create policy "Dokumen legal dapat dibaca siapa pun" on public.legal_documents
  for select to anon, authenticated using (true);
create policy "Pengguna membaca profilnya sendiri" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "Pengguna mengubah profilnya sendiri" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "Pengguna membaca persetujuannya sendiri" on public.policy_consents
  for select to authenticated using ((select auth.uid()) = user_id);

-- 5. updated_at otomatis ----------------------------------------------------------
create function private.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;
create trigger profiles_touch_updated_at before update on public.profiles
  for each row execute function private.touch_updated_at();

-- 6. Setiap akun baru wajib membawa data valid + persetujuan versi aktif -----------
-- Berjalan dalam transaksi pembuatan akun: bila gagal, akun ikut batal dibuat.
create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  if (select count(*) from public.legal_documents d
      where d.is_active
        and ((d.document_type = 'terms'   and d.version = meta ->> 'terms_version')
          or (d.document_type = 'privacy' and d.version = meta ->> 'privacy_version'))) <> 2 then
    raise exception 'BAKTI: persetujuan dokumen yang berlaku wajib ada';
  end if;

  insert into public.profiles (id, full_name, phone)
  values (new.id, btrim(meta ->> 'full_name'), meta ->> 'phone');

  insert into public.policy_consents (user_id, document_type, version) values
    (new.id, 'terms',   meta ->> 'terms_version'),
    (new.id, 'privacy', meta ->> 'privacy_version');
  return new;
end $$;
revoke all on function private.handle_new_user(), private.touch_updated_at() from public, anon, authenticated;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

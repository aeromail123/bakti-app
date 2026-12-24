-- BAKTI-QU Tahap 2: usia, onboarding, role & permission, audit log, hapus akun.
-- Pola: fungsi inti berada di schema `private` (security definer); schema `public` hanya berisi
-- pembungkus tipis yang boleh dipanggil aplikasi.

-- 1. Profil ----------------------------------------------------------------------
alter table public.profiles
  alter column phone drop not null, -- nomor handphone kini opsional
  add column birth_date   date check (birth_date >= date '1900-01-01'),
  add column focus_areas  text[] not null default '{}'
    check (focus_areas <@ array['learning', 'habits', 'growth', 'family']),
  add column onboarded_at timestamptz;

comment on column public.profiles.birth_date is 'Hanya diisi lewat pendaftaran atau complete_onboarding(); tidak bisa diubah pengguna.';
comment on column public.profiles.role is 'Tidak dipakai lagi. Digantikan kelompok usia, user_roles, dan Parent Mode (Tahap 6).';

grant update (focus_areas) on public.profiles to authenticated;

create function private.age_group(p_birth_date date) returns text
language sql stable set search_path = '' as $$
  select case
    when p_birth_date is null then null
    when years < 13 then 'child'
    when years < 18 then 'teen'
    else 'adult'
  end
  from (select extract(year from age((now() at time zone 'Asia/Jakarta')::date, p_birth_date)) as years) a
$$;

-- 2. Role dan permission ----------------------------------------------------------
-- Pengguna biasa tidak punya baris di user_roles; tabel ini hanya untuk peran pengelola.
create table public.roles (
  key         text primary key,
  name        text not null,
  description text not null
);
create table public.permissions (
  key         text primary key,
  description text not null
);
create table public.role_permissions (
  role_key       text not null references public.roles (key),
  permission_key text not null references public.permissions (key),
  primary key (role_key, permission_key)
);
create index role_permissions_permission_idx on public.role_permissions (permission_key);
create table public.user_roles (
  user_id    uuid not null references auth.users (id) on delete cascade,
  role_key   text not null references public.roles (key),
  granted_at timestamptz not null default now(),
  primary key (user_id, role_key)
);
create index user_roles_role_idx on public.user_roles (role_key);

insert into public.roles (key, name, description) values
  ('content_editor',   'Editor Konten',   'Menulis dan mengubah materi'),
  ('content_reviewer', 'Reviewer Konten', 'Meninjau materi sebelum terbit'),
  ('admin',            'Admin',           'Mengelola pengguna dan penerbitan materi'),
  ('super_admin',      'Super Admin',     'Mengelola role dan melihat audit log');
insert into public.permissions (key, description) values
  ('content.write',   'Membuat dan mengubah materi'),
  ('content.review',  'Menyetujui atau menolak materi'),
  ('content.publish', 'Menerbitkan dan mengarsipkan materi'),
  ('users.read',      'Melihat daftar pengguna tanpa data privat'),
  ('audit.read',      'Melihat audit log'),
  ('roles.manage',    'Memberi dan mencabut role');
insert into public.role_permissions (role_key, permission_key) values
  ('content_editor', 'content.write'),
  ('content_reviewer', 'content.review'),
  ('admin', 'content.write'), ('admin', 'content.publish'), ('admin', 'users.read'),
  ('super_admin', 'content.publish'), ('super_admin', 'users.read'), ('super_admin', 'audit.read'), ('super_admin', 'roles.manage');

create function private.has_permission(p_permission text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.role_permissions rp on rp.role_key = ur.role_key
    where ur.user_id = (select auth.uid()) and rp.permission_key = p_permission
  )
$$;

-- 3. Audit log ---------------------------------------------------------------------
-- actor_id sengaja tanpa foreign key: catatan tetap ada setelah akun pelaku dihapus.
create table public.audit_logs (
  id         bigint generated always as identity primary key,
  actor_id   uuid,
  action     text not null,
  entity     text not null,
  entity_id  text not null,
  details    jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index audit_logs_created_idx on public.audit_logs (created_at desc);

create function private.log_audit(p_action text, p_entity text, p_entity_id text, p_details jsonb default '{}'::jsonb) returns void
language sql security definer set search_path = '' as $$
  insert into public.audit_logs (actor_id, action, entity, entity_id, details)
  values ((select auth.uid()), p_action, p_entity, p_entity_id, p_details)
$$;

create function private.audit_user_roles() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  changed public.user_roles := coalesce(new, old);
begin
  perform private.log_audit(
    case tg_op when 'INSERT' then 'role.granted' else 'role.revoked' end,
    'user', changed.user_id::text, jsonb_build_object('role', changed.role_key));
  return null;
end $$;
create trigger user_roles_audit after insert or delete on public.user_roles
  for each row execute function private.audit_user_roles();

create function private.audit_role_permissions() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  changed public.role_permissions := coalesce(new, old);
begin
  perform private.log_audit(
    case tg_op when 'INSERT' then 'permission.granted' else 'permission.revoked' end,
    'role', changed.role_key, jsonb_build_object('permission', changed.permission_key));
  return null;
end $$;
create trigger role_permissions_audit after insert or delete on public.role_permissions
  for each row execute function private.audit_role_permissions();

-- 4. Row Level Security ------------------------------------------------------------
alter table public.roles            enable row level security;
alter table public.permissions      enable row level security;
alter table public.role_permissions enable row level security;
alter table public.user_roles       enable row level security;
alter table public.audit_logs       enable row level security;

revoke all on public.roles, public.permissions, public.role_permissions, public.user_roles, public.audit_logs from anon, authenticated;
grant select on public.roles, public.permissions, public.role_permissions, public.user_roles, public.audit_logs to authenticated;

create policy "Pengelola role membaca daftar role" on public.roles
  for select to authenticated using ((select private.has_permission('roles.manage')));
create policy "Pengelola role membaca daftar permission" on public.permissions
  for select to authenticated using ((select private.has_permission('roles.manage')));
create policy "Pengelola role membaca isi role" on public.role_permissions
  for select to authenticated using ((select private.has_permission('roles.manage')));
create policy "Pengguna membaca role miliknya, pengelola membaca semua" on public.user_roles
  for select to authenticated using (user_id = (select auth.uid()) or (select private.has_permission('roles.manage')));
create policy "Pemilik izin audit membaca audit log" on public.audit_logs
  for select to authenticated using ((select private.has_permission('audit.read')));
-- Tidak ada kebijakan tulis: perubahan role hanya lewat set_user_role(), audit hanya lewat trigger/fungsi.

-- 5. Pendaftaran: hanya usia 18+ ---------------------------------------------------
-- Akun remaja dibuat dari profil anak dengan persetujuan orang tua (Tahap 6).
create or replace function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  meta  jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  birth date  := (meta ->> 'birth_date')::date;
begin
  if (select count(*) from public.legal_documents d
      where d.is_active
        and ((d.document_type = 'terms'   and d.version = meta ->> 'terms_version')
          or (d.document_type = 'privacy' and d.version = meta ->> 'privacy_version'))) <> 2 then
    raise exception 'BAKTI: persetujuan dokumen yang berlaku wajib ada';
  end if;
  if private.age_group(birth) is distinct from 'adult' then
    raise exception 'BAKTI: pendaftaran mandiri hanya untuk usia 18 tahun ke atas';
  end if;

  insert into public.profiles (id, full_name, phone, birth_date)
  values (new.id, btrim(meta ->> 'full_name'), nullif(meta ->> 'phone', ''), birth);

  insert into public.policy_consents (user_id, document_type, version) values
    (new.id, 'terms',   meta ->> 'terms_version'),
    (new.id, 'privacy', meta ->> 'privacy_version');

  -- Metadata auth ikut tertulis di token sesi, jadi data pribadi tidak disimpan ganda di sana.
  update auth.users set raw_user_meta_data = meta - array['full_name', 'phone', 'birth_date', 'terms_version', 'privacy_version']
  where id = new.id;
  return new;
end $$;

update auth.users
set raw_user_meta_data = raw_user_meta_data - array['full_name', 'phone', 'birth_date', 'terms_version', 'privacy_version']
where raw_user_meta_data ?| array['full_name', 'phone', 'birth_date', 'terms_version', 'privacy_version'];

-- 6. Ringkasan akun dan onboarding -------------------------------------------------
create function private.my_account() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'age_group', private.age_group(p.birth_date),
    'onboarded', p.onboarded_at is not null,
    'pending_documents', coalesce((
      select jsonb_agg(d.document_type order by d.document_type desc)
      from public.legal_documents d
      where d.is_active and not exists (
        select 1 from public.policy_consents c
        where c.user_id = p.id and c.document_type = d.document_type and c.version = d.version)), '[]'::jsonb),
    'permissions', coalesce((
      select jsonb_agg(distinct rp.permission_key)
      from public.user_roles ur join public.role_permissions rp on rp.role_key = ur.role_key
      where ur.user_id = p.id), '[]'::jsonb))
  from public.profiles p
  where p.id = (select auth.uid())
$$;

create function private.complete_onboarding(p_birth_date date, p_focus_areas text[], p_terms_version text, p_privacy_version text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  account public.profiles;
  doc     record;
begin
  select * into account from public.profiles where id = (select auth.uid()) for update;
  if account.id is null then raise exception 'NOT_AUTHENTICATED'; end if;

  -- Tanggal lahir hanya bisa diisi sekali.
  account.birth_date := coalesce(account.birth_date, p_birth_date);
  if account.birth_date is null then raise exception 'BIRTH_DATE_REQUIRED'; end if;
  if private.age_group(account.birth_date) <> 'adult' then raise exception 'UNDERAGE'; end if;

  for doc in
    select d.document_type, d.version from public.legal_documents d
    where d.is_active and not exists (
      select 1 from public.policy_consents c
      where c.user_id = account.id and c.document_type = d.document_type and c.version = d.version)
  loop
    if doc.version is distinct from (case doc.document_type when 'terms' then p_terms_version else p_privacy_version end) then
      raise exception 'CONSENT_REQUIRED';
    end if;
    insert into public.policy_consents (user_id, document_type, version) values (account.id, doc.document_type, doc.version);
  end loop;

  update public.profiles
  set birth_date = account.birth_date, focus_areas = coalesce(p_focus_areas, '{}'), onboarded_at = coalesce(onboarded_at, now())
  where id = account.id;
end $$;

-- 7. Memberi dan mencabut role -----------------------------------------------------
create function private.set_user_role(p_user_id uuid, p_role text, p_granted boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.has_permission('roles.manage') then raise exception 'FORBIDDEN'; end if;
  -- Mencegah menaikkan hak sendiri sekaligus menjamin selalu tersisa satu super admin.
  if p_user_id = (select auth.uid()) then raise exception 'CANNOT_CHANGE_OWN_ROLE'; end if;
  if p_granted then
    insert into public.user_roles (user_id, role_key) values (p_user_id, p_role) on conflict do nothing;
  else
    delete from public.user_roles where user_id = p_user_id and role_key = p_role;
  end if;
end $$;

-- 8. Menghapus akun sendiri --------------------------------------------------------
create function private.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  last_password_login bigint;
begin
  if me is null then raise exception 'NOT_AUTHENTICATED'; end if;

  -- Password harus baru saja dimasukkan; sesi lama yang tertinggal terbuka tidak cukup.
  select max((m ->> 'timestamp')::bigint) into last_password_login
  from jsonb_array_elements(coalesce((select auth.jwt()) -> 'amr', '[]'::jsonb)) m
  where m ->> 'method' = 'password';
  if last_password_login is null or last_password_login < extract(epoch from now()) - 600 then
    raise exception 'REAUTHENTICATION_REQUIRED';
  end if;

  perform pg_advisory_xact_lock(hashtext('bakti.super_admin'));
  if exists (select 1 from public.user_roles where user_id = me and role_key = 'super_admin')
    and not exists (select 1 from public.user_roles where user_id <> me and role_key = 'super_admin') then
    raise exception 'LAST_SUPER_ADMIN';
  end if;

  perform private.log_audit('account.deleted', 'user', me::text);
  delete from auth.users where id = me; -- profil, persetujuan, dan role ikut terhapus (cascade)
end $$;

-- 9. Pembungkus yang boleh dipanggil aplikasi ----------------------------------------
create function public.my_account() returns jsonb
language sql stable security invoker set search_path = '' as $$ select private.my_account() $$;
create function public.complete_onboarding(p_birth_date date, p_focus_areas text[], p_terms_version text, p_privacy_version text) returns void
language sql security invoker set search_path = '' as $$ select private.complete_onboarding(p_birth_date, p_focus_areas, p_terms_version, p_privacy_version) $$;
create function public.set_user_role(p_user_id uuid, p_role text, p_granted boolean) returns void
language sql security invoker set search_path = '' as $$ select private.set_user_role(p_user_id, p_role, p_granted) $$;
create function public.delete_my_account() returns void
language sql security invoker set search_path = '' as $$ select private.delete_my_account() $$;

revoke all on all functions in schema private from public, anon, authenticated;
revoke all on function public.my_account(), public.complete_onboarding(date, text[], text, text),
  public.set_user_role(uuid, text, boolean), public.delete_my_account() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.has_permission(text), private.my_account(), private.complete_onboarding(date, text[], text, text),
  private.set_user_role(uuid, text, boolean), private.delete_my_account() to authenticated;
grant execute on function public.my_account(), public.complete_onboarding(date, text[], text, text),
  public.set_user_role(uuid, text, boolean), public.delete_my_account() to authenticated;

-- 10. Dokumen legal versi baru (kini menyebut tanggal lahir, batas usia, dan hapus akun) --
update public.legal_documents set is_active = false where is_active;
insert into public.legal_documents (document_type, version, is_active) values
  ('terms',   '0.2-draf', true),
  ('privacy', '0.2-draf', true);

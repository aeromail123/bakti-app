-- BAKTI-QU Tahap 6: keluarga, profil anak, akun remaja dengan persetujuan orang tua, kegiatan, dan apresiasi.
-- Keluarga dan anak tidak bisa dibaca atau ditulis langsung; semuanya lewat fungsi yang memeriksa hubungan keluarga.

insert into public.permissions (key, description) values ('settings.manage', 'Mengatur fitur aplikasi');
insert into public.role_permissions (role_key, permission_key) values ('super_admin', 'settings.manage');
create table public.feature_configurations (
  key         text primary key,
  description text not null,
  enabled     boolean not null default false,
  updated_at  timestamptz not null default now()
);
insert into public.feature_configurations (key, description, enabled) values
  ('teen_accounts', 'Akun mandiri remaja 13-17 tahun. Nyalakan setelah dokumen persetujuan ditinjau ahli hukum.', false);

-- 1. Tabel ---------------------------------------------------------------------------
create table public.families (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(btrim(name)) between 2 and 60),
  created_at timestamptz not null default now()
);
create table public.family_relationships (
  user_id    uuid primary key references auth.users (id) on delete cascade, -- satu orang tua, satu keluarga
  family_id  uuid not null references public.families (id) on delete cascade,
  relation   text not null check (relation in ('father', 'mother', 'guardian')),
  created_at timestamptz not null default now()
);
create index family_relationships_family_idx on public.family_relationships (family_id);
create table public.children (
  id             uuid primary key default gen_random_uuid(),
  family_id      uuid not null references public.families (id) on delete cascade,
  full_name      text not null check (char_length(btrim(full_name)) between 2 and 100),
  birth_date     date not null check (birth_date >= date '1900-01-01'),
  user_id        uuid unique references auth.users (id) on delete set null, -- terisi setelah punya akun sendiri
  access_active  boolean not null default true,
  -- Diatur oleh remaja sendiri, bukan orang tua.
  share_learning boolean not null default true,
  share_activity boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index children_family_idx on public.children (family_id);
create trigger children_touch before update on public.children for each row execute function private.touch_updated_at();

-- Undangan sekali pakai: akun untuk anak, atau orang tua kedua. Yang disimpan hanya hash kodenya.
create table public.child_account_links (
  id         uuid primary key default gen_random_uuid(),
  family_id  uuid not null references public.families (id) on delete cascade,
  child_id   uuid references public.children (id) on delete cascade, -- kosong berarti undangan orang tua
  email      text not null check (char_length(email) between 5 and 254),
  code_hash  bytea not null unique,
  created_by uuid references auth.users (id) on delete set null,
  expires_at timestamptz not null default now() + interval '7 days',
  used_at    timestamptz,
  created_at timestamptz not null default now()
);
create index child_account_links_family_idx on public.child_account_links (family_id);
create index child_account_links_child_idx on public.child_account_links (child_id);
create index child_account_links_creator_idx on public.child_account_links (created_by);

-- Hanya bertambah: setiap persetujuan dan pencabutannya menjadi baris baru.
create table public.consent_records (
  id           bigint generated always as identity primary key,
  family_id    uuid not null references public.families (id) on delete cascade,
  child_id     uuid references public.children (id) on delete set null,
  given_by     uuid references auth.users (id) on delete set null,
  consent_type text not null check (consent_type in ('child_profile', 'child_account')),
  granted      boolean not null,
  version      text not null default 'anak-0.1-draf',
  created_at   timestamptz not null default now()
);
create index consent_records_family_idx on public.consent_records (family_id, created_at desc);
create index consent_records_child_idx on public.consent_records (child_id);
create index consent_records_giver_idx on public.consent_records (given_by);

-- Misi yang dicatat orang tua untuk anak tanpa akun. Dipindahkan ke akun anak saat ditautkan.
create table public.child_activity_records (
  child_id     uuid not null references public.children (id) on delete cascade,
  activity_id  uuid not null references public.activities (id) on delete cascade,
  period_start date not null,
  created_at   timestamptz not null default now(),
  primary key (child_id, activity_id, period_start)
);
create index child_activity_records_activity_idx on public.child_activity_records (activity_id);

create table public.family_events (
  id         uuid primary key default gen_random_uuid(),
  family_id  uuid not null references public.families (id) on delete cascade,
  title      text not null check (char_length(btrim(title)) between 3 and 100),
  note       text not null default '' check (char_length(note) <= 1000),
  kind       text not null default 'activity' check (kind in ('activity', 'challenge', 'event')),
  event_date date not null,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index family_events_family_idx on public.family_events (family_id, event_date);
create index family_events_creator_idx on public.family_events (created_by);
create table public.family_event_participants (
  event_id   uuid not null references public.family_events (id) on delete cascade,
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (event_id, user_id)
);
create index family_event_participants_user_idx on public.family_event_participants (user_id);

create table public.appreciations (
  id         uuid primary key default gen_random_uuid(),
  family_id  uuid not null references public.families (id) on delete cascade,
  from_user  uuid not null default auth.uid() references auth.users (id) on delete cascade,
  to_user    uuid references auth.users (id) on delete cascade,
  to_child   uuid references public.children (id) on delete cascade,
  message    text not null check (char_length(btrim(message)) between 3 and 300),
  created_at timestamptz not null default now(),
  check (num_nonnulls(to_user, to_child) = 1)
);
create index appreciations_family_idx on public.appreciations (family_id, created_at desc);
create index appreciations_from_idx on public.appreciations (from_user);
create index appreciations_to_user_idx on public.appreciations (to_user);
create index appreciations_to_child_idx on public.appreciations (to_child);

-- 2. Siapa boleh apa -------------------------------------------------------------------
create function private.my_child_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select id from public.children where user_id = (select auth.uid()) and (access_active or private.age_group(birth_date) = 'adult')
$$;
create function private.is_parent() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.family_relationships where user_id = (select auth.uid()))
$$;
create function private.my_family_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select coalesce((select family_id from public.family_relationships where user_id = (select auth.uid())),
                  (select family_id from public.children where id = private.my_child_id()))
$$;
-- Remaja tanpa izin orang tua yang masih berlaku tidak mendapat akses materi maupun misi.
create or replace function private.my_age_group() returns text
language sql stable security definer set search_path = '' as $$
  select case private.age_group(birth_date) when 'adult' then 'adult' when 'teen' then case when private.my_child_id() is not null then 'teen' end end
  from public.profiles where id = (select auth.uid())
$$;
create function private.can_appreciate(p_to_user uuid, p_to_child uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.family_relationships where user_id = p_to_user and family_id = private.my_family_id() and user_id <> (select auth.uid()))
      or exists (select 1 from public.children where id = p_to_child and family_id = private.my_family_id() and user_id is distinct from (select auth.uid()))
$$;
create function private.recently_authenticated() returns boolean
language sql stable set search_path = '' as $$
  select coalesce(max((m ->> 'timestamp')::bigint) >= extract(epoch from now()) - 600, false)
  from jsonb_array_elements(coalesce((select auth.jwt()) -> 'amr', '[]'::jsonb)) m
  where m ->> 'method' = 'password'
$$;
create function private.activity_open(p_activity_id uuid, p_period_start date) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.activities a where a.id = p_activity_id and a.status = 'published'
      and (a.starts_on is null or a.starts_on <= current_date + 1) and (a.ends_on is null or a.ends_on >= current_date - 1)
      and case a.period
        when 'daily' then p_period_start between current_date - 1 and current_date + 1
        else p_period_start in (date_trunc('week', current_date - 1)::date, date_trunc('week', current_date + 1)::date) end)
$$;
-- Anak di keluarga saya, hanya bila saya orang tuanya.
create function private.require_my_child(p_child_id uuid) returns public.children
language plpgsql stable security definer set search_path = '' as $$
declare c public.children;
begin
  if not private.is_parent() then raise exception 'FORBIDDEN'; end if;
  select * into c from public.children where id = p_child_id and family_id = private.my_family_id();
  if c.id is null then raise exception 'NOT_FOUND'; end if;
  return c;
end $$;

-- 3. Mode Orang Tua dan profil anak ------------------------------------------------------
create function private.start_family(p_name text, p_relation text) returns void
language plpgsql security definer set search_path = '' as $$
declare f uuid;
begin
  if private.my_age_group() is distinct from 'adult' then raise exception 'ADULT_ONLY'; end if;
  if private.my_family_id() is not null then raise exception 'ALREADY_IN_FAMILY'; end if;
  insert into public.families (name) values (btrim(p_name)) returning id into f;
  insert into public.family_relationships (user_id, family_id, relation) values ((select auth.uid()), f, p_relation);
  perform private.log_audit('family.created', 'family', f::text);
end $$;

create function private.save_child(p_id uuid, p_full_name text, p_birth_date date, p_consent boolean) returns uuid
language plpgsql security definer set search_path = '' as $$
declare c public.children;
begin
  if not private.is_parent() then raise exception 'FORBIDDEN'; end if;
  if p_birth_date > current_date + 1 or private.age_group(p_birth_date) = 'adult' then raise exception 'NOT_A_CHILD'; end if;
  if p_id is null then
    if p_consent is not true then raise exception 'CONSENT_REQUIRED'; end if;
    if (select count(*) from public.children where family_id = private.my_family_id()) >= 20 then raise exception 'TOO_MANY_CHILDREN'; end if;
    insert into public.children (family_id, full_name, birth_date) values (private.my_family_id(), btrim(p_full_name), p_birth_date) returning * into c;
    insert into public.consent_records (family_id, child_id, given_by, consent_type, granted) values (c.family_id, c.id, (select auth.uid()), 'child_profile', true);
  else
    c := private.require_my_child(p_id);
    -- Setelah anak punya akun, nama dan tanggal lahir menjadi milik akunnya.
    if c.user_id is not null then raise exception 'CHILD_HAS_ACCOUNT'; end if;
    update public.children set full_name = btrim(p_full_name), birth_date = p_birth_date where id = c.id;
  end if;
  return c.id;
end $$;

create function private.create_invite(p_child_id uuid, p_email text, p_consent boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare
  c    public.children;
  code text := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));
  mail text := lower(btrim(p_email));
begin
  if not private.is_parent() then raise exception 'FORBIDDEN'; end if;
  if mail !~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$' then raise exception 'INVALID_EMAIL'; end if;
  if p_child_id is not null then
    c := private.require_my_child(p_child_id);
    if not (select enabled from public.feature_configurations where key = 'teen_accounts') then raise exception 'FEATURE_DISABLED'; end if;
    if c.user_id is not null then raise exception 'CHILD_HAS_ACCOUNT'; end if;
    if private.age_group(c.birth_date) <> 'teen' then raise exception 'AGE_NOT_ALLOWED'; end if;
    if p_consent is not true then raise exception 'CONSENT_REQUIRED'; end if;
    insert into public.consent_records (family_id, child_id, given_by, consent_type, granted) values (c.family_id, c.id, (select auth.uid()), 'child_account', true);
  end if;
  -- Undangan lama untuk tujuan yang sama tidak berlaku lagi.
  delete from public.child_account_links where family_id = private.my_family_id() and child_id is not distinct from p_child_id and used_at is null;
  insert into public.child_account_links (family_id, child_id, email, code_hash, created_by)
  values (private.my_family_id(), p_child_id, mail, sha256(convert_to(code, 'UTF8')), (select auth.uid()));
  perform private.log_audit('family.invited', case when p_child_id is null then 'family' else 'child' end, coalesce(p_child_id, private.my_family_id())::text);
  return substr(code, 1, 4) || '-' || substr(code, 5, 4) || '-' || substr(code, 9, 4);
end $$;

-- Kode dan email harus cocok keduanya. Mengunci baris agar satu kode tidak terpakai dua kali.
create function private.take_invite(p_code text, p_email text, p_for_child boolean) returns public.child_account_links
language plpgsql security definer set search_path = '' as $$
declare i public.child_account_links;
begin
  select * into i from public.child_account_links
  where code_hash = sha256(convert_to(upper(regexp_replace(coalesce(p_code, ''), '[^0-9A-Za-z]', '', 'g')), 'UTF8'))
    and email = lower(btrim(p_email)) and used_at is null and expires_at > now() and (child_id is not null) = p_for_child
  for update;
  if i.id is null then raise exception 'INVALID_INVITE'; end if;
  update public.child_account_links set used_at = now() where id = i.id;
  return i;
end $$;

create function private.accept_parent_invite(p_code text, p_relation text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  i  public.child_account_links;
begin
  if private.my_age_group() is distinct from 'adult' then raise exception 'ADULT_ONLY'; end if;
  if private.my_family_id() is not null then raise exception 'ALREADY_IN_FAMILY'; end if;
  i := private.take_invite(p_code, (select email from auth.users where id = me), false);
  insert into public.family_relationships (user_id, family_id, relation) values (me, i.family_id, p_relation);
  perform private.log_audit('family.joined', 'family', i.family_id::text);
end $$;

-- Mencabut atau memulihkan izin orang tua atas akun anak.
create function private.set_child_access(p_child_id uuid, p_active boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare c public.children := private.require_my_child(p_child_id);
begin
  if c.user_id is null or private.age_group(c.birth_date) = 'adult' then raise exception 'NOT_FOUND'; end if;
  if c.access_active = p_active then return; end if;
  update public.children set access_active = p_active where id = c.id;
  insert into public.consent_records (family_id, child_id, given_by, consent_type, granted) values (c.family_id, c.id, (select auth.uid()), 'child_account', p_active);
  perform private.log_audit('child.access_changed', 'child', c.id::text, jsonb_build_object('active', p_active));
end $$;

create function private.set_my_sharing(p_learning boolean, p_activity boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare c uuid := private.my_child_id();
begin
  if c is null then raise exception 'FORBIDDEN'; end if;
  update public.children set share_learning = p_learning, share_activity = p_activity where id = c;
  perform private.log_audit('child.sharing_changed', 'child', c::text, jsonb_build_object('learning', p_learning, 'activity', p_activity));
end $$;

-- Menghapus profil anak; bila anak masih di bawah umur dan punya akun, akunnya ikut dihapus.
create function private.delete_child(p_child_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare c public.children := private.require_my_child(p_child_id);
begin
  if not private.recently_authenticated() then raise exception 'REAUTHENTICATION_REQUIRED'; end if;
  perform private.log_audit('child.deleted', 'child', c.id::text, jsonb_build_object('had_account', c.user_id is not null));
  delete from public.children where id = c.id;
  if c.user_id is not null and private.age_group(c.birth_date) <> 'adult' then delete from auth.users where id = c.user_id; end if;
end $$;

-- Orang tua terakhir tidak boleh meninggalkan akun remaja tanpa penanggung jawab.
create function private.check_can_leave_family() returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if private.is_parent()
    and not exists (select 1 from public.family_relationships where family_id = private.my_family_id() and user_id <> (select auth.uid()))
    and exists (select 1 from public.children where family_id = private.my_family_id() and user_id is not null and private.age_group(birth_date) <> 'adult') then
    raise exception 'HAS_CHILD_ACCOUNT';
  end if;
end $$;
create function private.leave_family() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_parent() then raise exception 'FORBIDDEN'; end if;
  if not private.recently_authenticated() then raise exception 'REAUTHENTICATION_REQUIRED'; end if;
  perform private.check_can_leave_family();
  perform private.log_audit('family.left', 'family', private.my_family_id()::text);
  delete from public.family_relationships where user_id = (select auth.uid());
end $$;
create function private.remove_empty_family() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.families f where f.id = old.family_id and not exists (select 1 from public.family_relationships r where r.family_id = f.id);
  return null;
end $$;
create trigger family_relationships_cleanup after delete on public.family_relationships
  for each row execute function private.remove_empty_family();

-- 4. Membaca data keluarga ----------------------------------------------------------------
create function private.my_family() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', f.id, 'name', f.name, 'is_parent', private.is_parent(), 'my_child_id', private.my_child_id(),
    'parents', (select jsonb_agg(jsonb_build_object('user_id', r.user_id, 'name', p.full_name, 'relation', r.relation) order by r.created_at)
                from public.family_relationships r join public.profiles p on p.id = r.user_id where r.family_id = f.id),
    'children', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', c.id, 'user_id', c.user_id, 'name', coalesce(p.full_name, c.full_name), 'age_group', private.age_group(c.birth_date),
        -- Tanggal lahir dan status akses hanya untuk orang tua dan anak itu sendiri.
        'birth_date', case when private.is_parent() then c.birth_date end,
        'access_active', case when private.is_parent() then c.access_active end,
        'share_learning', case when private.is_parent() or c.id = private.my_child_id() then c.share_learning end,
        'share_activity', case when private.is_parent() or c.id = private.my_child_id() then c.share_activity end,
        'invited_until', case when private.is_parent() then (select max(i.expires_at) from public.child_account_links i where i.child_id = c.id and i.used_at is null and i.expires_at > now()) end
      ) order by c.birth_date)
      from public.children c left join public.profiles p on p.id = c.user_id where c.family_id = f.id), '[]'::jsonb))
  from public.families f where f.id = private.my_family_id()
$$;

-- Hanya jumlah, tanpa isi. Jurnal, refleksi, target, dan nama kebiasaan tidak pernah disertakan.
create function private.child_summary(p_child_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  c     public.children := private.require_my_child(p_child_id);
  since date := current_date - 30;
begin
  if c.user_id is null then
    return jsonb_build_object('missions', (select count(*) from public.child_activity_records r where r.child_id = c.id and r.period_start >= since));
  end if;
  if private.age_group(c.birth_date) = 'adult' then return '{}'::jsonb; end if;
  return (case when c.share_learning then jsonb_build_object(
      'lessons', (select count(*) from public.learning_progress l where l.user_id = c.user_id and l.completed_at >= since),
      'quizzes', (select count(distinct q.content_id) from public.quiz_attempts q where q.user_id = c.user_id and q.created_at >= since)) else '{}'::jsonb end)
    || (case when c.share_activity then jsonb_build_object(
      'missions', (select count(*) from public.activity_completions a where a.user_id = c.user_id and a.period_start >= since),
      'habits', (select count(*) from public.habit_records h where h.user_id = c.user_id and h.done_on >= since),
      'badges', (select count(*) from public.user_badges b where b.user_id = c.user_id and b.awarded_at >= since)) else '{}'::jsonb end);
end $$;

-- 5. Pendaftaran: dewasa mandiri, atau remaja dengan undangan orang tua ----------------------
create or replace function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  meta  jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  birth date  := (meta ->> 'birth_date')::date;
  i     public.child_account_links;
begin
  if (select count(*) from public.legal_documents d
      where d.is_active
        and ((d.document_type = 'terms'   and d.version = meta ->> 'terms_version')
          or (d.document_type = 'privacy' and d.version = meta ->> 'privacy_version'))) <> 2 then
    raise exception 'BAKTI: persetujuan dokumen yang berlaku wajib ada';
  end if;
  if meta ? 'invite_code' then
    if not (select enabled from public.feature_configurations where key = 'teen_accounts') then raise exception 'BAKTI: akun remaja belum dibuka'; end if;
    i := private.take_invite(meta ->> 'invite_code', new.email, true);
    select c.birth_date into birth from public.children c where c.id = i.child_id and c.user_id is null for update;
    if private.age_group(birth) is distinct from 'teen' then raise exception 'BAKTI: undangan tidak berlaku'; end if;
  elsif private.age_group(birth) is distinct from 'adult' then
    raise exception 'BAKTI: pendaftaran mandiri hanya untuk usia 18 tahun ke atas';
  end if;

  insert into public.profiles (id, full_name, phone, birth_date)
  values (new.id, btrim(meta ->> 'full_name'), nullif(meta ->> 'phone', ''), birth);
  insert into public.policy_consents (user_id, document_type, version) values
    (new.id, 'terms',   meta ->> 'terms_version'),
    (new.id, 'privacy', meta ->> 'privacy_version');

  if i.child_id is not null then
    -- Profil anak yang sudah ada disambungkan, bukan dibuat ulang; riwayat misinya ikut pindah.
    update public.children set user_id = new.id, access_active = true where id = i.child_id;
    insert into public.activity_completions (user_id, activity_id, period_start, created_at)
    select new.id, r.activity_id, r.period_start, r.created_at from public.child_activity_records r where r.child_id = i.child_id;
    delete from public.child_activity_records where child_id = i.child_id;
    perform private.log_audit('child.account_linked', 'child', i.child_id::text);
  end if;

  update auth.users set raw_user_meta_data = meta - array['full_name', 'phone', 'birth_date', 'terms_version', 'privacy_version', 'invite_code']
  where id = new.id;
  return new;
end $$;

create or replace function private.my_account() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'age_group', private.age_group(p.birth_date),
    'onboarded', p.onboarded_at is not null,
    'access_paused', private.age_group(p.birth_date) = 'teen' and private.my_child_id() is null,
    'is_parent', private.is_parent(),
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

create or replace function private.complete_onboarding(p_birth_date date, p_focus_areas text[], p_terms_version text, p_privacy_version text) returns void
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
  if private.age_group(account.birth_date) <> 'adult' and private.my_child_id() is null then raise exception 'UNDERAGE'; end if;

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

create or replace function private.set_user_role(p_user_id uuid, p_role text, p_granted boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.has_permission('roles.manage') then raise exception 'FORBIDDEN'; end if;
  if p_user_id = (select auth.uid()) then raise exception 'CANNOT_CHANGE_OWN_ROLE'; end if;
  if p_granted then
    if (select private.age_group(birth_date) from public.profiles where id = p_user_id) is distinct from 'adult' then raise exception 'ADULT_ONLY'; end if;
    insert into public.user_roles (user_id, role_key) values (p_user_id, p_role) on conflict do nothing;
  else
    delete from public.user_roles where user_id = p_user_id and role_key = p_role;
  end if;
end $$;

create or replace function private.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid());
begin
  if me is null then raise exception 'NOT_AUTHENTICATED'; end if;
  -- Password harus baru saja dimasukkan; sesi lama yang tertinggal terbuka tidak cukup.
  if not private.recently_authenticated() then raise exception 'REAUTHENTICATION_REQUIRED'; end if;
  perform pg_advisory_xact_lock(hashtext('bakti.super_admin'));
  if exists (select 1 from public.user_roles where user_id = me and role_key = 'super_admin')
    and not exists (select 1 from public.user_roles where user_id <> me and role_key = 'super_admin') then
    raise exception 'LAST_SUPER_ADMIN';
  end if;
  perform private.check_can_leave_family();
  perform private.log_audit('account.deleted', 'user', me::text);
  delete from auth.users where id = me; -- profil, persetujuan, dan role ikut terhapus (cascade)
end $$;

-- 6. Hak akses ------------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['feature_configurations', 'families', 'family_relationships', 'children', 'child_account_links', 'consent_records',
                           'child_activity_records', 'family_events', 'family_event_participants', 'appreciations'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;
grant select on public.feature_configurations, public.consent_records, public.child_activity_records, public.family_events,
  public.family_event_participants, public.appreciations to authenticated;

create policy "Status fitur dapat dibaca" on public.feature_configurations for select to authenticated using (true);
create policy "Pengelola mengatur fitur" on public.feature_configurations for update to authenticated
  using ((select private.has_permission('settings.manage'))) with check ((select private.has_permission('settings.manage')));
grant update (enabled) on public.feature_configurations to authenticated;
create function private.audit_features() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform private.log_audit('feature.changed', 'feature', new.key, jsonb_build_object('enabled', new.enabled));
  return null;
end $$;
create trigger feature_configurations_audit after update on public.feature_configurations for each row execute function private.audit_features();
create trigger feature_configurations_touch before update on public.feature_configurations for each row execute function private.touch_updated_at();

create policy "Orang tua membaca riwayat izin keluarganya" on public.consent_records for select to authenticated
  using (family_id = (select private.my_family_id()) and (select private.is_parent()));

-- Memeriksa anak lewat fungsi karena tabel children tertutup.
create function private.is_managed_child(p_child_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.is_parent() and exists (select 1 from public.children where id = p_child_id and family_id = private.my_family_id() and user_id is null)
$$;
create policy "Orang tua membaca catatan anak tanpa akun" on public.child_activity_records for select to authenticated using (private.is_managed_child(child_id));
create policy "Orang tua mencatat untuk anak tanpa akun" on public.child_activity_records for insert to authenticated
  with check (private.is_managed_child(child_id) and private.activity_open(activity_id, period_start));
create policy "Orang tua membatalkan catatan" on public.child_activity_records for delete to authenticated using (private.is_managed_child(child_id));
grant insert (child_id, activity_id, period_start), delete on public.child_activity_records to authenticated;

create policy "Anggota keluarga membaca kegiatan" on public.family_events for select to authenticated using (family_id = (select private.my_family_id()));
create policy "Anggota keluarga membuat kegiatan" on public.family_events for insert to authenticated
  with check (family_id = (select private.my_family_id()) and created_by = (select auth.uid()));
create policy "Pembuat atau orang tua mengubah kegiatan" on public.family_events for update to authenticated
  using (family_id = (select private.my_family_id()) and (created_by = (select auth.uid()) or (select private.is_parent())))
  with check (family_id = (select private.my_family_id()));
create policy "Pembuat atau orang tua menghapus kegiatan" on public.family_events for delete to authenticated
  using (family_id = (select private.my_family_id()) and (created_by = (select auth.uid()) or (select private.is_parent())));
grant insert (family_id, title, note, kind, event_date), update (title, note, kind, event_date), delete on public.family_events to authenticated;

create policy "Anggota keluarga melihat peserta" on public.family_event_participants for select to authenticated
  using (exists (select 1 from public.family_events e where e.id = event_id));
create policy "Ikut kegiatan atas nama sendiri" on public.family_event_participants for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.family_events e where e.id = event_id));
create policy "Batal ikut" on public.family_event_participants for delete to authenticated using (user_id = (select auth.uid()));
grant insert (event_id), delete on public.family_event_participants to authenticated;

create policy "Pengirim dan penerima membaca apresiasi" on public.appreciations for select to authenticated
  using (family_id = (select private.my_family_id()) and (from_user = (select auth.uid()) or to_user = (select auth.uid())
    or to_child = (select private.my_child_id()) or private.is_managed_child(to_child)));
create policy "Mengirim apresiasi dalam keluarga" on public.appreciations for insert to authenticated
  with check (family_id = (select private.my_family_id()) and from_user = (select auth.uid()) and private.can_appreciate(to_user, to_child));
create policy "Pengirim atau penerima menghapus apresiasi" on public.appreciations for delete to authenticated
  using (family_id = (select private.my_family_id()) and (from_user = (select auth.uid()) or to_user = (select auth.uid()) or to_child = (select private.my_child_id())));
grant insert (family_id, to_user, to_child, message), delete on public.appreciations to authenticated;

-- 7. Pembungkus ------------------------------------------------------------------------------
create function public.start_family(p_name text, p_relation text) returns void language sql security invoker set search_path = '' as $$ select private.start_family(p_name, p_relation) $$;
create function public.save_child(p_id uuid, p_full_name text, p_birth_date date, p_consent boolean) returns uuid language sql security invoker set search_path = '' as $$ select private.save_child(p_id, p_full_name, p_birth_date, p_consent) $$;
create function public.create_invite(p_child_id uuid, p_email text, p_consent boolean) returns text language sql security invoker set search_path = '' as $$ select private.create_invite(p_child_id, p_email, p_consent) $$;
create function public.accept_parent_invite(p_code text, p_relation text) returns void language sql security invoker set search_path = '' as $$ select private.accept_parent_invite(p_code, p_relation) $$;
create function public.set_child_access(p_child_id uuid, p_active boolean) returns void language sql security invoker set search_path = '' as $$ select private.set_child_access(p_child_id, p_active) $$;
create function public.set_my_sharing(p_learning boolean, p_activity boolean) returns void language sql security invoker set search_path = '' as $$ select private.set_my_sharing(p_learning, p_activity) $$;
create function public.delete_child(p_child_id uuid) returns void language sql security invoker set search_path = '' as $$ select private.delete_child(p_child_id) $$;
create function public.leave_family() returns void language sql security invoker set search_path = '' as $$ select private.leave_family() $$;
create function public.my_family() returns jsonb language sql stable security invoker set search_path = '' as $$ select private.my_family() $$;
create function public.child_summary(p_child_id uuid) returns jsonb language sql stable security invoker set search_path = '' as $$ select private.child_summary(p_child_id) $$;

do $$
declare f text;
begin
  foreach f in array array['start_family(text, text)', 'save_child(uuid, text, date, boolean)', 'create_invite(uuid, text, boolean)', 'accept_parent_invite(text, text)',
    'set_child_access(uuid, boolean)', 'set_my_sharing(boolean, boolean)', 'delete_child(uuid)', 'leave_family()', 'my_family()', 'child_summary(uuid)'] loop
    execute format('revoke all on function public.%s, private.%s from public, anon, authenticated', f, f);
    execute format('grant execute on function public.%s, private.%s to authenticated', f, f);
  end loop;
end $$;
revoke all on function private.my_child_id(), private.is_parent(), private.my_family_id(), private.can_appreciate(uuid, uuid), private.recently_authenticated(),
  private.activity_open(uuid, date), private.require_my_child(uuid), private.take_invite(text, text, boolean), private.check_can_leave_family(),
  private.remove_empty_family(), private.audit_features(), private.is_managed_child(uuid) from public, anon, authenticated;
grant execute on function private.my_child_id(), private.is_parent(), private.my_family_id(), private.can_appreciate(uuid, uuid),
  private.activity_open(uuid, date), private.is_managed_child(uuid) to authenticated;

-- 8. Dokumen legal kini menyebut keluarga dan akun remaja -----------------------------------
update public.legal_documents set is_active = false where is_active;
insert into public.legal_documents (document_type, version, is_active) values ('terms', '0.3-draf', true), ('privacy', '0.4-draf', true);

-- BAKTI-QU Tahap 7: notifikasi, pengumuman, pengelolaan pengguna, analitik, dan audit log.

insert into public.permissions (key, description) values
  ('users.manage', 'Menangguhkan dan memulihkan akun'), ('notifications.send', 'Mengirim pengumuman'), ('analytics.read', 'Melihat statistik gabungan');
insert into public.role_permissions (role_key, permission_key)
select r, p from unnest(array['admin', 'super_admin']) r, unnest(array['users.manage', 'notifications.send', 'analytics.read']) p;

-- 1. Notifikasi -----------------------------------------------------------------------
create table public.notification_settings (
  user_id     uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  achievement boolean not null default true,
  family      boolean not null default true,
  content     boolean not null default true,
  info        boolean not null default true,
  seen_at     timestamptz not null default '-infinity'
);
create table public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  kind       text not null check (kind in ('achievement', 'family')),
  title      text not null,
  body       text not null default '',
  link       text not null check (link ~ '^/[a-z]'),
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);

-- Pengumuman untuk banyak orang: satu baris, tampil sendiri saat jadwalnya tiba.
create table public.announcements (
  id         uuid primary key default gen_random_uuid(),
  kind       text not null default 'info' check (kind in ('info', 'content')),
  title      text not null check (char_length(btrim(title)) between 3 and 100),
  body       text not null default '' check (char_length(body) <= 500),
  link       text check (link ~ '^/[a-z]' and char_length(link) <= 200),
  age_groups text[] not null default '{teen,adult}' check (age_groups <@ array['teen', 'adult'] and cardinality(age_groups) > 0),
  publish_at timestamptz not null default now(),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index announcements_publish_idx on public.announcements (publish_at desc);
create index announcements_creator_idx on public.announcements (created_by);

create function private.notify_user(p_user uuid, p_kind text, p_title text, p_body text, p_link text) returns void
language sql security definer set search_path = '' as $$
  insert into public.notifications (user_id, kind, title, body, link)
  select p_user, p_kind, p_title, p_body, p_link
  where p_user is not null and p_user is distinct from (case when p_kind = 'family' then (select auth.uid()) end)
    and coalesce((select case p_kind when 'family' then s.family else s.achievement end from public.notification_settings s where s.user_id = p_user), true)
$$;

create function private.on_badge() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform private.notify_user(new.user_id, 'achievement', 'Badge baru: ' || b.name, b.description, '/growth/achievements') from public.badges b where b.id = new.badge_id;
  return null;
end $$;
create trigger user_badges_notify after insert on public.user_badges for each row execute function private.on_badge();

create function private.on_appreciation() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  -- Isi pesan tidak disalin agar tidak muncul di tempat lain setelah dihapus.
  perform private.notify_user(coalesce(new.to_user, (select user_id from public.children where id = new.to_child)), 'family',
    'Ada apresiasi untukmu', 'Dari ' || (select full_name from public.profiles where id = new.from_user), '/family/appreciation');
  return null;
end $$;
create trigger appreciations_notify after insert on public.appreciations for each row execute function private.on_appreciation();

create function private.on_family_event() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform private.notify_user(m.user_id, 'family', 'Kegiatan keluarga: ' || new.title, '', '/family/event/' || new.id)
  from (select user_id from public.family_relationships where family_id = new.family_id
        union all select user_id from public.children where family_id = new.family_id and access_active) m;
  return null;
end $$;
create trigger family_events_notify after insert on public.family_events for each row execute function private.on_family_event();

create function private.on_content_published() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.announcements (kind, title, body, link, age_groups) values ('content', 'Materi baru', new.title, '/learn/' || new.id, new.age_groups);
  return null;
end $$;
create trigger learning_contents_announce after update of status on public.learning_contents
  for each row when (new.status = 'published' and old.status <> 'published') execute function private.on_content_published();

create function private.my_notifications() returns jsonb
language sql stable security definer set search_path = '' as $$
  with s as (
    select coalesce(max(seen_at), '-infinity') as seen, coalesce(bool_and(content), true) as content, coalesce(bool_and(info), true) as info
    from public.notification_settings where user_id = (select auth.uid())
  ), n as (
    select id, kind, title, body, link, created_at from public.notifications where user_id = (select auth.uid())
    union all
    select a.id, a.kind, a.title, a.body, a.link, a.publish_at from public.announcements a, s
    where a.publish_at <= now() and private.my_age_group() = any (a.age_groups)
      and case a.kind when 'content' then s.content else s.info end
      -- Pengguna baru tidak dibanjiri pengumuman lama.
      and a.publish_at >= (select created_at from public.profiles where id = (select auth.uid()))
    order by created_at desc limit 50
  )
  select jsonb_build_object(
    'unread', (select count(*) from n, s where n.created_at > s.seen),
    'items', coalesce((select jsonb_agg(to_jsonb(n) || jsonb_build_object('unread', n.created_at > s.seen) order by n.created_at desc) from n, s), '[]'::jsonb))
$$;
create function private.mark_notifications_seen() returns void
language sql security definer set search_path = '' as $$
  insert into public.notification_settings (user_id, seen_at) select (select auth.uid()), now() where (select auth.uid()) is not null
  on conflict (user_id) do update set seen_at = excluded.seen_at
$$;

-- 2. Menangguhkan akun --------------------------------------------------------------------
alter table public.profiles add column suspended_at timestamptz;
create or replace function private.my_age_group() returns text
language sql stable security definer set search_path = '' as $$
  select case private.age_group(birth_date) when 'adult' then 'adult' when 'teen' then case when private.my_child_id() is not null then 'teen' end end
  from public.profiles where id = (select auth.uid()) and suspended_at is null
$$;
create or replace function private.has_permission(p_permission text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.role_permissions rp on rp.role_key = ur.role_key
    join public.profiles p on p.id = ur.user_id and p.suspended_at is null
    where ur.user_id = (select auth.uid()) and rp.permission_key = p_permission
  )
$$;
create or replace function private.my_family_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select case when private.my_age_group() is not null then
    coalesce((select family_id from public.family_relationships where user_id = (select auth.uid())),
             (select family_id from public.children where id = private.my_child_id())) end
$$;
create or replace function private.my_account() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'age_group', private.age_group(p.birth_date),
    'onboarded', p.onboarded_at is not null,
    'access_paused', private.age_group(p.birth_date) = 'teen' and private.my_child_id() is null,
    'suspended', p.suspended_at is not null,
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
      where ur.user_id = p.id and p.suspended_at is null), '[]'::jsonb))
  from public.profiles p
  where p.id = (select auth.uid())
$$;

create function private.set_user_suspended(p_user_id uuid, p_suspended boolean, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.has_permission('users.manage') then raise exception 'FORBIDDEN'; end if;
  if p_user_id = (select auth.uid()) then raise exception 'CANNOT_SUSPEND_SELF'; end if;
  -- Akun pengelola hanya bisa ditangguhkan oleh yang berhak mengatur role.
  if exists (select 1 from public.user_roles where user_id = p_user_id) and not private.has_permission('roles.manage') then raise exception 'FORBIDDEN'; end if;
  if char_length(btrim(coalesce(p_reason, ''))) not between 5 and 300 then raise exception 'REASON_REQUIRED'; end if;
  update public.profiles set suspended_at = case when p_suspended then now() end where id = p_user_id;
  if not found then raise exception 'NOT_FOUND'; end if;
  perform private.log_audit(case when p_suspended then 'user.suspended' else 'user.restored' end, 'user', p_user_id::text, jsonb_build_object('reason', btrim(p_reason)));
end $$;

-- 3. Daftar pengguna: identitas akun dan jumlah kegiatan. Tanpa nomor HP, tanggal lahir, keluarga, atau isi catatan.
create function private.admin_users(p_search text, p_age_group text, p_status text, p_limit integer, p_offset integer) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare word text := '%' || replace(replace(replace(btrim(coalesce(p_search, '')), '\', '\\'), '%', '\%'), '_', '\_') || '%';
begin
  if not private.has_permission('users.read') then raise exception 'FORBIDDEN'; end if;
  return (
    with u as (
      select p.id, p.full_name, a.email, private.age_group(p.birth_date) as age_group, p.created_at, p.suspended_at is not null as suspended
      from public.profiles p join auth.users a on a.id = p.id
      where (p.full_name ilike word or a.email ilike word)
        and (p_age_group is null or private.age_group(p.birth_date) = p_age_group)
        and (p_status is null or (p.suspended_at is not null) = (p_status = 'suspended')))
    select jsonb_build_object('total', (select count(*) from u), 'items', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.created_at desc) from (
        select * from u order by created_at desc limit least(greatest(p_limit, 1), 50) offset greatest(p_offset, 0)) x), '[]'::jsonb)));
end $$;
create function private.admin_user(p_user_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare since date := current_date - 30;
begin
  if not private.has_permission('users.read') then raise exception 'FORBIDDEN'; end if;
  return (
    select jsonb_build_object('id', p.id, 'full_name', p.full_name, 'email', a.email, 'age_group', private.age_group(p.birth_date),
      'created_at', p.created_at, 'suspended', p.suspended_at is not null,
      'roles', coalesce((select jsonb_agg(r.role_key order by r.role_key) from public.user_roles r where r.user_id = p.id), '[]'::jsonb),
      'lessons', (select count(*) from public.learning_progress l where l.user_id = p.id and l.completed_at >= since),
      'missions', (select count(*) from public.activity_completions c where c.user_id = p.id and c.period_start >= since))
    from public.profiles p join auth.users a on a.id = p.id where p.id = p_user_id);
end $$;

-- 4. Analitik: hanya angka gabungan.
create function private.admin_stats() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare since date := current_date - 30;
begin
  if not private.has_permission('analytics.read') then raise exception 'FORBIDDEN'; end if;
  return jsonb_build_object(
    'users', (select count(*) from public.profiles),
    'teens', (select count(*) from public.profiles where private.age_group(birth_date) = 'teen'),
    'adults', (select count(*) from public.profiles where private.age_group(birth_date) = 'adult'),
    'parents', (select count(*) from public.family_relationships),
    'managed_children', (select count(*) from public.children where user_id is null),
    'active_users', (select count(*) from (
      select user_id from public.learning_progress where last_opened_at >= since union select user_id from public.activity_completions where period_start >= since
      union select user_id from public.habit_records where done_on >= since) x),
    'lessons', (select count(*) from public.learning_progress where completed_at >= since),
    'quizzes', (select count(*) from public.quiz_attempts where created_at >= since),
    'missions', (select count(*) from public.activity_completions where period_start >= since),
    'contents', (select coalesce(jsonb_object_agg(status, n), '{}'::jsonb) from (select status, count(*) as n from public.learning_contents group by status) x),
    'growth', (select jsonb_agg(jsonb_build_object('week_start', w.d, 'users', (select count(*) from public.profiles where created_at >= w.d and created_at < w.d + 7)) order by w.d)
      from (select date_trunc('week', current_date)::date - 7 * i as d from generate_series(0, 11) i) w),
    'top_contents', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from (
      select c.id, c.title, count(*) as completed from public.learning_progress l join public.learning_contents c on c.id = l.content_id
      where l.completed_at >= since group by c.id order by count(*) desc, c.title limit 5) x),
    'top_missions', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from (
      select a.id, a.title, count(*) as completed from public.activity_completions c join public.activities a on a.id = c.activity_id
      where c.period_start >= since group by a.id order by count(*) desc, a.title limit 5) x));
end $$;

create function private.admin_audit(p_before bigint) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.has_permission('audit.read') then raise exception 'FORBIDDEN'; end if;
  return (select coalesce(jsonb_agg(to_jsonb(x) order by x.id desc), '[]'::jsonb) from (
    select l.id, l.action, l.entity, l.entity_id, l.details, l.created_at, p.full_name as actor
    from public.audit_logs l left join public.profiles p on p.id = l.actor_id
    where p_before is null or l.id < p_before order by l.id desc limit 30) x);
end $$;

-- 5. Hak akses -----------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['notification_settings', 'notifications', 'announcements'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
  end loop;
end $$;
create policy "Hanya pemilik" on public.notification_settings for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
grant insert (user_id, achievement, family, content, info), update (user_id, achievement, family, content, info) on public.notification_settings to authenticated;
create policy "Hanya pemilik" on public.notifications for select to authenticated using (user_id = (select auth.uid()));
create policy "Pengelola membaca pengumuman" on public.announcements for select to authenticated using ((select private.has_permission('notifications.send')));
create policy "Pengelola membuat pengumuman" on public.announcements for insert to authenticated
  with check ((select private.has_permission('notifications.send')) and kind = 'info' and created_by = (select auth.uid()));
create policy "Pengelola menghapus pengumuman" on public.announcements for delete to authenticated using ((select private.has_permission('notifications.send')));
grant insert (title, body, link, age_groups, publish_at), delete on public.announcements to authenticated;
create function private.audit_announcements() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(new.kind, old.kind) = 'info' then
    perform private.log_audit(case tg_op when 'INSERT' then 'announcement.created' else 'announcement.deleted' end, 'announcement', coalesce(new.id, old.id)::text);
  end if;
  return null;
end $$;
create trigger announcements_audit after insert or delete on public.announcements for each row execute function private.audit_announcements();

create function public.my_notifications() returns jsonb language sql stable security invoker set search_path = '' as $$ select private.my_notifications() $$;
create function public.mark_notifications_seen() returns void language sql security invoker set search_path = '' as $$ select private.mark_notifications_seen() $$;
create function public.set_user_suspended(p_user_id uuid, p_suspended boolean, p_reason text) returns void language sql security invoker set search_path = '' as $$ select private.set_user_suspended(p_user_id, p_suspended, p_reason) $$;
create function public.admin_users(p_search text, p_age_group text, p_status text, p_limit integer, p_offset integer) returns jsonb language sql stable security invoker set search_path = '' as $$ select private.admin_users(p_search, p_age_group, p_status, p_limit, p_offset) $$;
create function public.admin_user(p_user_id uuid) returns jsonb language sql stable security invoker set search_path = '' as $$ select private.admin_user(p_user_id) $$;
create function public.admin_stats() returns jsonb language sql stable security invoker set search_path = '' as $$ select private.admin_stats() $$;
create function public.admin_audit(p_before bigint) returns jsonb language sql stable security invoker set search_path = '' as $$ select private.admin_audit(p_before) $$;
do $$
declare f text;
begin
  foreach f in array array['my_notifications()', 'mark_notifications_seen()', 'set_user_suspended(uuid, boolean, text)', 'admin_users(text, text, text, integer, integer)',
    'admin_user(uuid)', 'admin_stats()', 'admin_audit(bigint)'] loop
    execute format('revoke all on function public.%s, private.%s from public, anon, authenticated', f, f);
    execute format('grant execute on function public.%s, private.%s to authenticated', f, f);
  end loop;
end $$;
revoke all on function private.notify_user(uuid, text, text, text, text), private.on_badge(), private.on_appreciation(), private.on_family_event(),
  private.on_content_published(), private.audit_announcements() from public, anon, authenticated;

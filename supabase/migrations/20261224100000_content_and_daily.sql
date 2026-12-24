-- BAKTI-QU Tahap 3 dan 4: materi dengan alur peninjauan, kebiasaan, jurnal, dan target.

create function private.my_age_group() returns text
language sql stable security definer set search_path = '' as $$
  select private.age_group(birth_date) from public.profiles where id = (select auth.uid())
$$;
create function private.is_content_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select private.has_permission('content.write') or private.has_permission('content.review') or private.has_permission('content.publish')
$$;

-- 1. Materi ------------------------------------------------------------------------
create table public.content_categories (
  key        text primary key,
  name       text not null,
  sort_order smallint not null
);
insert into public.content_categories (key, name, sort_order) values
  ('aqidah', 'Aqidah', 1), ('ibadah', 'Ibadah', 2), ('akhlak', 'Akhlak', 3), ('adab', 'Adab', 4),
  ('birrul_walidain', 'Birrul Walidain', 5), ('sirah', 'Sirah', 6), ('aswaja', 'Aswaja', 7),
  ('tasawuf', 'Akhlak & Tasawuf', 8), ('keluarga', 'Keluarga Islami', 9), ('sosial', 'Kehidupan Sosial', 10),
  ('pengembangan_diri', 'Pengembangan Diri', 11);

create table public.learning_contents (
  id               uuid primary key default gen_random_uuid(),
  category_key     text not null references public.content_categories (key),
  content_type     text not null default 'article' check (content_type in ('article', 'video', 'audio')),
  title            text not null check (char_length(btrim(title)) between 3 and 150),
  summary          text not null default '' check (char_length(summary) <= 300),
  body             text not null default '' check (char_length(body) <= 50000),
  media_url        text check (media_url ~ '^https://[^\s]+$' and char_length(media_url) <= 500),
  difficulty       text not null default 'dasar' check (difficulty in ('dasar', 'menengah', 'lanjutan')),
  age_groups       text[] not null default '{teen,adult}' check (age_groups <@ array['teen', 'adult'] and cardinality(age_groups) > 0),
  duration_minutes smallint not null default 5 check (duration_minutes between 1 and 180),
  -- Rujukan yang bisa diverifikasi: ayat, hadis beserta statusnya, atau kitab dan halamannya.
  sources          text[] not null default '{}' check (cardinality(sources) <= 30),
  status           text not null default 'draft' check (status in ('draft', 'pending_review', 'approved', 'published', 'archived')),
  version          integer not null default 1,
  author_id        uuid default auth.uid() references auth.users (id) on delete set null,
  reviewer_id      uuid references auth.users (id) on delete set null,
  reviewed_at      timestamptz,
  published_at     timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index learning_contents_published_idx on public.learning_contents (published_at desc) where status = 'published';
create index learning_contents_status_idx on public.learning_contents (status, updated_at desc);
create index learning_contents_category_idx on public.learning_contents (category_key);
create index learning_contents_author_idx on public.learning_contents (author_id);
create index learning_contents_reviewer_idx on public.learning_contents (reviewer_id);
create trigger learning_contents_touch before update on public.learning_contents
  for each row execute function private.touch_updated_at();

create table public.content_reviews (
  id              bigint generated always as identity primary key,
  content_id      uuid not null references public.learning_contents (id) on delete cascade,
  content_version integer not null,
  reviewer_id     uuid references auth.users (id) on delete set null,
  decision        text not null check (decision in ('approved', 'rejected')),
  note            text not null default '' check (char_length(note) <= 2000),
  created_at      timestamptz not null default now()
);
create index content_reviews_content_idx on public.content_reviews (content_id, created_at desc);
create index content_reviews_reviewer_idx on public.content_reviews (reviewer_id);

-- Satu baris per pengguna per materi: simpan, riwayat, dan selesai.
create table public.learning_progress (
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  content_id     uuid not null references public.learning_contents (id) on delete cascade,
  bookmarked     boolean not null default false,
  completed_at   timestamptz,
  last_opened_at timestamptz not null default now(),
  primary key (user_id, content_id)
);
create index learning_progress_content_idx on public.learning_progress (content_id);

-- Semua perpindahan status lewat fungsi ini, sehingga materi tidak bisa terbit tanpa ditinjau orang lain.
create function private.change_content_status(p_content_id uuid, p_action text, p_note text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  c    public.learning_contents;
  me   uuid := (select auth.uid());
  need text;
  from_status text;
  to_status   text;
begin
  select a.permission, a.from_s, a.to_s into need, from_status, to_status
  from (values
    ('submit',  'content.write',   'draft',          'pending_review'),
    ('approve', 'content.review',  'pending_review', 'approved'),
    ('reject',  'content.review',  'pending_review', 'draft'),
    ('publish', 'content.publish', 'approved',       'published'),
    ('archive', 'content.publish', 'published',      'archived'),
    ('revise',  'content.write',   null,             'draft')
  ) a (action, permission, from_s, to_s) where a.action = p_action;
  if need is null then raise exception 'UNKNOWN_ACTION'; end if;
  if not private.has_permission(need) then raise exception 'FORBIDDEN'; end if;

  select * into c from public.learning_contents where id = p_content_id for update;
  if c.id is null then raise exception 'NOT_FOUND'; end if;
  if (p_action = 'revise' and c.status not in ('approved', 'published', 'archived')) or (p_action <> 'revise' and c.status <> from_status) then
    raise exception 'INVALID_STATUS';
  end if;
  if p_action = 'submit' and (btrim(c.summary) = '' or btrim(c.body) = '' or cardinality(c.sources) = 0
      or (c.content_type <> 'article' and c.media_url is null)) then
    raise exception 'CONTENT_INCOMPLETE';
  end if;
  if p_action in ('approve', 'reject') and c.author_id = me then raise exception 'CANNOT_REVIEW_OWN'; end if;
  if p_action = 'reject' and btrim(coalesce(p_note, '')) = '' then raise exception 'NOTE_REQUIRED'; end if;

  if p_action in ('approve', 'reject') then
    insert into public.content_reviews (content_id, content_version, reviewer_id, decision, note)
    values (c.id, c.version, me, case p_action when 'approve' then 'approved' else 'rejected' end, coalesce(btrim(p_note), ''));
  end if;
  update public.learning_contents set
    status       = to_status,
    version      = case when p_action = 'revise' then c.version + 1 else c.version end,
    reviewer_id  = case p_action when 'approve' then me when 'revise' then null else c.reviewer_id end,
    reviewed_at  = case p_action when 'approve' then now() when 'revise' then null else c.reviewed_at end,
    published_at = case p_action when 'publish' then now() when 'revise' then null else c.published_at end
  where id = c.id;
  perform private.log_audit('content.' || p_action, 'content', c.id::text, jsonb_build_object('version', c.version));
end $$;

-- Mencari pengguna untuk diberi role: hanya email yang persis sama, tanpa membuka daftar pengguna.
create function private.find_user_for_role(p_email text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.has_permission('roles.manage') then raise exception 'FORBIDDEN'; end if;
  return (
    select jsonb_build_object('id', u.id, 'full_name', p.full_name,
      'roles', coalesce((select jsonb_agg(r.role_key order by r.role_key) from public.user_roles r where r.user_id = u.id), '[]'::jsonb))
    from auth.users u join public.profiles p on p.id = u.id
    where lower(u.email) = lower(btrim(p_email)));
end $$;

-- 2. Kebiasaan, jurnal, target ------------------------------------------------------
-- Tidak ada kebijakan akses untuk orang tua, admin, maupun super admin pada tabel-tabel ini.
create table public.habits (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name            text not null check (char_length(btrim(name)) between 2 and 60),
  kind            text not null default 'good' check (kind in ('worship', 'good')),
  target_per_week smallint not null default 7 check (target_per_week between 1 and 7),
  archived_at     timestamptz,
  created_at      timestamptz not null default now(),
  unique (id, user_id)
);
create index habits_user_idx on public.habits (user_id) where archived_at is null;
create table public.habit_records (
  habit_id uuid not null,
  user_id  uuid not null default auth.uid(),
  done_on  date not null,
  primary key (habit_id, done_on),
  -- Kunci gabungan menjamin catatan hanya bisa dibuat untuk kebiasaan milik sendiri.
  foreign key (habit_id, user_id) references public.habits (id, user_id) on delete cascade
);
create index habit_records_user_idx on public.habit_records (user_id, done_on);

create table public.reflections (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind       text not null check (kind in ('daily', 'weekly', 'monthly', 'gratitude')),
  entry_date date not null,
  good_deed  text not null default '' check (char_length(good_deed) <= 3000),
  improve    text not null default '' check (char_length(improve) <= 3000),
  grateful   text not null default '' check (char_length(grateful) <= 3000),
  plan       text not null default '' check (char_length(plan) <= 3000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, kind, entry_date),
  check (btrim(good_deed || improve || grateful || plan) <> '')
);
create trigger reflections_touch before update on public.reflections
  for each row execute function private.touch_updated_at();

create table public.goals (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title       text not null check (char_length(btrim(title)) between 2 and 80),
  period      text not null check (period in ('daily', 'weekly', 'monthly')),
  target      smallint not null default 1 check (target between 1 and 999),
  archived_at timestamptz,
  created_at  timestamptz not null default now(),
  unique (id, user_id)
);
create index goals_user_idx on public.goals (user_id) where archived_at is null;
create table public.goal_progress (
  goal_id      uuid not null,
  user_id      uuid not null default auth.uid(),
  period_start date not null,
  amount       smallint not null check (amount between 0 and 999),
  primary key (goal_id, period_start),
  foreign key (goal_id, user_id) references public.goals (id, user_id) on delete cascade
);
create index goal_progress_user_idx on public.goal_progress (user_id, period_start);

-- 3. Hak akses -----------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['content_categories', 'learning_contents', 'content_reviews', 'learning_progress',
                           'habits', 'habit_records', 'reflections', 'goals', 'goal_progress'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
  end loop;
  -- Data pribadi: pemilik saja, untuk semua operasi.
  foreach t in array array['learning_progress', 'habits', 'habit_records', 'reflections', 'goals', 'goal_progress'] loop
    execute format('create policy "Hanya pemilik" on public.%I for all to authenticated
      using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
  end loop;
end $$;

create policy "Kategori dapat dibaca pengguna" on public.content_categories for select to authenticated using (true);
create policy "Materi terbit sesuai usia, atau tim konten" on public.learning_contents for select to authenticated
  using ((status = 'published' and (select private.my_age_group()) = any (age_groups)) or (select private.is_content_staff()));
create policy "Penulis membuat draf" on public.learning_contents for insert to authenticated
  with check ((select private.has_permission('content.write')) and author_id = (select auth.uid()) and status = 'draft');
create policy "Penulis mengubah draf" on public.learning_contents for update to authenticated
  using ((select private.has_permission('content.write')) and status = 'draft')
  with check ((select private.has_permission('content.write')) and status = 'draft');
create policy "Tim konten membaca hasil tinjauan" on public.content_reviews for select to authenticated
  using ((select private.is_content_staff()));

-- Status, versi, penulis, dan peninjau sengaja tidak bisa ditulis langsung.
grant insert (category_key, content_type, title, summary, body, media_url, difficulty, age_groups, duration_minutes, sources),
      update (category_key, content_type, title, summary, body, media_url, difficulty, age_groups, duration_minutes, sources)
  on public.learning_contents to authenticated;
grant insert (content_id, bookmarked, completed_at, last_opened_at), update (content_id, bookmarked, completed_at, last_opened_at)
  on public.learning_progress to authenticated;
grant insert (name, kind, target_per_week), update (name, kind, target_per_week, archived_at), delete on public.habits to authenticated;
grant insert (habit_id, done_on), delete on public.habit_records to authenticated;
grant insert (kind, entry_date, good_deed, improve, grateful, plan), update (good_deed, improve, grateful, plan), delete on public.reflections to authenticated;
grant insert (title, period, target), update (title, target, archived_at), delete on public.goals to authenticated;
grant insert (goal_id, period_start, amount), update (goal_id, period_start, amount) on public.goal_progress to authenticated;

create function public.change_content_status(p_content_id uuid, p_action text, p_note text) returns void
language sql security invoker set search_path = '' as $$ select private.change_content_status(p_content_id, p_action, p_note) $$;
create function public.find_user_for_role(p_email text) returns jsonb
language sql stable security invoker set search_path = '' as $$ select private.find_user_for_role(p_email) $$;
revoke all on function public.change_content_status(uuid, text, text), public.find_user_for_role(text),
  private.change_content_status(uuid, text, text), private.find_user_for_role(text), private.my_age_group(), private.is_content_staff()
  from public, anon, authenticated;
grant execute on function public.change_content_status(uuid, text, text), public.find_user_for_role(text),
  private.change_content_status(uuid, text, text), private.find_user_for_role(text), private.my_age_group(), private.is_content_staff()
  to authenticated;

-- 4. Kebijakan privasi kini menyebut kebiasaan, jurnal, target, dan riwayat belajar --------
update public.legal_documents set is_active = false where document_type = 'privacy' and is_active;
insert into public.legal_documents (document_type, version, is_active) values ('privacy', '0.3-draf', true);

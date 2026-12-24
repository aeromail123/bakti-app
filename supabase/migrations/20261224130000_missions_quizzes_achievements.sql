-- BAKTI-QU Tahap 5: rak materi (cerita, gaya hidup, perjalanan diri), kuis, misi, pencapaian, dan statistik.

insert into public.permissions (key, description) values ('activities.manage', 'Mengelola misi, tantangan, dan badge');
insert into public.role_permissions (role_key, permission_key) values ('admin', 'activities.manage'), ('super_admin', 'activities.manage');

-- 1. Rak materi: semua materi memakai alur peninjauan yang sama ---------------------
alter table public.content_categories add column collection text not null default 'learning'
  check (collection in ('learning', 'story', 'lifestyle', 'growth', 'parenting'));
insert into public.content_categories (key, name, sort_order, collection) values
  ('kisah_nabi', 'Nabi dan Rasul', 21, 'story'), ('kisah_sahabat', 'Sahabat', 22, 'story'), ('kisah_ulama', 'Ulama', 23, 'story'),
  ('kisah_tokoh', 'Tokoh Islam', 24, 'story'), ('kisah_inspiratif', 'Kisah Inspiratif', 25, 'story'),
  ('akhlak_kerja', 'Akhlak dalam Pekerjaan', 31, 'lifestyle'), ('etika_sosial', 'Etika Sosial', 32, 'lifestyle'),
  ('hubungan_keluarga', 'Hubungan Keluarga', 33, 'lifestyle'), ('kelola_waktu', 'Pengelolaan Waktu', 34, 'lifestyle'),
  ('kedisiplinan', 'Kedisiplinan', 35, 'lifestyle'), ('spiritual', 'Kehidupan Spiritual', 36, 'lifestyle'),
  ('mengenal_diri', 'Mengenal Diri', 41, 'growth'), ('mengelola_emosi', 'Mengelola Emosi', 42, 'growth'),
  ('teman_sebaya', 'Tekanan Teman Sebaya', 43, 'growth'), ('etika_digital', 'Etika Digital', 44, 'growth'),
  ('kemandirian', 'Kemandirian', 45, 'growth'), ('tanggung_jawab', 'Tanggung Jawab', 46, 'growth'),
  ('hubungan_sosial', 'Hubungan Sosial Sehat', 47, 'growth'),
  ('parenting_islami', 'Parenting Islami', 51, 'parenting'), ('komunikasi_keluarga', 'Komunikasi Keluarga', 52, 'parenting'),
  ('akhlak_anak', 'Pendidikan Akhlak Anak', 53, 'parenting'), ('mendampingi_remaja', 'Mendampingi Remaja', 54, 'parenting'),
  ('keteladanan', 'Keteladanan Orang Tua', 55, 'parenting');

-- 2. Kuis: menempel pada materi sehingga ikut ditinjau bersama materinya -------------
alter table public.learning_contents add column question_count smallint not null default 0;
create table public.quiz_questions (
  content_id    uuid not null references public.learning_contents (id) on delete cascade,
  position      smallint not null check (position between 1 and 20),
  question      text not null check (char_length(btrim(question)) between 5 and 500),
  options       text[] not null check (cardinality(options) between 2 and 5),
  correct_index smallint not null,
  explanation   text not null check (char_length(btrim(explanation)) between 3 and 1000),
  primary key (content_id, position),
  check (correct_index between 1 and cardinality(options))
);
create table public.quiz_attempts (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users (id) on delete cascade,
  content_id      uuid not null references public.learning_contents (id) on delete cascade,
  content_version integer not null,
  score           smallint not null,
  total           smallint not null,
  created_at      timestamptz not null default now()
);
create index quiz_attempts_user_idx on public.quiz_attempts (user_id, created_at desc);
create index quiz_attempts_content_idx on public.quiz_attempts (content_id);

create function private.save_quiz(p_content_id uuid, p_questions jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare total int := jsonb_array_length(p_questions);
begin
  if not private.has_permission('content.write') then raise exception 'FORBIDDEN'; end if;
  perform 1 from public.learning_contents where id = p_content_id and status = 'draft' for update;
  if not found then raise exception 'INVALID_STATUS'; end if;
  if total > 20 then raise exception 'TOO_MANY_QUESTIONS'; end if;
  delete from public.quiz_questions where content_id = p_content_id;
  insert into public.quiz_questions (content_id, position, question, options, correct_index, explanation)
  select p_content_id, q.n, btrim(q.item ->> 'question'),
         array(select btrim(o.value) from jsonb_array_elements_text(q.item -> 'options') with ordinality o (value, i) order by o.i),
         (q.item ->> 'correct_index')::smallint, btrim(q.item ->> 'explanation')
  from jsonb_array_elements(p_questions) with ordinality q (item, n);
  if exists (select 1 from public.quiz_questions q, unnest(q.options) o where q.content_id = p_content_id and o = '') then
    raise exception 'EMPTY_OPTION';
  end if;
  update public.learning_contents set question_count = total where id = p_content_id;
end $$;

-- Soal beserta kunci jawaban, hanya untuk tim konten.
create function private.quiz_for_staff(p_content_id uuid) returns setof public.quiz_questions
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_content_staff() then raise exception 'FORBIDDEN'; end if;
  return query select * from public.quiz_questions where content_id = p_content_id order by position;
end $$;

-- Dinilai di server; kunci jawaban baru dikirim setelah semua soal dijawab.
create function private.submit_quiz(p_content_id uuid, p_answers smallint[]) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  c  public.learning_contents;
  right_count int;
begin
  select * into c from public.learning_contents
  where id = p_content_id and status = 'published' and private.my_age_group() = any (age_groups);
  if me is null or c.id is null or c.question_count = 0 then raise exception 'NOT_FOUND'; end if;
  if cardinality(p_answers) <> c.question_count or array_position(p_answers, null) is not null then raise exception 'ANSWERS_INCOMPLETE'; end if;
  select count(*) into right_count from public.quiz_questions q where q.content_id = c.id and q.correct_index = p_answers[q.position];
  insert into public.quiz_attempts (user_id, content_id, content_version, score, total)
  values (me, c.id, c.version, right_count, c.question_count);
  return jsonb_build_object('score', right_count, 'total', c.question_count, 'review', (
    select jsonb_agg(jsonb_build_object('position', q.position, 'correct_index', q.correct_index, 'explanation', q.explanation) order by q.position)
    from public.quiz_questions q where q.content_id = c.id));
end $$;

-- 3. Misi dan tantangan ---------------------------------------------------------------
create table public.activities (
  id          uuid primary key default gen_random_uuid(),
  title       text not null check (char_length(btrim(title)) between 3 and 100),
  description text not null default '' check (char_length(description) <= 1000),
  category    text not null check (category in ('family', 'speech', 'responsibility', 'learning', 'cleanliness', 'friendship', 'worship', 'social')),
  period      text not null check (period in ('daily', 'weekly')),
  age_groups  text[] not null default '{teen,adult}' check (age_groups <@ array['teen', 'adult'] and cardinality(age_groups) > 0),
  status      text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  -- Diisi untuk tantangan berjadwal; kosong berarti selalu tersedia.
  starts_on   date,
  ends_on     date,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check (ends_on >= starts_on)
);
create index activities_status_idx on public.activities (status, period);
create trigger activities_touch before update on public.activities for each row execute function private.touch_updated_at();

create table public.activity_completions (
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  activity_id  uuid not null references public.activities (id) on delete cascade,
  period_start date not null,
  created_at   timestamptz not null default now(),
  primary key (user_id, activity_id, period_start)
);
create index activity_completions_activity_idx on public.activity_completions (activity_id);
create index activity_completions_user_idx on public.activity_completions (user_id, period_start desc);

-- Contoh kegiatan dari panduan produk: kebaikan sehari-hari, tanpa klaim keagamaan.
insert into public.activities (title, description, category, period, status) values
  ('Membantu orang tua', 'Tawarkan satu bantuan tanpa menunggu diminta. Kalau berjauhan, menelepon untuk menanyakan kabar juga berarti.', 'family', 'daily', 'published'),
  ('Menjaga perkataan', 'Sebelum berbicara atau membalas pesan, beri jeda sebentar dan pilih kata yang baik.', 'speech', 'daily', 'published'),
  ('Menyelesaikan satu tanggung jawab', 'Pilih satu tugas yang tertunda, lalu selesaikan hari ini.', 'responsibility', 'daily', 'published'),
  ('Merapikan satu sudut rumah', 'Meja belajar, tempat tidur, atau dapur. Satu tempat saja sudah cukup.', 'cleanliness', 'daily', 'published'),
  ('Berbuat baik kepada teman', 'Dengarkan ceritanya, bantu kesulitannya, atau ucapkan terima kasih dengan tulus.', 'friendship', 'weekly', 'published'),
  ('Mempelajari satu materi', 'Luangkan waktu pekan ini untuk membaca atau mendengarkan satu materi sampai selesai.', 'learning', 'weekly', 'published');

-- 4. Pencapaian -----------------------------------------------------------------------
-- Menghitung kegiatan pengguna sendiri. Tidak ada peringkat dan tidak ada perbandingan antar pengguna.
create table public.badges (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique check (char_length(btrim(name)) between 3 and 60),
  description text not null check (char_length(btrim(description)) between 3 and 200),
  metric      text not null check (metric in ('lessons', 'quizzes', 'missions', 'habits', 'reflections')),
  threshold   integer not null check (threshold between 1 and 10000),
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);
create table public.user_badges (
  user_id    uuid not null references auth.users (id) on delete cascade,
  badge_id   uuid not null references public.badges (id) on delete cascade,
  awarded_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);
create index user_badges_badge_idx on public.user_badges (badge_id);
create table public.achievement_levels (
  level     smallint primary key check (level between 1 and 50),
  name      text not null check (char_length(btrim(name)) between 3 and 40),
  min_steps integer not null unique check (min_steps >= 0)
);
insert into public.badges (name, description, metric, threshold) values
  ('Langkah Pertama', 'Menyelesaikan misi pertama', 'missions', 1), ('Terbiasa Membantu', 'Menyelesaikan 25 misi', 'missions', 25),
  ('Mulai Belajar', 'Menyelesaikan materi pertama', 'lessons', 1), ('Rajin Membaca', 'Menyelesaikan 10 materi', 'lessons', 10),
  ('Menguji Diri', 'Menyelesaikan kuis pertama', 'quizzes', 1), ('Menjaga Kebiasaan', 'Mencatat 7 kebiasaan', 'habits', 7),
  ('Istiqamah', 'Mencatat 100 kebiasaan', 'habits', 100), ('Mengenal Diri', 'Menulis 7 refleksi', 'reflections', 7);
insert into public.achievement_levels (level, name, min_steps) values
  (1, 'Memulai', 0), (2, 'Bertunas', 10), (3, 'Bertumbuh', 40), (4, 'Berakar', 100), (5, 'Berdaun', 250), (6, 'Berbuah', 600);

-- Menghitung capaian, memberi badge yang baru terpenuhi, dan mengembalikan ringkasannya.
create function private.refresh_my_achievements() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  m  jsonb;
begin
  if me is null then raise exception 'FORBIDDEN'; end if;
  m := jsonb_build_object(
    'lessons',     (select count(*) from public.learning_progress where user_id = me and completed_at is not null),
    'quizzes',     (select count(distinct content_id) from public.quiz_attempts where user_id = me),
    'missions',    (select count(*) from public.activity_completions where user_id = me),
    'habits',      (select count(*) from public.habit_records where user_id = me),
    'reflections', (select count(*) from public.reflections where user_id = me));
  insert into public.user_badges (user_id, badge_id)
  select me, b.id from public.badges b where b.is_active and (m ->> b.metric)::int >= b.threshold
  on conflict do nothing;
  return jsonb_build_object('metrics', m, 'steps', (select sum(value::int) from jsonb_each_text(m)));
end $$;

-- Catatan perjalanan diri yang ditulis pengguna sendiri.
create table public.milestones (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title      text not null check (char_length(btrim(title)) between 3 and 100),
  note       text not null default '' check (char_length(note) <= 1000),
  reached_on date not null,
  created_at timestamptz not null default now()
);
create index milestones_user_idx on public.milestones (user_id, reached_on desc);

-- 5. Statistik mingguan. Berjalan dengan hak pengguna, jadi RLS tetap membatasi datanya.
create function public.my_weekly_stats(p_today date, p_weeks integer) returns table (week_start date, habits bigint, missions bigint, lessons bigint, reflections bigint)
language sql stable security invoker set search_path = '' as $$
  select w.d,
    (select count(*) from public.habit_records r where r.user_id = (select auth.uid()) and r.done_on >= w.d and r.done_on < w.d + 7),
    (select count(*) from public.activity_completions a where a.user_id = (select auth.uid()) and a.period_start >= w.d and a.period_start < w.d + 7),
    (select count(*) from public.learning_progress l where l.user_id = (select auth.uid()) and l.completed_at >= w.d and l.completed_at < w.d + 7),
    (select count(*) from public.reflections f where f.user_id = (select auth.uid()) and f.entry_date >= w.d and f.entry_date < w.d + 7)
  from (select date_trunc('week', p_today)::date - 7 * i as d from generate_series(0, least(greatest(p_weeks, 1), 26) - 1) i) w
  order by w.d
$$;

-- 6. Hak akses -----------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['quiz_questions', 'quiz_attempts', 'activities', 'activity_completions', 'badges', 'user_badges', 'achievement_levels', 'milestones'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    if t <> 'quiz_questions' then execute format('grant select on public.%I to authenticated', t); end if;
  end loop;
  foreach t in array array['quiz_attempts', 'user_badges'] loop
    execute format('create policy "Hanya pemilik" on public.%I for select to authenticated using (user_id = (select auth.uid()))', t);
  end loop;
end $$;

-- Kunci jawaban dan pembahasan tidak bisa dibaca langsung.
grant select (content_id, position, question, options) on public.quiz_questions to authenticated;
create policy "Soal mengikuti akses materinya" on public.quiz_questions for select to authenticated
  using (exists (select 1 from public.learning_contents c where c.id = content_id));

create policy "Misi terbit sesuai usia, atau pengelola" on public.activities for select to authenticated
  using ((status = 'published' and (select private.my_age_group()) = any (age_groups)) or (select private.has_permission('activities.manage')));
create policy "Pengelola membuat misi" on public.activities for insert to authenticated with check ((select private.has_permission('activities.manage')));
create policy "Pengelola mengubah misi" on public.activities for update to authenticated
  using ((select private.has_permission('activities.manage'))) with check ((select private.has_permission('activities.manage')));
grant insert (title, description, category, period, age_groups, status, starts_on, ends_on),
      update (title, description, category, period, age_groups, status, starts_on, ends_on) on public.activities to authenticated;

create policy "Pemilik membaca" on public.activity_completions for select to authenticated using (user_id = (select auth.uid()));
create policy "Pemilik membatalkan" on public.activity_completions for delete to authenticated using (user_id = (select auth.uid()));
-- Kelonggaran satu hari untuk perbedaan zona waktu.
create policy "Pemilik mencatat pada periode berjalan" on public.activity_completions for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (
    select 1 from public.activities a where a.id = activity_id and a.status = 'published'
      and (a.starts_on is null or a.starts_on <= current_date + 1) and (a.ends_on is null or a.ends_on >= current_date - 1)
      and case a.period
        when 'daily' then period_start between current_date - 1 and current_date + 1
        else period_start in (date_trunc('week', current_date - 1)::date, date_trunc('week', current_date + 1)::date) end));
grant insert (activity_id, period_start), delete on public.activity_completions to authenticated;

create policy "Badge aktif, badge milik sendiri, atau pengelola" on public.badges for select to authenticated
  using (is_active or (select private.has_permission('activities.manage'))
    or exists (select 1 from public.user_badges u where u.badge_id = id and u.user_id = (select auth.uid())));
create policy "Pengelola membuat badge" on public.badges for insert to authenticated with check ((select private.has_permission('activities.manage')));
create policy "Pengelola mengubah badge" on public.badges for update to authenticated
  using ((select private.has_permission('activities.manage'))) with check ((select private.has_permission('activities.manage')));
grant insert (name, description, metric, threshold, is_active), update (name, description, metric, threshold, is_active) on public.badges to authenticated;
create policy "Level dapat dibaca" on public.achievement_levels for select to authenticated using (true);
create policy "Pengelola mengubah level" on public.achievement_levels for update to authenticated
  using ((select private.has_permission('activities.manage'))) with check ((select private.has_permission('activities.manage')));
grant update (name, min_steps) on public.achievement_levels to authenticated;

create policy "Hanya pemilik" on public.milestones for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
grant insert (title, note, reached_on), update (title, note, reached_on), delete on public.milestones to authenticated;

create function private.audit_activities() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform private.log_audit(tg_argv[0] || case tg_op when 'INSERT' then '.created' else '.updated' end, tg_argv[0], new.id::text,
    case tg_argv[0] when 'activity' then jsonb_build_object('status', to_jsonb(new) ->> 'status') else jsonb_build_object('active', to_jsonb(new) -> 'is_active') end);
  return null;
end $$;
create trigger activities_audit after insert or update on public.activities for each row execute function private.audit_activities('activity');
create trigger badges_audit after insert or update on public.badges for each row execute function private.audit_activities('badge');

create function public.save_quiz(p_content_id uuid, p_questions jsonb) returns void
language sql security invoker set search_path = '' as $$ select private.save_quiz(p_content_id, p_questions) $$;
create function public.quiz_for_staff(p_content_id uuid) returns setof public.quiz_questions
language sql stable security invoker set search_path = '' as $$ select * from private.quiz_for_staff(p_content_id) $$;
create function public.submit_quiz(p_content_id uuid, p_answers smallint[]) returns jsonb
language sql security invoker set search_path = '' as $$ select private.submit_quiz(p_content_id, p_answers) $$;
create function public.refresh_my_achievements() returns jsonb
language sql security invoker set search_path = '' as $$ select private.refresh_my_achievements() $$;
do $$
declare f text;
begin
  foreach f in array array['save_quiz(uuid, jsonb)', 'quiz_for_staff(uuid)', 'submit_quiz(uuid, smallint[])', 'refresh_my_achievements()'] loop
    execute format('revoke all on function public.%s, private.%s from public, anon, authenticated', f, f);
    execute format('grant execute on function public.%s, private.%s to authenticated', f, f);
  end loop;
end $$;
revoke all on function public.my_weekly_stats(date, integer), private.audit_activities() from public, anon, authenticated;
grant execute on function public.my_weekly_stats(date, integer) to authenticated;

-- Uji kuis, misi, pencapaian, dan statistik.
begin;
\ir helpers.sql
do $$
declare
  editor constant uuid := '00000000-0000-4000-8000-0000000000f1';
  boss   constant uuid := '00000000-0000-4000-8000-0000000000f3';
  ani    constant uuid := '00000000-0000-4000-8000-0000000000f4';
  budi   constant uuid := '00000000-0000-4000-8000-0000000000f5';
  soal   constant jsonb := '[{"question":"Soal pertama?","options":["A","B"],"correct_index":2,"explanation":"Karena B"},{"question":"Soal kedua?","options":["A","B","C"],"correct_index":1,"explanation":"Karena A"}]';
  monday constant date := date_trunc('week', current_date)::date;
  c uuid; a uuid; w uuid; r jsonb; n int;
begin
  perform pg_temp.sign_up(editor, 'e@uji.test'); perform pg_temp.sign_up(boss, 'b@uji.test');
  perform pg_temp.sign_up(ani, 'a@uji.test'); perform pg_temp.sign_up(budi, 'u@uji.test');
  insert into public.user_roles (user_id, role_key) values (editor, 'content_editor'), (boss, 'super_admin');

  -- Kuis
  perform pg_temp.act_as(editor);
  insert into public.learning_contents (category_key, title) values ('kisah_nabi', 'Materi berkuis') returning id into c;
  perform public.save_quiz(c, soal);
  perform pg_temp.equals('jumlah soal tersimpan', (select question_count::int from public.learning_contents where id = c), 2);
  perform pg_temp.fails('kunci jawaban di luar pilihan ditolak', format('select public.save_quiz(%L, %L)', c, jsonb_set(soal, '{0,correct_index}', '3')), 'violates check');
  perform pg_temp.fails('pilihan kosong ditolak', format('select public.save_quiz(%L, %L)', c, jsonb_set(soal, '{0,options,0}', '" "')), 'EMPTY_OPTION');
  perform pg_temp.fails('jumlah soal tidak bisa ditulis langsung', 'update public.learning_contents set question_count = 9', 'permission denied');
  perform pg_temp.act_as(ani);
  perform pg_temp.fails('pengguna tidak bisa menyimpan soal', format('select public.save_quiz(%L, %L)', c, soal), 'FORBIDDEN');
  perform pg_temp.fails('pengguna tidak bisa meminta kunci', format('select * from public.quiz_for_staff(%L)', c), 'FORBIDDEN');
  perform pg_temp.fails('kuis belum terbit tidak bisa dikerjakan', format('select public.submit_quiz(%L, %L)', c, '{2,1}'), 'NOT_FOUND');
  perform pg_temp.equals('soal belum terbit tidak terlihat', (select count(*)::int from (select question from public.quiz_questions) x), 0);
  perform pg_temp.act_as_owner();
  update public.learning_contents set status = 'published', published_at = now() where id = c;
  perform pg_temp.act_as(editor);
  perform pg_temp.fails('soal terkunci setelah terbit', format('select public.save_quiz(%L, %L)', c, soal), 'INVALID_STATUS');
  perform pg_temp.act_as(ani);
  perform pg_temp.equals('soal terbit terlihat', (select count(*)::int from (select question from public.quiz_questions) x), 2);
  perform pg_temp.fails('kunci jawaban tidak bisa dibaca', 'select correct_index from public.quiz_questions', 'permission denied');
  perform pg_temp.fails('jawaban kurang ditolak', format('select public.submit_quiz(%L, %L)', c, '{2}'), 'ANSWERS_INCOMPLETE');
  r := public.submit_quiz(c, '{2,3}');
  perform pg_temp.equals('dinilai server', (r ->> 'score')::int, 1);
  perform pg_temp.equals('pembahasan dikirim', r #>> '{review,0,explanation}', 'Karena B');
  perform pg_temp.fails('nilai tidak bisa dibuat sendiri', format('insert into public.quiz_attempts (user_id, content_id, content_version, score, total) values (%L, %L, 1, 2, 2)', ani, c), 'permission denied');
  perform pg_temp.act_as(budi);
  perform pg_temp.equals('hasil kuis orang lain tidak terlihat', (select count(*)::int from public.quiz_attempts), 0);

  -- Misi
  perform pg_temp.fails('pengguna tidak bisa membuat misi', $q$insert into public.activities (title, category, period) values ('Misi palsu', 'family', 'daily')$q$, 'row-level security');
  select id into a from public.activities where period = 'daily' order by title limit 1;
  select id into w from public.activities where period = 'weekly' order by title limit 1;
  perform pg_temp.act_as(ani);
  insert into public.activity_completions (activity_id, period_start) values (a, current_date), (w, monday);
  perform pg_temp.fails('misi tidak bisa dicatat dua kali', format('insert into public.activity_completions (activity_id, period_start) values (%L, current_date)', a), 'duplicate key');
  perform pg_temp.fails('misi tidak bisa dicatat mundur', format('insert into public.activity_completions (activity_id, period_start) values (%L, current_date - 5)', a), 'row-level security');
  perform pg_temp.fails('misi pekanan hanya pada hari Senin', format('insert into public.activity_completions (activity_id, period_start) values (%L, %L)', w, monday + 2), 'row-level security');
  perform pg_temp.act_as(budi);
  perform pg_temp.equals('misi orang lain tidak terlihat', (select count(*)::int from public.activity_completions), 0);
  perform pg_temp.act_as(boss);
  perform pg_temp.equals('super admin tidak melihat catatan misi', (select count(*)::int from public.activity_completions), 0);
  insert into public.activities (title, category, period, starts_on, ends_on, status) values ('Tantangan lewat', 'family', 'daily', current_date - 9, current_date - 5, 'published') returning id into w;
  perform pg_temp.act_as(ani);
  perform pg_temp.fails('tantangan yang sudah berakhir ditolak', format('insert into public.activity_completions (activity_id, period_start) values (%L, current_date)', w), 'row-level security');

  -- Pencapaian
  r := public.refresh_my_achievements();
  perform pg_temp.equals('langkah dihitung', (r ->> 'steps')::int, 3);
  select count(*) into n from public.user_badges;
  perform pg_temp.equals('badge diberikan', n, 2);
  perform public.refresh_my_achievements();
  perform pg_temp.equals('badge tidak ganda', (select count(*)::int from public.user_badges), n);
  perform pg_temp.fails('badge tidak bisa diambil sendiri', format('insert into public.user_badges (user_id, badge_id) select %L, id from public.badges', ani), 'permission denied');
  perform pg_temp.fails('pengguna tidak bisa membuat badge', $q$insert into public.badges (name, description, metric, threshold) values ('Palsu', 'Palsu', 'habits', 1)$q$, 'row-level security');
  insert into public.milestones (title, reached_on) values ('Hafal Juz 30', current_date);
  perform pg_temp.equals('statistik pekan ini', (select missions::int from public.my_weekly_stats(current_date, 8) order by week_start desc limit 1), 2);
  perform pg_temp.equals('delapan pekan', (select count(*)::int from public.my_weekly_stats(current_date, 8)), 8);
  perform pg_temp.act_as(budi);
  perform pg_temp.equals('perjalanan diri orang lain tidak terlihat', (select count(*)::int from public.milestones), 0);
  perform pg_temp.act_as_owner();
  perform pg_temp.equals('perubahan misi tercatat', (select count(*)::int from public.audit_logs where action = 'activity.created' and actor_id = boss), 1);
  delete from auth.users where id = ani;
  perform pg_temp.equals('hapus akun menghapus semua catatan', (select count(*)::int from public.activity_completions) + (select count(*)::int from public.quiz_attempts) + (select count(*)::int from public.milestones), 0);
end $$;
rollback;

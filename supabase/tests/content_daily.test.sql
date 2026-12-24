-- Uji alur materi dan kerahasiaan data harian.
begin;
\ir helpers.sql

do $$
declare
  editor   constant uuid := '00000000-0000-4000-8000-0000000000e1';
  reviewer constant uuid := '00000000-0000-4000-8000-0000000000e2';
  boss     constant uuid := '00000000-0000-4000-8000-0000000000e3';
  reader   constant uuid := '00000000-0000-4000-8000-0000000000e4';
  today    constant date := (now() at time zone 'Asia/Jakarta')::date;
  c uuid; h uuid; g uuid; n int;
begin
  perform pg_temp.sign_up(editor, 'e@uji.test');
  perform pg_temp.sign_up(reviewer, 'r@uji.test');
  perform pg_temp.sign_up(boss, 'b@uji.test');
  perform pg_temp.sign_up(reader, 'p@uji.test');
  insert into public.user_roles (user_id, role_key) values
    (editor, 'content_editor'), (reviewer, 'content_reviewer'), (boss, 'super_admin'), (editor, 'content_reviewer');

  -- Penulisan
  perform pg_temp.act_as(reader);
  perform pg_temp.fails('pembaca tidak bisa menulis materi', $q$insert into public.learning_contents (category_key, title) values ('adab', 'Judul')$q$, 'row-level security');
  perform pg_temp.act_as(editor);
  insert into public.learning_contents (category_key, title, age_groups) values ('adab', 'Adab kepada orang tua', '{adult}') returning id into c;
  perform pg_temp.fails('status tidak bisa ditulis langsung', format('update public.learning_contents set status = %L where id = %L', 'published', c), 'permission denied');
  perform pg_temp.fails('materi tanpa isi dan rujukan tidak bisa diajukan', format('select public.change_content_status(%L, %L, null)', c, 'submit'), 'CONTENT_INCOMPLETE');
  perform pg_temp.fails('tautan media wajib https', format('update public.learning_contents set media_url = %L where id = %L', 'javascript:alert(1)', c), 'media_url');
  update public.learning_contents set summary = 'Ringkasan', body = 'Isi', sources = '{QS Al-Isra 17:23}' where id = c;
  perform public.change_content_status(c, 'submit', null);
  perform pg_temp.equals('materi yang diajukan terkunci', pg_temp.affected(format('update public.learning_contents set body = %L where id = %L', 'Ubah', c)), 0);
  perform pg_temp.fails('tidak bisa meninjau tulisan sendiri', format('select public.change_content_status(%L, %L, null)', c, 'approve'), 'CANNOT_REVIEW_OWN');
  perform pg_temp.fails('editor tidak bisa menerbitkan', format('select public.change_content_status(%L, %L, null)', c, 'publish'), 'FORBIDDEN');

  -- Peninjauan
  perform pg_temp.act_as(boss);
  perform pg_temp.fails('tidak bisa terbit tanpa peninjauan', format('select public.change_content_status(%L, %L, null)', c, 'publish'), 'INVALID_STATUS');
  perform pg_temp.fails('super admin tidak bisa meninjau', format('select public.change_content_status(%L, %L, null)', c, 'approve'), 'FORBIDDEN');
  perform pg_temp.act_as(reviewer);
  perform pg_temp.fails('penolakan wajib beralasan', format('select public.change_content_status(%L, %L, %L)', c, 'reject', ' '), 'NOTE_REQUIRED');
  perform public.change_content_status(c, 'reject', 'Lengkapi rujukan');
  perform pg_temp.act_as(editor);
  update public.learning_contents set sources = '{QS Al-Isra 17:23,HR Bukhari 527}' where id = c;
  perform public.change_content_status(c, 'submit', null);
  perform pg_temp.act_as(reader);
  perform pg_temp.equals('pembaca tidak melihat materi yang belum terbit', (select count(*) from public.learning_contents), 0::bigint);
  perform pg_temp.equals('pembaca tidak melihat catatan peninjau', (select count(*) from public.content_reviews), 0::bigint);
  perform pg_temp.act_as(reviewer);
  perform public.change_content_status(c, 'approve', '');
  perform pg_temp.act_as(boss);
  perform public.change_content_status(c, 'publish', null);

  -- Pembacaan sesuai usia
  perform pg_temp.act_as(reader);
  perform pg_temp.equals('pembaca dewasa melihat materi terbit', (select count(*) from public.learning_contents), 1::bigint);
  insert into public.learning_progress (content_id, bookmarked) values (c, true);
  perform pg_temp.act_as_owner();
  update public.profiles set birth_date = (today - interval '15 years')::date where id = reader;
  perform pg_temp.act_as(reader);
  perform pg_temp.equals('materi dewasa tersembunyi dari remaja', (select count(*) from public.learning_contents), 0::bigint);
  perform pg_temp.act_as_owner();
  update public.profiles set birth_date = '1990-05-17' where id = reader;
  select count(*) into n from public.content_reviews where content_id = c;
  perform pg_temp.equals('riwayat tinjauan lengkap', n, 2);
  select count(*) into n from public.audit_logs where entity_id = c::text;
  perform pg_temp.equals('setiap perpindahan status tercatat', n, 5);
  perform pg_temp.act_as(editor);
  perform public.change_content_status(c, 'revise', null);
  perform pg_temp.equals('revisi menaikkan versi dan menurunkan materi', (select version || status from public.learning_contents), '2draft');

  -- Mencari pengguna untuk role
  perform pg_temp.fails('editor tidak bisa mencari pengguna', $q$select public.find_user_for_role('p@uji.test')$q$, 'FORBIDDEN');
  perform pg_temp.act_as(boss);
  perform pg_temp.equals('super admin mencari lewat email persis', public.find_user_for_role(' E@uji.test ') -> 'roles', '["content_editor", "content_reviewer"]'::jsonb);
  perform pg_temp.equals('email sebagian tidak ditemukan', public.find_user_for_role('uji.test'), null::jsonb);

  -- Data harian hanya milik pemilik
  perform pg_temp.act_as(reader);
  insert into public.habits (name) values ('Membaca Al-Qur''an') returning id into h;
  insert into public.habit_records (habit_id, done_on) values (h, today);
  insert into public.reflections (kind, entry_date, good_deed) values ('daily', today, 'Rahasia');
  insert into public.goals (title, period, target) values ('Khatam', 'weekly', 7) returning id into g;
  insert into public.goal_progress (goal_id, period_start, amount) values (g, today, 3);
  perform pg_temp.fails('jurnal kosong ditolak', format($q$insert into public.reflections (kind, entry_date, good_deed) values ('weekly', %L, ' ')$q$, today), 'reflections');
  perform pg_temp.fails('satu jurnal harian per tanggal', format($q$insert into public.reflections (kind, entry_date, good_deed) values ('daily', %L, 'x')$q$, today), 'duplicate');
  perform pg_temp.fails('tidak bisa menulis atas nama orang lain', format('insert into public.habits (name, user_id) values (%L, %L)', 'xx', editor), 'permission denied');

  perform pg_temp.act_as(boss);
  select (select count(*) from public.habits) + (select count(*) from public.habit_records) + (select count(*) from public.reflections)
       + (select count(*) from public.goals) + (select count(*) from public.goal_progress) + (select count(*) from public.learning_progress) into n;
  perform pg_temp.equals('super admin tidak bisa membaca jurnal, kebiasaan, target, dan riwayat', n, 0);
  perform pg_temp.fails('tidak bisa mencatat kebiasaan orang lain', format('insert into public.habit_records (habit_id, done_on) values (%L, %L)', h, today - 1), 'foreign key');
  perform pg_temp.fails('tidak bisa mengisi target orang lain', format('insert into public.goal_progress (goal_id, period_start, amount) values (%L, %L, 1)', g, today - 7), 'foreign key');
  perform pg_temp.equals('tidak bisa menghapus jurnal orang lain', pg_temp.affected('delete from public.reflections'), 0);

  -- Hapus akun ikut menghapus data harian
  perform pg_temp.act_as(reader, 5);
  perform public.delete_my_account();
  perform pg_temp.act_as_owner();
  select (select count(*) from public.habits) + (select count(*) from public.habit_records) + (select count(*) from public.reflections)
       + (select count(*) from public.goals) + (select count(*) from public.goal_progress) + (select count(*) from public.learning_progress) into n;
  perform pg_temp.equals('data harian ikut terhapus bersama akun', n, 0);

  perform pg_temp.act_as_anon();
  perform pg_temp.fails('anon tidak bisa membaca materi', 'select * from public.learning_contents', 'permission denied');
  perform pg_temp.fails('anon tidak bisa membaca jurnal', 'select * from public.reflections', 'permission denied');
end $$;
rollback;

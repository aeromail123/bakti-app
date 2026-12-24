-- Uji pengelolaan pengguna, analitik, dan notifikasi.
begin;
\ir helpers.sql
do $$
declare
  boss  constant uuid := '00000000-0000-4000-8000-0000000000b1';
  admin constant uuid := '00000000-0000-4000-8000-0000000000b2';
  ani   constant uuid := '00000000-0000-4000-8000-0000000000b3';
  budi  constant uuid := '00000000-0000-4000-8000-0000000000b4';
  r jsonb; a uuid; c uuid;
begin
  perform pg_temp.sign_up(boss, 'boss@uji.test'); perform pg_temp.sign_up(admin, 'admin@uji.test');
  perform pg_temp.sign_up(ani, 'ani_1@uji.test'); perform pg_temp.sign_up(budi, 'budi@uji.test');
  insert into public.user_roles (user_id, role_key) values (boss, 'super_admin'), (admin, 'admin');
  select id into a from public.activities where period = 'daily' limit 1;

  perform pg_temp.act_as(ani);
  perform pg_temp.fails('pengguna biasa: daftar pengguna', 'select public.admin_users(null, null, null, 10, 0)', 'FORBIDDEN');
  perform pg_temp.fails('pengguna biasa: detail pengguna', format('select public.admin_user(%L)', budi), 'FORBIDDEN');
  perform pg_temp.fails('pengguna biasa: statistik', 'select public.admin_stats()', 'FORBIDDEN');
  perform pg_temp.fails('pengguna biasa: audit', 'select public.admin_audit(null)', 'FORBIDDEN');
  perform pg_temp.fails('pengguna biasa: menangguhkan', format('select public.set_user_suspended(%L, true, %L)', budi, 'alasan'), 'FORBIDDEN');
  perform pg_temp.fails('pengguna biasa: pengumuman', $q$insert into public.announcements (title) values ('Palsu')$q$, 'row-level security');
  perform pg_temp.fails('status penangguhan tidak bisa diubah sendiri', 'update public.profiles set suspended_at = null', 'permission denied');
  insert into public.activity_completions (activity_id, period_start) values (a, current_date);
  perform public.refresh_my_achievements();
  r := public.my_notifications();
  perform pg_temp.equals('notifikasi badge', r ->> 'unread', '1');
  perform public.mark_notifications_seen();
  perform pg_temp.fails('waktu baca tidak bisa ditulis langsung', $q$update public.notification_settings set seen_at = now()$q$, 'permission denied');

  perform pg_temp.act_as(admin);
  r := public.admin_users('ani_', null, null, 10, 0);
  perform pg_temp.equals('pencarian memperlakukan _ apa adanya', (r ->> 'total')::int, 1);
  perform pg_temp.equals('daftar tanpa data pribadi berlebih', (select string_agg(k, ',' order by k) from jsonb_object_keys(r #> '{items,0}') k), 'age_group,created_at,email,full_name,id,suspended');
  perform pg_temp.fails('admin tidak bisa membaca audit log', 'select public.admin_audit(null)', 'FORBIDDEN');
  perform pg_temp.fails('admin tidak bisa menangguhkan pengelola', format('select public.set_user_suspended(%L, true, %L)', boss, 'coba-coba'), 'FORBIDDEN');
  perform pg_temp.fails('tidak bisa menangguhkan diri sendiri', format('select public.set_user_suspended(%L, true, %L)', admin, 'coba-coba'), 'CANNOT_SUSPEND_SELF');
  perform pg_temp.fails('penangguhan wajib beralasan', format('select public.set_user_suspended(%L, true, %L)', budi, ' '), 'REASON_REQUIRED');
  perform public.set_user_suspended(budi, true, 'Melanggar ketentuan');
  perform pg_temp.equals('statistik gabungan', (public.admin_stats() ->> 'missions')::int, 1);
  insert into public.announcements (title, link) values ('Sudah tampil', '/learn');
  insert into public.announcements (title, publish_at) values ('Belum waktunya', now() + interval '1 day');
  perform pg_temp.fails('tautan keluar aplikasi ditolak', $q$insert into public.announcements (title, link) values ('Jebakan', 'https://jahat.test')$q$, 'link');
  perform pg_temp.fails('tautan // ditolak', $q$insert into public.announcements (title, link) values ('Jebakan', '//jahat.test')$q$, 'link');

  perform pg_temp.act_as(budi);
  perform pg_temp.equals('akun ditangguhkan: tertulis di akun', (public.my_account() ->> 'suspended')::boolean, true);
  perform pg_temp.equals('akun ditangguhkan: misi tertutup', (select count(*)::int from public.activities), 0);
  perform pg_temp.fails('akun ditangguhkan tidak bisa membuat keluarga', $q$select public.start_family('X Y', 'father')$q$, 'ADULT_ONLY');

  perform pg_temp.act_as(ani);
  perform pg_temp.equals('hanya pengumuman yang sudah waktunya', (select count(*)::int from jsonb_array_elements(public.my_notifications() -> 'items') i where i ->> 'kind' = 'info'), 1);
  insert into public.notification_settings (user_id, info) values (ani, false) on conflict (user_id) do update set info = false;
  perform pg_temp.equals('preferensi dihormati', (select count(*)::int from jsonb_array_elements(public.my_notifications() -> 'items') i where i ->> 'kind' = 'info'), 0);
  perform pg_temp.act_as_owner();
  insert into public.learning_contents (category_key, title, status, author_id) values ('adab', 'Materi disetujui', 'approved', boss) returning id into c;
  update public.learning_contents set status = 'published' where id = c;
  perform pg_temp.act_as(ani);
  perform pg_temp.equals('materi terbit diumumkan', (select count(*)::int from jsonb_array_elements(public.my_notifications() -> 'items') i where i ->> 'link' = '/learn/' || c), 1);
  perform pg_temp.act_as(budi);
  perform pg_temp.equals('notifikasi orang lain tidak terlihat', (select count(*)::int from public.notifications), 0);

  perform pg_temp.act_as(boss);
  perform pg_temp.equals('super admin membaca audit', public.admin_audit(null) #>> '{0,actor}' is not null, true);
  perform public.set_user_suspended(admin, true, 'Uji pengelola');
  perform pg_temp.act_as(admin);
  perform pg_temp.fails('pengelola yang ditangguhkan kehilangan izin', 'select public.admin_stats()', 'FORBIDDEN');
end $$;
rollback;

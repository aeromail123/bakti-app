-- Uji Tahap E: pemeriksaan doa, favorit, dan jalur belajar.
begin;
\ir helpers.sql

do $$
declare
  guru  constant uuid := '00000000-0000-4000-8000-0000000000e1';
  siti  constant uuid := '00000000-0000-4000-8000-0000000000e2';
  budi  constant uuid := '00000000-0000-4000-8000-0000000000e3';
  boss  constant uuid := '00000000-0000-4000-8000-0000000000e4';
  a uuid; b uuid; d uuid; jalur uuid;
begin
  perform pg_temp.sign_up(guru, 'guru@e.test'); perform pg_temp.sign_up(siti, 'siti@e.test'); perform pg_temp.sign_up(budi, 'budi@e.test'); perform pg_temp.sign_up(boss, 'boss@e.test');
  insert into public.user_roles (user_id, role_key) values (guru, 'content_reviewer'), (boss, 'admin');

  perform pg_temp.act_as(guru);
  perform public.review_devotion('aaaaaaaaaaaa', 'approved', null);
  perform pg_temp.fails('mengembalikan wajib bercatatan', $q$select public.review_devotion('bbbbbbbbbbbb', 'rejected', ' ')$q$, 'NOTE_REQUIRED');
  perform public.review_devotion('bbbbbbbbbbbb', 'rejected', 'Harakat keliru');
  perform pg_temp.fails('id asal ditolak', $q$select public.review_devotion('bukan-id', 'approved', null)$q$, 'check');
  perform pg_temp.fails('hasil tidak bisa ditulis langsung', $q$insert into public.devotion_reviews (item_id, decision) values ('cccccccccccc', 'approved')$q$, 'permission denied');
  perform pg_temp.fails('identitas peninjau tertutup', 'select reviewer_id from public.devotion_reviews', 'permission denied');
  perform pg_temp.act_as(boss);
  perform pg_temp.fails('admin bukan peninjau', $q$select public.review_devotion('cccccccccccc', 'approved', null)$q$, 'FORBIDDEN');
  perform pg_temp.act_as(siti);
  perform pg_temp.equals('pengguna hanya melihat yang disetujui', (select string_agg(item_id, ',') from public.devotion_reviews), 'aaaaaaaaaaaa');
  perform pg_temp.fails('pengguna tidak bisa menyetujui', $q$select public.review_devotion('bbbbbbbbbbbb', 'approved', null)$q$, 'FORBIDDEN');
  insert into public.devotion_favorites (item_id) values ('aaaaaaaaaaaa');
  perform pg_temp.act_as(budi);
  perform pg_temp.equals('favorit orang lain tidak terlihat', (select count(*)::int from public.devotion_favorites), 0);
  perform pg_temp.act_as(guru);
  perform public.review_devotion('bbbbbbbbbbbb', 'approved', 'abaikan');
  perform pg_temp.equals('keputusan bisa diganti', (select decision || note from public.devotion_reviews where item_id = 'bbbbbbbbbbbb'), 'approved');

  perform pg_temp.act_as_owner();
  perform pg_temp.equals('tercatat di audit', (select count(*)::int from public.audit_logs where action like 'devotion.%'), 3);
  insert into public.learning_contents (category_key, title, status) values ('adab', 'Materi A', 'published') returning id into a;
  insert into public.learning_contents (category_key, title, status) values ('adab', 'Materi B', 'published') returning id into b;
  insert into public.learning_contents (category_key, title, status) values ('adab', 'Materi draf', 'draft') returning id into d;

  perform pg_temp.act_as(boss);
  jalur := public.save_learning_path(null, 'Adab Dasar', 'Mulai dari sini', '{teen,adult}', array[b, d]);
  perform pg_temp.fails('materi draf tidak bisa ikut terbit', format('select public.publish_learning_path(%L, true)', jalur), 'PATH_INCOMPLETE');
  perform public.save_learning_path(jalur, 'Adab Dasar', 'Mulai dari sini', '{teen,adult}', array[b]);
  perform pg_temp.fails('minimal dua materi', format('select public.publish_learning_path(%L, true)', jalur), 'PATH_INCOMPLETE');
  perform public.save_learning_path(jalur, 'Adab Dasar', 'Mulai dari sini', '{teen,adult}', array[b, a]);
  perform pg_temp.act_as(siti);
  perform pg_temp.equals('jalur draf tersembunyi', (select count(*)::int from public.learning_paths) + (select count(*)::int from public.learning_path_items), 0);
  perform pg_temp.fails('pengguna tidak bisa membuat jalur', $q$select public.save_learning_path(null, 'Jalur', 'Uji coba', '{adult}', '{}')$q$, 'FORBIDDEN');
  perform pg_temp.act_as(boss);
  perform public.publish_learning_path(jalur, true);
  perform pg_temp.fails('jalur terbit tidak bisa diubah', format('select public.save_learning_path(%L, %L, %L, %L, %L)', jalur, 'Baru', 'Baru saja', '{adult}', '{}'), 'INVALID_STATUS');
  perform pg_temp.act_as(siti);
  perform pg_temp.equals('urutan materi tersimpan', (select string_agg(c.title, ',' order by i.position) from public.learning_path_items i join public.learning_contents c on c.id = i.content_id), 'Materi B,Materi A');
  perform pg_temp.fails('pengguna tidak bisa menarik jalur', format('select public.publish_learning_path(%L, false)', jalur), 'FORBIDDEN');
  perform pg_temp.act_as_anon();
  perform pg_temp.fails('tanpa masuk tertutup', 'select item_id from public.devotion_reviews', 'permission denied');
end $$;
rollback;

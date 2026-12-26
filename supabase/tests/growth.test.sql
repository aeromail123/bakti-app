-- Uji Tahap F: planner, Journey of Kindness, kalender Hijriah, dan dinding apresiasi.
begin;
\ir helpers.sql

do $$
declare
  ibu  constant uuid := '00000000-0000-4000-8000-0000000000c1';
  ayah constant uuid := '00000000-0000-4000-8000-0000000000c2';
  kakek constant uuid := '00000000-0000-4000-8000-0000000000c3';
  boss constant uuid := '00000000-0000-4000-8000-0000000000c4';
  f uuid; kode text; rahasia uuid; dinding uuid; langkah uuid;
begin
  perform pg_temp.sign_up(ibu, 'ibu@f.test'); perform pg_temp.sign_up(ayah, 'ayah@f.test');
  perform pg_temp.sign_up(kakek, 'kakek@f.test'); perform pg_temp.sign_up(boss, 'boss@f.test');
  insert into public.user_roles (user_id, role_key) values (boss, 'super_admin'), (boss, 'admin');

  -- Kebiasaan dan planner
  perform pg_temp.act_as(ibu);
  insert into public.habits (name, kind, target_per_week, category) values ('Tilawah', 'worship', 7, 'quran');
  insert into public.habits (name, kind, target_per_week) values ('Versi lama aplikasi', 'good', 7);
  perform pg_temp.fails('kategori tidak dikenal ditolak', $q$insert into public.habits (name, category) values ('X uji', 'ranking')$q$, 'category');
  insert into public.planner_items (title, plan_date, slot) values ('Menelepon ibu', current_date, 'maghrib');
  update public.planner_items set done = true;
  perform pg_temp.fails('waktu tidak dikenal ditolak', $q$insert into public.planner_items (title, plan_date, slot) values ('Uji', current_date, 'malam')$q$, 'slot');
  perform pg_temp.fails('planner orang lain tidak bisa diisi', format('insert into public.planner_items (user_id, title, plan_date) values (%L, %L, current_date)', ayah, 'Uji'), 'permission denied');
  perform pg_temp.act_as(boss);
  perform pg_temp.equals('admin tidak bisa membaca planner', (select count(*)::int from public.planner_items), 0);

  -- Journey of Kindness
  perform pg_temp.equals('tiga rangkaian dengan 21 langkah', (select count(*)::int from public.journey_steps), 21);
  select id into langkah from public.journey_steps limit 1;
  insert into public.journey_completions (step_id) values (langkah);
  perform pg_temp.fails('langkah tidak bisa diubah pengguna', 'update public.journey_steps set title = ''Diubah''', 'permission denied');
  perform pg_temp.act_as(ibu);
  perform pg_temp.equals('langkah orang lain tidak terlihat', (select count(*)::int from public.journey_completions), 0);
  perform pg_temp.act_as_owner();
  update public.journeys set status = 'draft';
  perform pg_temp.act_as(ibu);
  perform pg_temp.equals('rangkaian draf tersembunyi', (select count(*)::int from public.journey_steps), 0);
  perform pg_temp.fails('rangkaian draf tidak bisa dicatat', format('insert into public.journey_completions (step_id) values (%L)', langkah), 'row-level security');

  -- Kalender Hijriah
  perform pg_temp.equals('1 Ramadan 1448', (select starts_on from public.hijri_months where hijri_year = 1448 and hijri_month = 9), '2027-02-08'::date);
  perform pg_temp.equals('pengguna biasa tidak bisa menggeser', pg_temp.affected('update public.hijri_months set starts_on = starts_on + 1 where hijri_year = 1448 and hijri_month = 10'), 0);
  perform pg_temp.act_as(boss);
  perform pg_temp.fails('bulan 31 hari ditolak', 'update public.hijri_months set starts_on = starts_on + 1 where hijri_year = 1448 and hijri_month = 10', 'HIJRI_LENGTH');
  perform pg_temp.equals('pengelola bisa memajukan sehari', pg_temp.affected('update public.hijri_months set starts_on = starts_on - 1 where hijri_year = 1448 and hijri_month = 10'), 1);
  perform pg_temp.fails('bulan tidak boleh terlewat', $q$insert into public.hijri_months (hijri_year, hijri_month, starts_on) values (1449, 10, '2028-02-26')$q$, 'HIJRI_GAP');
  insert into public.hijri_months (hijri_year, hijri_month, starts_on) values (1449, 9, '2028-01-28');
  perform pg_temp.act_as_owner();
  perform pg_temp.equals('perubahan kalender tercatat', (select count(*)::int from public.audit_logs where action = 'hijri.changed'), 2);

  -- Dinding apresiasi
  perform pg_temp.act_as(ibu);
  perform public.start_family('Keluarga F', 'mother');
  f := (public.my_family() ->> 'id')::uuid;
  kode := public.create_invite(null, 'ayah@f.test', true);
  perform pg_temp.act_as(ayah); perform public.accept_parent_invite(kode, 'father');
  perform pg_temp.act_as(ibu); kode := public.create_invite(null, 'kakek@f.test', true);
  perform pg_temp.act_as(kakek); perform public.accept_parent_invite(kode, 'guardian');
  perform pg_temp.act_as(ibu);
  insert into public.appreciations (family_id, to_user, message) values (f, ayah, 'Pesan pribadi') returning id into rahasia;
  insert into public.appreciations (family_id, to_user, message, on_wall) values (f, ayah, 'Pesan dinding', true) returning id into dinding;
  perform pg_temp.act_as(kakek);
  perform pg_temp.equals('anggota lain hanya melihat dinding', (select string_agg(message, ',') from public.appreciations), 'Pesan dinding');
  perform pg_temp.equals('anggota lain tidak bisa mengubah', pg_temp.affected('update public.appreciations set on_wall = false'), 0);
  perform pg_temp.equals('anggota lain tidak bisa menghapus', pg_temp.affected('delete from public.appreciations'), 0);
  perform pg_temp.act_as(ayah);
  perform pg_temp.fails('penerima tidak bisa membuka pesan pribadi', format('update public.appreciations set on_wall = true where id = %L', rahasia), 'row-level security');
  perform pg_temp.fails('isi pesan tidak bisa diubah', 'update public.appreciations set message = ''Diubah''', 'permission denied');
  perform pg_temp.equals('penerima bisa menurunkan dari dinding', pg_temp.affected(format('update public.appreciations set on_wall = false where id = %L', dinding)), 1);
  perform pg_temp.act_as(boss);
  perform pg_temp.equals('admin tidak bisa membaca apresiasi', (select count(*)::int from public.appreciations), 0);

  -- Penghapusan akun
  perform pg_temp.act_as(ibu, 5); perform public.delete_my_account(); perform pg_temp.act_as_owner();
  perform pg_temp.equals('planner ikut terhapus', (select count(*)::int from public.planner_items), 0);
end $$;
rollback;

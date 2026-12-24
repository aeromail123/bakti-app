-- Uji keluarga: hubungan, akun remaja, persetujuan, dan kerahasiaan.
begin;
\ir helpers.sql
do $$
declare
  ibu   constant uuid := '00000000-0000-4000-8000-0000000000a1';
  ayah  constant uuid := '00000000-0000-4000-8000-0000000000a2';
  lain  constant uuid := '00000000-0000-4000-8000-0000000000a3';
  anak  constant uuid := '00000000-0000-4000-8000-0000000000a4';
  palsu constant uuid := '00000000-0000-4000-8000-0000000000a5';
  boss  constant uuid := '00000000-0000-4000-8000-0000000000a6';
  teen  constant date := current_date - interval '15 years';
  kid   constant date := current_date - interval '8 years';
  k uuid; t uuid; a uuid; e uuid; f uuid; kode text; r jsonb;
begin
  perform pg_temp.sign_up(ibu, 'ibu@uji.test'); perform pg_temp.sign_up(ayah, 'ayah@uji.test');
  perform pg_temp.sign_up(lain, 'lain@uji.test'); perform pg_temp.sign_up(boss, 'boss@uji.test');
  insert into public.user_roles (user_id, role_key) values (boss, 'super_admin');
  select id into a from public.activities where period = 'daily' limit 1;

  -- Mode Orang Tua dan profil anak
  perform pg_temp.act_as(ibu);
  perform pg_temp.fails('tanpa Mode Orang Tua tidak bisa menambah anak', format('select public.save_child(null, %L, %L, true)', 'Anak', kid), 'FORBIDDEN');
  perform public.start_family('Keluarga Uji', 'mother');
  perform pg_temp.fails('satu orang satu keluarga', $q$select public.start_family('Lagi', 'mother')$q$, 'ALREADY_IN_FAMILY');
  perform pg_temp.fails('profil anak butuh persetujuan', format('select public.save_child(null, %L, %L, false)', 'Anak', kid), 'CONSENT_REQUIRED');
  perform pg_temp.fails('orang dewasa bukan anak', $q$select public.save_child(null, 'Dewasa', '1990-01-01', true)$q$, 'NOT_A_CHILD');
  k := public.save_child(null, 'Si Kecil', kid, true);
  t := public.save_child(null, 'Remaja Uji', teen, true);
  insert into public.child_activity_records (child_id, activity_id, period_start) values (t, a, current_date);
  perform pg_temp.equals('ringkasan anak tanpa akun', public.child_summary(t), '{"missions": 1}'::jsonb);
  perform pg_temp.fails('tabel anak tertutup', 'select * from public.children', 'permission denied');
  perform pg_temp.fails('tabel undangan tertutup', 'select * from public.child_account_links', 'permission denied');

  perform pg_temp.act_as(lain);
  perform pg_temp.equals('bukan keluarga: tidak ada data', public.my_family(), null::jsonb);
  perform public.start_family('Keluarga Lain', 'father');
  perform pg_temp.fails('keluarga lain tidak bisa melihat anak', format('select public.child_summary(%L)', t), 'NOT_FOUND');
  perform pg_temp.fails('keluarga lain tidak bisa mengubah anak', format('select public.save_child(%L, %L, %L, true)', k, 'Diubah', kid), 'NOT_FOUND');
  perform pg_temp.fails('keluarga lain tidak bisa mencatat misi', format('insert into public.child_activity_records (child_id, activity_id, period_start) values (%L, %L, current_date)', k, a), 'row-level security');

  -- Undangan akun remaja
  perform pg_temp.act_as(ibu);
  perform pg_temp.fails('akun remaja tertutup sampai dinyalakan', format('select public.create_invite(%L, %L, true)', t, 'remaja@uji.test'), 'FEATURE_DISABLED');
  perform pg_temp.equals('orang tua tidak bisa menyalakan fitur', pg_temp.affected('update public.feature_configurations set enabled = true'), 0);
  perform pg_temp.act_as(boss);
  update public.feature_configurations set enabled = true where key = 'teen_accounts';
  perform pg_temp.act_as(ibu);
  perform pg_temp.fails('di bawah 13 tahun tidak bisa punya akun', format('select public.create_invite(%L, %L, true)', k, 'kecil@uji.test'), 'AGE_NOT_ALLOWED');
  perform pg_temp.fails('akun remaja butuh persetujuan', format('select public.create_invite(%L, %L, false)', t, 'remaja@uji.test'), 'CONSENT_REQUIRED');
  kode := public.create_invite(t, ' Remaja@uji.test', true);
  perform pg_temp.act_as_owner();
  perform pg_temp.equals('kode tidak disimpan apa adanya', (select count(*)::int from public.child_account_links l where l::text like '%' || replace(kode, '-', '') || '%'), 0);
  perform pg_temp.fails('remaja tidak bisa mendaftar tanpa undangan', format('select pg_temp.sign_up(%L, %L, %L)', palsu, 'x@uji.test', jsonb_build_object('birth_date', teen)), 'usia 18');
  perform pg_temp.fails('kode salah ditolak', format('select pg_temp.sign_up(%L, %L, %L)', palsu, 'remaja@uji.test', '{"invite_code":"AAAA-BBBB-CCCC"}'::jsonb), 'INVALID_INVITE');
  perform pg_temp.fails('kode benar dengan email lain ditolak', format('select pg_temp.sign_up(%L, %L, %L)', palsu, 'maling@uji.test', jsonb_build_object('invite_code', kode)), 'INVALID_INVITE');
  perform pg_temp.sign_up(anak, 'remaja@uji.test', jsonb_build_object('invite_code', lower(kode), 'birth_date', '1980-01-01', 'full_name', 'Remaja Sendiri'));
  perform pg_temp.equals('tanggal lahir diambil dari profil anak', (select birth_date from public.profiles where id = anak), teen);
  perform pg_temp.equals('profil anak lama yang ditautkan', (select user_id from public.children where id = t), anak);
  perform pg_temp.equals('riwayat misi ikut pindah', (select count(*)::int from public.activity_completions where user_id = anak), 1);
  perform pg_temp.fails('kode tidak bisa dipakai dua kali', format('select pg_temp.sign_up(%L, %L, %L)', palsu, 'remaja@uji.test', jsonb_build_object('invite_code', kode)));

  -- Akun remaja
  perform pg_temp.act_as(anak);
  perform public.complete_onboarding(null, '{learning}', null, null);
  perform pg_temp.equals('remaja dikenali', public.my_account() ->> 'age_group', 'teen');
  perform pg_temp.fails('remaja tidak bisa membuka Mode Orang Tua', $q$select public.start_family('X', 'father')$q$, 'ADULT_ONLY');
  perform pg_temp.fails('remaja tidak bisa mengubah izinnya sendiri', format('select public.set_child_access(%L, true)', t), 'FORBIDDEN');
  perform pg_temp.equals('saudara tidak melihat tanggal lahir', public.my_family() #> '{children,0,birth_date}', 'null'::jsonb);
  insert into public.reflections (kind, entry_date, grateful) values ('daily', current_date, 'rahasia remaja');
  insert into public.habits (name) values ('Kebiasaan rahasia');
  perform pg_temp.act_as(ibu);
  perform pg_temp.equals('orang tua tidak bisa membaca jurnal', (select count(*)::int from public.reflections), 0);
  perform pg_temp.equals('orang tua tidak bisa membaca kebiasaan', (select count(*)::int from public.habits), 0);
  r := public.child_summary(t);
  perform pg_temp.equals('ringkasan berisi jumlah saja', r, '{"lessons": 0, "quizzes": 0, "missions": 1, "habits": 0, "badges": 0}'::jsonb);
  perform pg_temp.fails('data akun anak tidak bisa diubah orang tua', format('select public.save_child(%L, %L, %L, true)', t, 'Diubah', teen), 'CHILD_HAS_ACCOUNT');
  perform pg_temp.act_as(anak);
  perform public.set_my_sharing(true, false);
  perform pg_temp.act_as(ibu);
  perform pg_temp.equals('pilihan berbagi remaja dihormati', public.child_summary(t), '{"lessons": 0, "quizzes": 0}'::jsonb);
  perform public.set_child_access(t, false);
  perform pg_temp.act_as(anak);
  perform pg_temp.equals('izin dicabut: akun dijeda', (public.my_account() ->> 'access_paused')::boolean, true);
  perform pg_temp.equals('izin dicabut: misi tertutup', (select count(*)::int from public.activities), 0);
  perform pg_temp.equals('izin dicabut: keluarga tertutup', public.my_family(), null::jsonb);
  perform pg_temp.act_as(ibu);
  perform public.set_child_access(t, true);
  perform pg_temp.equals('setiap perubahan izin tercatat', (select count(*)::int from public.consent_records where consent_type = 'child_account'), 3);
  perform pg_temp.fails('riwayat izin tidak bisa diubah', 'update public.consent_records set granted = true', 'permission denied');
  perform pg_temp.act_as(boss);
  perform pg_temp.equals('super admin tidak melihat keluarga', (select count(*)::int from public.consent_records) + (select count(*)::int from public.family_events), 0);
  perform pg_temp.fails('role pengelola tidak untuk remaja', format('select public.set_user_role(%L, %L, true)', anak, 'content_editor'), 'ADULT_ONLY');

  -- Orang tua kedua
  perform pg_temp.act_as(ibu);
  kode := public.create_invite(null, 'ayah@uji.test', null);
  perform pg_temp.act_as(lain);
  perform pg_temp.fails('anggota keluarga lain tidak bisa bergabung', format('select public.accept_parent_invite(%L, %L)', kode, 'father'), 'ALREADY_IN_FAMILY');
  perform pg_temp.act_as(boss);
  perform pg_temp.fails('undangan hanya untuk email tujuan', format('select public.accept_parent_invite(%L, %L)', kode, 'father'), 'INVALID_INVITE');
  perform pg_temp.act_as(ayah);
  perform public.accept_parent_invite(kode, 'father');
  perform pg_temp.equals('dua orang tua', jsonb_array_length(public.my_family() -> 'parents'), 2);

  -- Kegiatan dan apresiasi
  f := (public.my_family() ->> 'id')::uuid;
  perform pg_temp.act_as(anak);
  insert into public.family_events (family_id, title, event_date) values (f, 'Makan bersama', current_date) returning id into e;
  insert into public.family_event_participants (event_id) values (e);
  insert into public.appreciations (family_id, to_user, message) values (f, ibu, 'Terima kasih, Bu');
  perform pg_temp.fails('tidak bisa mengapresiasi di luar keluarga', format('insert into public.appreciations (family_id, to_user, message) values (%L, %L, %L)', f, lain, 'Halo'), 'row-level security');
  perform pg_temp.act_as(ayah);
  perform pg_temp.equals('apresiasi hanya untuk pengirim dan penerima', (select count(*)::int from public.appreciations), 0);
  perform pg_temp.equals('kegiatan terlihat sekeluarga', (select count(*)::int from public.family_events), 1);
  perform pg_temp.act_as(lain);
  perform pg_temp.equals('keluarga lain tidak melihat kegiatan', (select count(*)::int from public.family_events) + (select count(*)::int from public.family_event_participants), 0);
  perform pg_temp.fails('tidak bisa menulis ke keluarga lain', format('insert into public.family_events (family_id, title, event_date) values (%L, %L, current_date)', f, 'Menyusup'), 'row-level security');

  -- Keluar dan hapus
  perform pg_temp.act_as(ayah);
  perform pg_temp.fails('keluar butuh password baru', 'select public.leave_family()', 'REAUTHENTICATION_REQUIRED');
  perform pg_temp.act_as(ayah, 5);
  perform public.leave_family();
  perform pg_temp.act_as(ibu, 5);
  perform pg_temp.fails('orang tua terakhir tidak bisa pergi selama ada akun remaja', 'select public.delete_my_account()', 'HAS_CHILD_ACCOUNT');
  perform public.delete_child(t);
  perform pg_temp.act_as_owner();
  perform pg_temp.equals('akun remaja ikut terhapus', (select count(*)::int from auth.users where id = anak) + (select count(*)::int from public.reflections), 0);
  perform pg_temp.act_as(ibu, 5);
  perform public.delete_my_account();
  perform pg_temp.act_as_owner();
  perform pg_temp.equals('keluarga tanpa orang tua dihapus beserta profil anak', (select count(*)::int from public.children) + (select count(*)::int from public.families where id = f), 0);
end $$;
rollback;

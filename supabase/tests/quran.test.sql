-- Uji Al-Qur'an: bookmark, bacaan terakhir, hafalan, dan murajaah.
begin;
\ir helpers.sql

do $$
declare
  siti constant uuid := '00000000-0000-4000-8000-0000000000d1';
  budi constant uuid := '00000000-0000-4000-8000-0000000000d2';
  d constant date := current_date;
begin
  perform pg_temp.sign_up(siti, 'siti@q.test'); perform pg_temp.sign_up(budi, 'budi@q.test');
  perform pg_temp.equals('6236 ayat', (select sum(private.ayah_count(s))::int from generate_series(1, 114) s), 6236);

  perform pg_temp.act_as(siti);
  insert into public.quran_bookmarks (surah, ayah) values (2, 286);
  perform pg_temp.fails('ayat di luar surah ditolak', 'insert into public.quran_bookmarks (surah, ayah) values (2, 287)', 'check');
  perform pg_temp.fails('surah 115 ditolak', 'insert into public.quran_bookmarks (surah, ayah) values (115, 1)', 'check');
  insert into public.quran_last_read (surah, ayah) values (18, 10) on conflict (user_id) do update set surah = 18, ayah = 10;
  insert into public.quran_last_read (surah, ayah) values (36, 1) on conflict (user_id) do update set surah = excluded.surah, ayah = excluded.ayah;
  perform pg_temp.equals('satu bacaan terakhir', (select string_agg(surah || ':' || ayah, ',') from public.quran_last_read), '36:1');

  perform pg_temp.equals('hafalan baru', public.record_memorization(67, 1, 5, 'new', d), 5);
  perform pg_temp.equals('ayat yang sama tidak ganda', public.record_memorization(67, 4, 6, 'new', d), 1);
  perform pg_temp.fails('rentang di luar surah ditolak', format('select public.record_memorization(67, 1, 31, %L, %L)', 'new', d), 'INVALID_RANGE');
  perform pg_temp.fails('tanggal mundur ditolak', format('select public.record_memorization(67, 7, 7, %L, %L)', 'new', d - 9), 'INVALID_DATE');
  perform pg_temp.fails('jenis lain ditolak', format('select public.record_memorization(67, 7, 7, %L, %L)', 'x', d), 'INVALID_KIND');
  perform pg_temp.equals('belum jatuh tempo: jadwal tetap', public.record_memorization(67, 1, 6, 'good', d), 0);
  update public.quran_memorization set next_review_on = d;
  perform pg_temp.equals('murajaah lancar', public.record_memorization(67, 1, 3, 'good', d), 3);
  perform pg_temp.equals('berikutnya 3 hari lagi', (select max(next_review_on) from public.quran_memorization where ayah <= 3), d + 3);
  update public.quran_memorization set stage = 4, next_review_on = d where ayah = 1;
  perform public.record_memorization(67, 1, 1, 'good', d);
  perform pg_temp.equals('jarak terjauh 30 hari', (select next_review_on from public.quran_memorization where ayah = 1), d + 30);
  perform public.record_memorization(67, 1, 1, 'again', d);
  perform pg_temp.equals('perlu diulang: besok', (select next_review_on from public.quran_memorization where ayah = 1), d + 1);
  perform pg_temp.equals('ringkasan', (select memorized::int from public.memorization_summary() where surah = 67), 6);
  perform pg_temp.equals('riwayat', (select count(*)::int from public.quran_memorization_log), 5);
  insert into public.quran_goals (surah, target_date) values (67, d + 7);

  perform pg_temp.act_as(budi);
  perform pg_temp.equals('orang lain tidak melihat apa pun', (select count(*)::int from public.quran_bookmarks) + (select count(*)::int from public.quran_last_read)
    + (select count(*)::int from public.quran_memorization) + (select count(*)::int from public.quran_goals) + (select count(*)::int from public.quran_memorization_log)
    + (select count(*)::int from public.memorization_summary()), 0);
  perform pg_temp.equals('murajaah tidak menyentuh milik orang lain', public.record_memorization(67, 1, 6, 'again', d), 0);
  perform pg_temp.fails('tidak bisa mengisi milik orang lain', format('insert into public.quran_bookmarks (user_id, surah, ayah) values (%L, 1, 1)', siti), 'permission denied');
  perform pg_temp.act_as_anon();
  perform pg_temp.fails('tanpa masuk tertutup', 'select public.memorization_summary()', 'permission denied');
end $$;
rollback;

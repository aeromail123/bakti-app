-- Uji kerahasiaan riwayat tasbih.
begin;
\ir helpers.sql

do $$
declare
  owner_id constant uuid := '00000000-0000-4000-8000-0000000000f1';
  boss     constant uuid := '00000000-0000-4000-8000-0000000000f2';
  session  constant uuid := '00000000-0000-4000-8000-00000000aaaa';
  n int;
begin
  perform pg_temp.sign_up(owner_id, 't@uji.test');
  perform pg_temp.sign_up(boss, 'b@uji.test');
  insert into public.user_roles (user_id, role_key) values (boss, 'super_admin'), (boss, 'admin');

  perform pg_temp.act_as(owner_id);
  insert into public.tasbih_sessions (id, dhikr, count, target, performed_on) values (session, 'Tasbih', 33, 33, current_date);
  insert into public.tasbih_sessions (id, dhikr, count, target, performed_on) values (session, 'Tasbih', 33, 33, current_date) on conflict (id) do nothing;
  select count(*) into n from public.tasbih_sessions;
  perform pg_temp.equals('pengiriman ulang tidak mencatat dua kali', n, 1);
  perform pg_temp.fails('hitungan nol ditolak', $q$insert into public.tasbih_sessions (dhikr, count, performed_on) values ('Tasbih', 0, current_date)$q$, 'count');
  perform pg_temp.fails('nama kosong ditolak', $q$insert into public.tasbih_sessions (dhikr, count, performed_on) values ('   ', 5, current_date)$q$, 'dhikr');
  perform pg_temp.fails('tidak bisa mencatat atas nama orang lain', format('insert into public.tasbih_sessions (user_id, dhikr, count, performed_on) values (%L, %L, 5, current_date)', boss, 'Tasbih'), 'permission denied');
  perform pg_temp.fails('hitungan lama tidak bisa diubah', 'update public.tasbih_sessions set count = 99', 'permission denied');

  perform pg_temp.act_as(boss);
  select count(*) into n from public.tasbih_sessions;
  perform pg_temp.equals('admin tidak bisa membaca riwayat tasbih', n, 0);
  perform pg_temp.equals('tidak bisa menghapus riwayat orang lain', pg_temp.affected('delete from public.tasbih_sessions'), 0);

  perform pg_temp.act_as_anon();
  perform pg_temp.fails('anon tidak bisa membaca riwayat tasbih', 'select * from public.tasbih_sessions', 'permission denied');

  perform pg_temp.act_as(owner_id, 5);
  perform public.delete_my_account();
  perform pg_temp.act_as_owner();
  select count(*) into n from public.tasbih_sessions;
  perform pg_temp.equals('riwayat ikut terhapus bersama akun', n, 0);
end $$;
rollback;

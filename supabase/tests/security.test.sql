-- Uji otomatis hak akses. Setiap kegagalan menghentikan skrip dengan error.
begin;

create function pg_temp.act_as(p_user uuid, p_password_age int default null) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', p_user, 'role', 'authenticated',
    'amr', case when p_password_age is null then '[]'::json
      else json_build_array(json_build_object('method', 'password', 'timestamp', extract(epoch from now())::bigint - p_password_age)) end)::text, true);
  perform set_config('role', 'authenticated', true);
end $$;
create function pg_temp.act_as_owner() returns void language plpgsql as $$
begin perform set_config('request.jwt.claims', '', true); perform set_config('role', session_user, true); end $$;
create function pg_temp.act_as_anon() returns void language plpgsql as $$
begin perform set_config('request.jwt.claims', '', true); perform set_config('role', 'anon', true); end $$;
create function pg_temp.equals(p_name text, p_actual anyelement, p_expected anyelement) returns void language plpgsql as $$
begin
  if p_actual is distinct from p_expected then raise exception 'GAGAL: % (hasil %, seharusnya %)', p_name, p_actual, p_expected; end if;
  raise notice 'ok - %', p_name;
end $$;
create function pg_temp.fails(p_name text, p_sql text, p_message text default '') returns void language plpgsql as $$
begin
  begin execute p_sql;
  exception when others then
    if position(p_message in sqlerrm) = 0 then raise exception 'GAGAL: % (pesan: %)', p_name, sqlerrm; end if;
    raise notice 'ok - %', p_name;
    return;
  end;
  raise exception 'GAGAL: % (seharusnya ditolak)', p_name;
end $$;
create function pg_temp.affected(p_sql text) returns int language plpgsql as $$
declare n int; begin execute p_sql; get diagnostics n = row_count; return n; end $$;
create function pg_temp.sign_up(p_id uuid, p_email text, p_override jsonb default '{}') returns void language sql as $$
  insert into auth.users (id, email, raw_user_meta_data) values (p_id, p_email, jsonb_build_object(
    'full_name', ' Ibu Uji ', 'phone', '+6281234567890', 'birth_date', '1990-05-17', 'sub', 'x', 'role', 'super_admin',
    'terms_version', '0.2-draf', 'privacy_version', '0.2-draf') || p_override)
$$;

do $$
declare
  a constant uuid := '00000000-0000-4000-8000-00000000000a';
  b constant uuid := '00000000-0000-4000-8000-00000000000b';
  s constant uuid := '00000000-0000-4000-8000-00000000000c';
  l constant uuid := '00000000-0000-4000-8000-00000000000d';
  today constant date := (now() at time zone 'Asia/Jakarta')::date;
  n int;
begin
  -- Pendaftaran
  perform pg_temp.sign_up(a, 'a@uji.test');
  perform pg_temp.sign_up(b, 'b@uji.test', '{"phone": ""}');
  perform pg_temp.sign_up(s, 's@uji.test', jsonb_build_object('birth_date', today - interval '18 years'));
  select count(*) into n from public.profiles where id in (a, b, s) and full_name = 'Ibu Uji';
  perform pg_temp.equals('profil dibuat otomatis, tepat 18 tahun diterima', n, 3);
  perform pg_temp.equals('nomor handphone opsional', (select phone from public.profiles where id = b), null::text);
  perform pg_temp.equals('data pribadi dibuang dari metadata auth', (select raw_user_meta_data from auth.users where id = a), '{"sub": "x", "role": "super_admin"}'::jsonb);
  perform pg_temp.equals('role dari metadata diabaikan', (select count(*) from public.user_roles), 0::bigint);
  perform pg_temp.fails('usia 17 ditolak', format('select pg_temp.sign_up(gen_random_uuid(), %L, %L)', 'c@uji.test', jsonb_build_object('birth_date', (today - interval '18 years' + interval '1 day')::date)), '18 tahun');
  perform pg_temp.fails('tanpa tanggal lahir ditolak', $q$select pg_temp.sign_up(gen_random_uuid(), 'c@uji.test', '{"birth_date": null}')$q$, '18 tahun');
  perform pg_temp.fails('versi dokumen lama ditolak', $q$select pg_temp.sign_up(gen_random_uuid(), 'c@uji.test', '{"terms_version": "0.1-draf"}')$q$, 'persetujuan');
  perform pg_temp.fails('nomor salah ditolak', $q$select pg_temp.sign_up(gen_random_uuid(), 'c@uji.test', '{"phone": "0812"}')$q$, 'phone');

  -- Kelompok usia
  perform pg_temp.equals('kelompok usia 12', private.age_group((today - interval '13 years' + interval '1 day')::date), 'child');
  perform pg_temp.equals('kelompok usia 13', private.age_group((today - interval '13 years')::date), 'teen');
  perform pg_temp.equals('kelompok usia 18', private.age_group((today - interval '18 years')::date), 'adult');

  -- Isolasi antar pengguna
  perform pg_temp.act_as(a);
  perform pg_temp.equals('hanya melihat profil sendiri', (select count(*) from public.profiles), 1::bigint);
  perform pg_temp.equals('hanya melihat persetujuan sendiri', (select count(*) from public.policy_consents), 2::bigint);
  perform pg_temp.equals('tidak bisa mengubah profil orang lain', pg_temp.affected(format('update public.profiles set full_name = %L where id = %L', 'Diretas', b)), 0);
  perform pg_temp.equals('bisa mengubah nama sendiri', pg_temp.affected(format('update public.profiles set full_name = %L where id = %L', 'Nama Baru', a)), 1);
  perform pg_temp.fails('tanggal lahir tidak bisa diubah langsung', 'update public.profiles set birth_date = date ''2000-01-01''', 'permission denied');
  perform pg_temp.fails('status onboarding tidak bisa diubah langsung', 'update public.profiles set onboarded_at = now()', 'permission denied');
  perform pg_temp.fails('persetujuan tidak bisa dihapus', 'delete from public.policy_consents', 'permission denied');

  -- Onboarding
  perform pg_temp.equals('ringkasan akun baru', public.my_account(), '{"age_group": "adult", "onboarded": false, "permissions": [], "pending_documents": []}'::jsonb);
  perform public.complete_onboarding('2001-01-01', array['learning', 'family'], null, null);
  perform pg_temp.equals('onboarding tercatat', (public.my_account() ->> 'onboarded')::boolean, true);
  perform pg_temp.equals('tanggal lahir tidak tertimpa', (select birth_date from public.profiles), date '1990-05-17');
  perform pg_temp.fails('minat di luar daftar ditolak', $q$select public.complete_onboarding(null, array['lain'], null, null)$q$, 'focus_areas');

  -- Akun lama: belum punya tanggal lahir dan belum menyetujui versi baru
  perform pg_temp.act_as_owner();
  perform pg_temp.sign_up(l, 'l@uji.test');
  update public.profiles set birth_date = null where id = l;
  delete from public.policy_consents where user_id = l;
  perform pg_temp.act_as(l);
  perform pg_temp.equals('akun lama diminta menyetujui ulang', public.my_account() -> 'pending_documents', '["terms", "privacy"]'::jsonb);
  perform pg_temp.fails('akun lama wajib tanggal lahir', $q$select public.complete_onboarding(null, '{}', '0.2-draf', '0.2-draf')$q$, 'BIRTH_DATE_REQUIRED');
  perform pg_temp.fails('akun lama di bawah umur ditolak', format('select public.complete_onboarding(%L, %L, %L, %L)', today - 5000, '{}', '0.2-draf', '0.2-draf'), 'UNDERAGE');
  perform pg_temp.fails('persetujuan versi lama ditolak', $q$select public.complete_onboarding('1980-01-01', '{}', '0.1-draf', '0.2-draf')$q$, 'CONSENT_REQUIRED');
  perform public.complete_onboarding('1980-01-01', '{}', '0.2-draf', '0.2-draf');
  perform pg_temp.equals('akun lama selesai', public.my_account(), '{"age_group": "adult", "onboarded": true, "permissions": [], "pending_documents": []}'::jsonb);

  -- Role, permission, audit
  perform pg_temp.fails('pengguna biasa tidak bisa memberi role', format('select public.set_user_role(%L, %L, true)', b, 'admin'), 'FORBIDDEN');
  perform pg_temp.fails('tidak bisa menulis user_roles langsung', format('insert into public.user_roles (user_id, role_key) values (%L, %L)', l, 'super_admin'), 'permission denied');
  perform pg_temp.equals('pengguna biasa tidak melihat audit log', (select count(*) from public.audit_logs), 0::bigint);
  perform pg_temp.equals('pengguna biasa tidak melihat daftar permission', (select count(*) from public.permissions), 0::bigint);
  perform pg_temp.fails('fungsi internal tidak bisa dipanggil', $q$select private.log_audit('x', 'x', 'x')$q$, 'permission denied');

  perform pg_temp.act_as_owner();
  insert into public.user_roles (user_id, role_key) values (s, 'super_admin');
  perform pg_temp.act_as(s, 0);
  perform public.set_user_role(a, 'admin', true);
  perform public.set_user_role(b, 'content_editor', true);
  perform public.set_user_role(b, 'content_editor', false);
  perform pg_temp.fails('tidak bisa mengubah role sendiri', format('select public.set_user_role(%L, %L, false)', s, 'super_admin'), 'CANNOT_CHANGE_OWN_ROLE');
  select count(*) into n from public.audit_logs where actor_id = s and action in ('role.granted', 'role.revoked');
  perform pg_temp.equals('perubahan role tercatat di audit log', n, 3);
  perform pg_temp.equals('super admin tetap tidak bisa membaca profil orang lain', (select count(*) from public.profiles), 1::bigint);
  perform pg_temp.fails('audit log tidak bisa dihapus', 'delete from public.audit_logs', 'permission denied');
  perform pg_temp.fails('super admin terakhir tidak bisa menghapus akun', 'select public.delete_my_account()', 'LAST_SUPER_ADMIN');

  perform pg_temp.act_as(a);
  perform pg_temp.equals('admin mendapat izin yang tepat', public.my_account() -> 'permissions', '["content.publish", "content.write", "users.read"]'::jsonb);
  perform pg_temp.fails('admin tidak bisa memberi role', format('select public.set_user_role(%L, %L, true)', b, 'admin'), 'FORBIDDEN');

  -- Hapus akun
  perform pg_temp.fails('hapus akun tanpa password ditolak', 'select public.delete_my_account()', 'REAUTHENTICATION_REQUIRED');
  perform pg_temp.act_as(a, 3600);
  perform pg_temp.fails('hapus akun dengan login lama ditolak', 'select public.delete_my_account()', 'REAUTHENTICATION_REQUIRED');
  perform pg_temp.act_as(a, 30);
  perform public.delete_my_account();
  perform pg_temp.act_as_owner();
  select (select count(*) from auth.users where id = a) + (select count(*) from public.profiles where id = a)
       + (select count(*) from public.policy_consents where user_id = a) + (select count(*) from public.user_roles where user_id = a) into n;
  perform pg_temp.equals('semua data akun terhapus', n, 0);
  select count(*) into n from public.audit_logs where action = 'account.deleted' and entity_id = a::text;
  perform pg_temp.equals('penghapusan tercatat', n, 1);
  perform pg_temp.equals('akun lain tidak terpengaruh', (select count(*) from public.profiles), 3::bigint);

  -- Tanpa login
  perform pg_temp.act_as_anon();
  perform pg_temp.fails('anon tidak bisa membaca profil', 'select * from public.profiles', 'permission denied');
  perform pg_temp.fails('anon tidak bisa memanggil my_account', 'select public.my_account()', 'permission denied');
  perform pg_temp.fails('anon tidak bisa menghapus akun', 'select public.delete_my_account()', 'permission denied');
  perform pg_temp.fails('anon tidak bisa membaca audit log', 'select * from public.audit_logs', 'permission denied');
  perform pg_temp.equals('anon bisa membaca versi dokumen legal', (select count(*) from public.legal_documents where is_active), 2::bigint);

  -- Setiap tabel publik wajib memakai RLS
  perform pg_temp.act_as_owner();
  select count(*) into n from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'r' and not c.relrowsecurity;
  perform pg_temp.equals('semua tabel publik memakai RLS', n, 0);
end $$;

rollback;

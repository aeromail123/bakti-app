-- Fungsi bantu, dimuat di dalam transaksi setiap uji.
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
    'terms_version', '0.3-draf', 'privacy_version', '0.4-draf') || p_override)
$$;


-- Tahap C v2.0 (pratinjau): bookmark, bacaan terakhir, dan hafalan Al-Qur'an. Hanya menambah tabel.
-- Teks Al-Qur'an TIDAK disimpan di database; aplikasi memakai salinan Tanzil yang diperiksa checksum.
-- Kebijakan privasi belum menyebut data ini. Naikkan versinya sebelum fitur dirilis ke production.

create function private.ayah_count(p_surah int) returns int language sql immutable set search_path = '' as $$
  select (array[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6])[p_surah]
$$;
revoke all on function private.ayah_count(int) from public, anon;
grant execute on function private.ayah_count(int) to authenticated;

create table public.quran_bookmarks (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  surah      smallint not null check (surah between 1 and 114),
  ayah       smallint not null,
  created_at timestamptz not null default now(),
  primary key (user_id, surah, ayah),
  check (ayah between 1 and private.ayah_count(surah))
);
create table public.quran_last_read (
  user_id    uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  surah      smallint not null check (surah between 1 and 114),
  ayah       smallint not null,
  updated_at timestamptz not null default now(),
  check (ayah between 1 and private.ayah_count(surah))
);
create trigger quran_last_read_touch before update on public.quran_last_read for each row execute function private.touch_updated_at();

-- Satu baris per ayat yang sudah dihafal. stage menentukan jarak murajaah berikutnya.
create table public.quran_memorization (
  user_id          uuid not null default auth.uid() references auth.users (id) on delete cascade,
  surah            smallint not null check (surah between 1 and 114),
  ayah             smallint not null,
  memorized_on     date not null,
  stage            smallint not null default 0 check (stage between 0 and 4),
  next_review_on   date not null,
  primary key (user_id, surah, ayah),
  check (ayah between 1 and private.ayah_count(surah))
);
create index quran_memorization_due_idx on public.quran_memorization (user_id, next_review_on);

create table public.quran_goals (
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  surah       smallint not null check (surah between 1 and 114),
  target_date date not null,
  created_at  timestamptz not null default now(),
  primary key (user_id, surah)
);
create table public.quran_memorization_log (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  surah      smallint not null check (surah between 1 and 114),
  from_ayah  smallint not null,
  to_ayah    smallint not null,
  kind       text not null check (kind in ('new', 'good', 'again')),
  logged_on  date not null,
  created_at timestamptz not null default now(),
  check (from_ayah between 1 and to_ayah and to_ayah <= private.ayah_count(surah))
);
create index quran_memorization_log_user_idx on public.quran_memorization_log (user_id, created_at desc);

do $$
declare t text;
begin
  foreach t in array array['quran_bookmarks', 'quran_last_read', 'quran_memorization', 'quran_goals', 'quran_memorization_log'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, delete on public.%I to authenticated', t);
    execute format('create policy "Hanya pemilik" on public.%I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
  end loop;
end $$;
grant insert (surah, ayah) on public.quran_bookmarks to authenticated;
grant insert (surah, ayah), update (surah, ayah) on public.quran_last_read to authenticated;
grant insert (surah, ayah, memorized_on, next_review_on), update (stage, next_review_on) on public.quran_memorization to authenticated;
grant insert (surah, target_date), update (surah, target_date) on public.quran_goals to authenticated;
grant insert (surah, from_ayah, to_ayah, kind, logged_on) on public.quran_memorization_log to authenticated;

/*
 * Mencatat hafalan baru atau hasil murajaah untuk satu rentang ayat, sekaligus riwayatnya.
 * Jarak murajaah 1, 3, 7, 14, lalu 30 hari; "perlu diulang" kembali ke besok.
 * Memakai hak pengguna sendiri (security invoker), jadi RLS tetap berlaku.
 */
create function public.record_memorization(p_surah int, p_from int, p_to int, p_kind text, p_today date) returns int
language plpgsql security invoker set search_path = '' as $$
declare n int;
begin
  if p_today not between current_date - 1 and current_date + 1 then raise exception 'INVALID_DATE'; end if;
  if p_from < 1 or p_from > p_to or p_to > coalesce(private.ayah_count(p_surah), 0) then raise exception 'INVALID_RANGE'; end if;
  if p_kind = 'new' then
    insert into public.quran_memorization (surah, ayah, memorized_on, next_review_on)
    select p_surah, a, p_today, p_today + 1 from generate_series(p_from, p_to) a on conflict do nothing;
  elsif p_kind = 'good' then
    -- Hanya yang sudah jatuh tempo, agar menekan dua kali tidak melompati jadwal.
    update public.quran_memorization set stage = least(stage + 1, 4), next_review_on = p_today + (array[1, 3, 7, 14, 30])[least(stage + 1, 4) + 1]
    where user_id = (select auth.uid()) and surah = p_surah and ayah between p_from and p_to and next_review_on <= p_today;
  elsif p_kind = 'again' then
    update public.quran_memorization set stage = 0, next_review_on = p_today + 1
    where user_id = (select auth.uid()) and surah = p_surah and ayah between p_from and p_to;
  else raise exception 'INVALID_KIND'; end if;
  get diagnostics n = row_count;
  if n > 0 then
    insert into public.quran_memorization_log (surah, from_ayah, to_ayah, kind, logged_on) values (p_surah, p_from, p_to, p_kind, p_today);
  end if;
  return n;
end $$;
revoke all on function public.record_memorization(int, int, int, text, date) from public, anon;
grant execute on function public.record_memorization(int, int, int, text, date) to authenticated;

/* Jumlah ayat hafal per surah, dihitung di database karena barisnya bisa ribuan. */
create function public.memorization_summary() returns table (surah smallint, memorized bigint)
language sql stable security invoker set search_path = '' as $$
  select m.surah, count(*) from public.quran_memorization m where m.user_id = (select auth.uid()) group by m.surah order by m.surah
$$;
revoke all on function public.memorization_summary() from public, anon;
grant execute on function public.memorization_summary() to authenticated;

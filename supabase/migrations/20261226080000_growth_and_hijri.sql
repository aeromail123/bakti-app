-- Tahap F v2.0: kategori kebiasaan, planner, Journey of Kindness, kalender Hijriah, dan dinding apresiasi.
-- Hanya menambah tabel dan kolom; tidak menghapus data.

-- 1. Kategori kebiasaan ---------------------------------------------------------------
alter table public.habits add column category text not null default 'other'
  check (category in ('prayer', 'quran', 'dhikr', 'fasting', 'charity', 'parents', 'manners', 'learning', 'health', 'worship', 'other'));
update public.habits set category = 'worship' where kind = 'worship';
grant insert (category), update (category) on public.habits to authenticated;

-- 2. Planner harian -------------------------------------------------------------------
create table public.planner_items (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title      text not null check (char_length(btrim(title)) between 2 and 100),
  plan_date  date not null,
  -- Dikelompokkan menurut waktu shalat; 'anytime' bila tidak terikat waktu.
  slot       text not null default 'anytime' check (slot in ('fajr', 'dhuhr', 'asr', 'maghrib', 'isha', 'anytime')),
  done       boolean not null default false,
  created_at timestamptz not null default now()
);
create index planner_items_user_idx on public.planner_items (user_id, plan_date);

-- 3. Journey of Kindness: rangkaian langkah kebaikan, dikerjakan berurutan -------------
create table public.journeys (
  id          uuid primary key default gen_random_uuid(),
  title       text not null unique check (char_length(btrim(title)) between 3 and 100),
  description text not null check (char_length(btrim(description)) between 3 and 300),
  age_groups  text[] not null default '{teen,adult}' check (age_groups <@ array['teen', 'adult'] and cardinality(age_groups) > 0),
  status      text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_at  timestamptz not null default now()
);
create table public.journey_steps (
  id          uuid primary key default gen_random_uuid(),
  journey_id  uuid not null references public.journeys (id) on delete cascade,
  position    smallint not null check (position between 1 and 30),
  title       text not null check (char_length(btrim(title)) between 3 and 100),
  description text not null check (char_length(btrim(description)) between 3 and 500),
  unique (journey_id, position)
);
create table public.journey_completions (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  step_id    uuid not null references public.journey_steps (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, step_id)
);
create index journey_completions_step_idx on public.journey_completions (step_id);

-- Kebaikan sehari-hari, tanpa klaim keagamaan (sama seperti misi awal).
insert into public.journeys (title, description, status) values
  ('7 Langkah untuk Orang Tua', 'Mendekatkan diri kepada orang tua lewat perhatian kecil yang tulus.', 'published'),
  ('7 Langkah Menjaga Ucapan', 'Melatih kata-kata yang baik, langsung maupun lewat pesan.', 'published'),
  ('7 Langkah Peduli Sekitar', 'Memperhatikan orang dan lingkungan di dekatmu.', 'published');
insert into public.journey_steps (journey_id, position, title, description)
select j.id, s.position, s.title, s.description
from (values
  ('7 Langkah untuk Orang Tua', 1, 'Tanyakan kabarnya', 'Tanyakan bagaimana harinya, lalu dengarkan tanpa memegang HP. Bila berjauhan, telepon atau kirim pesan suara.'),
  ('7 Langkah untuk Orang Tua', 2, 'Bantu satu pekerjaan', 'Pilih satu pekerjaan rumah dan selesaikan tanpa diminta.'),
  ('7 Langkah untuk Orang Tua', 3, 'Ucapkan terima kasih', 'Sebutkan satu hal khusus yang pernah mereka lakukan untukmu.'),
  ('7 Langkah untuk Orang Tua', 4, 'Dengarkan satu cerita', 'Minta mereka bercerita tentang masa kecil atau masa mudanya.'),
  ('7 Langkah untuk Orang Tua', 5, 'Luangkan waktu bersama', 'Makan, berjalan, atau duduk bersama selama beberapa menit.'),
  ('7 Langkah untuk Orang Tua', 6, 'Perbaiki satu hal', 'Bila ada ucapan atau sikap yang kurang baik, minta maaf dengan tenang. Bila keadaannya tidak aman, ceritakan dulu kepada orang dewasa yang kamu percaya.'),
  ('7 Langkah untuk Orang Tua', 7, 'Pilih satu untuk dilanjutkan', 'Dari enam langkah tadi, pilih satu yang ingin kamu jadikan kebiasaan.'),
  ('7 Langkah Menjaga Ucapan', 1, 'Beri jeda', 'Sebelum menjawab saat kesal, tarik napas dan beri jeda sebentar.'),
  ('7 Langkah Menjaga Ucapan', 2, 'Ucapkan hal baik', 'Sampaikan satu pujian yang jujur kepada seseorang.'),
  ('7 Langkah Menjaga Ucapan', 3, 'Periksa sebelum membagikan', 'Jangan teruskan kabar yang belum kamu pastikan kebenarannya.'),
  ('7 Langkah Menjaga Ucapan', 4, 'Tidak ikut menggunjing', 'Saat obrolan mulai membicarakan keburukan orang, alihkan dengan sopan.'),
  ('7 Langkah Menjaga Ucapan', 5, 'Baca ulang pesanmu', 'Sebelum mengirim, bayangkan perasaan orang yang membacanya.'),
  ('7 Langkah Menjaga Ucapan', 6, 'Tepati satu janji', 'Pilih satu janji kecil yang tertunda, lalu tepati hari ini.'),
  ('7 Langkah Menjaga Ucapan', 7, 'Lihat kembali', 'Ingat satu percakapan pekan ini yang berjalan lebih baik. Tulis di jurnal bila kamu mau.'),
  ('7 Langkah Peduli Sekitar', 1, 'Sapa tetangga', 'Sapa atau senyum kepada satu orang di sekitar rumahmu.'),
  ('7 Langkah Peduli Sekitar', 2, 'Rapikan tempat bersama', 'Bersihkan satu tempat yang dipakai banyak orang.'),
  ('7 Langkah Peduli Sekitar', 3, 'Berbagi sesuatu', 'Bagikan makanan, buku, atau barang layak pakai yang kamu punya.'),
  ('7 Langkah Peduli Sekitar', 4, 'Hemat air dan listrik', 'Periksa keran dan lampu yang tidak dipakai sebelum tidur.'),
  ('7 Langkah Peduli Sekitar', 5, 'Tanyakan teman yang diam', 'Hubungi seseorang yang akhir-akhir ini jarang terlihat.'),
  ('7 Langkah Peduli Sekitar', 6, 'Tawarkan bantuan', 'Bantu satu orang dengan hal kecil yang kamu mampu.'),
  ('7 Langkah Peduli Sekitar', 7, 'Ajak satu orang', 'Ajak keluarga atau teman melakukan salah satu langkah tadi bersamamu.')
) as s (journey, position, title, description) join public.journeys j on j.title = s.journey;

-- 4. Kalender Hijriah: awal bulan menurut Kemenag RI ------------------------------------
create table public.hijri_months (
  hijri_year  smallint not null check (hijri_year between 1400 and 1600),
  hijri_month smallint not null check (hijri_month between 1 and 12),
  starts_on   date not null unique,
  updated_at  timestamptz not null default now(),
  primary key (hijri_year, hijri_month)
);
insert into public.hijri_months (hijri_year, hijri_month, starts_on) values
  (1447, 7, '2025-12-21'), (1447, 8, '2026-01-20'), (1447, 9, '2026-02-19'), (1447, 10, '2026-03-21'), (1447, 11, '2026-04-19'), (1447, 12, '2026-05-18'),
  (1448, 1, '2026-06-16'), (1448, 2, '2026-07-16'), (1448, 3, '2026-08-14'), (1448, 4, '2026-09-13'), (1448, 5, '2026-10-12'), (1448, 6, '2026-11-11'),
  (1448, 7, '2026-12-10'), (1448, 8, '2027-01-09'), (1448, 9, '2027-02-08'), (1448, 10, '2027-03-10'), (1448, 11, '2027-04-08'), (1448, 12, '2027-05-08'),
  (1449, 1, '2027-06-06'), (1449, 2, '2027-07-06'), (1449, 3, '2027-08-04'), (1449, 4, '2027-09-02'), (1449, 5, '2027-10-02'), (1449, 6, '2027-10-31'),
  (1449, 7, '2027-11-30'), (1449, 8, '2027-12-29');

-- Bulan Hijriah selalu 29 atau 30 hari, dan tidak boleh ada bulan yang terlewat.
create function private.check_hijri_month() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  n int := new.hijri_year * 12 + new.hijri_month;
  before_start date := (select starts_on from public.hijri_months where hijri_year * 12 + hijri_month = n - 1);
  after_start  date := (select starts_on from public.hijri_months where hijri_year * 12 + hijri_month = n + 1);
begin
  if before_start is null and tg_op = 'INSERT' then raise exception 'HIJRI_GAP'; end if;
  if new.starts_on - before_start not between 29 and 30 or after_start - new.starts_on not between 29 and 30 then raise exception 'HIJRI_LENGTH'; end if;
  new.updated_at := now();
  return new;
end $$;
create trigger hijri_months_check before insert or update on public.hijri_months for each row execute function private.check_hijri_month();

create function private.audit_hijri() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform private.log_audit('hijri.changed', 'hijri_month', new.hijri_year || '-' || new.hijri_month, jsonb_build_object('starts_on', new.starts_on));
  return null;
end $$;
create trigger hijri_months_audit after insert or update on public.hijri_months for each row execute function private.audit_hijri();
revoke all on function private.check_hijri_month(), private.audit_hijri() from public, anon, authenticated;

-- 5. Dinding apresiasi: hanya pesan yang sengaja dibagikan pengirimnya --------------------
alter table public.appreciations add column on_wall boolean not null default false;
drop policy "Pengirim dan penerima membaca apresiasi" on public.appreciations;
create policy "Pengirim, penerima, atau dinding keluarga" on public.appreciations for select to authenticated
  using (family_id = (select private.my_family_id()) and (on_wall or from_user = (select auth.uid()) or to_user = (select auth.uid())
    or to_child = (select private.my_child_id()) or private.is_managed_child(to_child)));
-- Pengirim bebas mengatur; penerima hanya bisa menurunkan dari dinding.
create policy "Mengatur tampilan di dinding" on public.appreciations for update to authenticated
  using (family_id = (select private.my_family_id()) and (from_user = (select auth.uid()) or to_user = (select auth.uid()) or to_child = (select private.my_child_id())))
  with check (family_id = (select private.my_family_id()) and (from_user = (select auth.uid()) or not on_wall));
grant insert (on_wall), update (on_wall) on public.appreciations to authenticated;

-- 6. Hak akses ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['planner_items', 'journeys', 'journey_steps', 'journey_completions', 'hijri_months'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
  end loop;
end $$;
create policy "Hanya pemilik" on public.planner_items for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
grant insert (title, plan_date, slot), update (title, plan_date, slot, done), delete on public.planner_items to authenticated;

create policy "Rangkaian terbit sesuai usia" on public.journeys for select to authenticated
  using (status = 'published' and (select private.my_age_group()) = any (age_groups));
create policy "Langkah mengikuti rangkaiannya" on public.journey_steps for select to authenticated
  using (exists (select 1 from public.journeys j where j.id = journey_id));
create policy "Pemilik membaca" on public.journey_completions for select to authenticated using (user_id = (select auth.uid()));
create policy "Pemilik membatalkan" on public.journey_completions for delete to authenticated using (user_id = (select auth.uid()));
create policy "Pemilik mencatat langkah yang bisa dibaca" on public.journey_completions for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.journey_steps s where s.id = step_id));
grant insert (step_id), delete on public.journey_completions to authenticated;

create policy "Kalender dapat dibaca" on public.hijri_months for select to authenticated using (true);
create policy "Pengelola menambah bulan" on public.hijri_months for insert to authenticated with check ((select private.has_permission('settings.manage')));
create policy "Pengelola menggeser awal bulan" on public.hijri_months for update to authenticated
  using ((select private.has_permission('settings.manage'))) with check ((select private.has_permission('settings.manage')));
grant insert (hijri_year, hijri_month, starts_on), update (starts_on) on public.hijri_months to authenticated;

-- 7. Kebijakan privasi kini menyebut planner dan dinding keluarga -------------------------
update public.legal_documents set is_active = false where document_type = 'privacy' and is_active;
insert into public.legal_documents (document_type, version, is_active) values ('privacy', '0.6-draf', true);

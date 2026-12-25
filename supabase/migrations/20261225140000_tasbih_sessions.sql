-- Tahap B v2.0: riwayat tasbih. Hanya menambah tabel; tidak mengubah data yang ada.

create table public.tasbih_sessions (
  -- Diisi aplikasi agar pengiriman ulang setelah koneksi putus tidak mencatat dua kali.
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  dhikr        text not null check (char_length(btrim(dhikr)) between 2 and 60),
  count        integer not null check (count between 1 and 100000),
  target       integer check (target between 1 and 10000),
  performed_on date not null,
  created_at   timestamptz not null default now()
);
create index tasbih_sessions_user_idx on public.tasbih_sessions (user_id, created_at desc);

alter table public.tasbih_sessions enable row level security;
revoke all on public.tasbih_sessions from anon, authenticated;
grant select, insert (id, dhikr, count, target, performed_on), delete on public.tasbih_sessions to authenticated;
create policy "Hanya pemilik" on public.tasbih_sessions for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Kebijakan privasi kini menyebut riwayat tasbih dan pemakaian lokasi di perangkat.
update public.legal_documents set is_active = false where document_type = 'privacy' and is_active;
insert into public.legal_documents (document_type, version, is_active) values ('privacy', '0.5-draf', true);

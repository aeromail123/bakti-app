-- Tahap E v2.0: pemeriksaan doa/dzikir/hikmah, favorit, dan jalur belajar. Hanya menambah tabel.
-- Teks doa berada di aplikasi (features/devotions/library.json). id tiap teks adalah sidik jari isinya,
-- jadi mengubah satu huruf saja membuat persetujuan lama tidak berlaku.
-- Kebijakan privasi belum menyebut doa favorit. Naikkan versinya sebelum fitur dirilis ke production.

create table public.devotion_reviews (
  item_id     text primary key check (item_id ~ '^[0-9a-f]{12}$'),
  decision    text not null check (decision in ('approved', 'rejected')),
  note        text not null default '' check (char_length(note) <= 2000),
  reviewer_id uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz not null default now()
);
create index devotion_reviews_reviewer_idx on public.devotion_reviews (reviewer_id);
create table public.devotion_favorites (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  item_id    text not null check (item_id ~ '^[0-9a-f]{12}$'),
  created_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

create function private.review_devotion(p_item_id text, p_decision text, p_note text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_note text := btrim(coalesce(p_note, ''));
begin
  if not private.has_permission('content.review') then raise exception 'FORBIDDEN'; end if;
  if p_decision = 'rejected' and v_note = '' then raise exception 'NOTE_REQUIRED'; end if;
  insert into public.devotion_reviews (item_id, decision, note, reviewer_id)
  values (p_item_id, p_decision, case p_decision when 'rejected' then v_note else '' end, (select auth.uid()))
  on conflict (item_id) do update set decision = excluded.decision, note = excluded.note, reviewer_id = excluded.reviewer_id, reviewed_at = now();
  perform private.log_audit('devotion.' || p_decision, 'devotion', p_item_id);
end $$;

-- Jalur belajar: urutan materi yang sudah terbit.
create table public.learning_paths (
  id          uuid primary key default gen_random_uuid(),
  title       text not null check (char_length(btrim(title)) between 3 and 100),
  description text not null check (char_length(btrim(description)) between 3 and 300),
  age_groups  text[] not null default '{teen,adult}' check (age_groups <@ array['teen', 'adult'] and cardinality(age_groups) > 0),
  published   boolean not null default false,
  created_at  timestamptz not null default now()
);
create table public.learning_path_items (
  path_id    uuid not null references public.learning_paths (id) on delete cascade,
  content_id uuid not null references public.learning_contents (id) on delete cascade,
  position   smallint not null check (position between 1 and 50),
  primary key (path_id, content_id)
);
create index learning_path_items_content_idx on public.learning_path_items (content_id);

/* Menyimpan jalur beserta urutannya sekaligus. Jalur yang terbit harus ditarik dulu sebelum diubah. */
create function private.save_learning_path(p_id uuid, p_title text, p_description text, p_age_groups text[], p_content_ids uuid[]) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid := p_id;
begin
  if not private.has_permission('content.write') then raise exception 'FORBIDDEN'; end if;
  if v_id is null then
    insert into public.learning_paths (title, description, age_groups) values (btrim(p_title), btrim(p_description), p_age_groups) returning id into v_id;
  else
    update public.learning_paths set title = btrim(p_title), description = btrim(p_description), age_groups = p_age_groups where id = v_id and not published;
    if not found then raise exception 'INVALID_STATUS'; end if;
    delete from public.learning_path_items where path_id = v_id;
  end if;
  insert into public.learning_path_items (path_id, content_id, position) select v_id, c.id, c.n from unnest(p_content_ids) with ordinality c (id, n);
  perform private.log_audit('path.saved', 'learning_path', v_id::text);
  return v_id;
end $$;

create function private.publish_learning_path(p_id uuid, p_published boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.has_permission('content.publish') then raise exception 'FORBIDDEN'; end if;
  if p_published and ((select count(*) from public.learning_path_items where path_id = p_id) < 2 or exists (
      select 1 from public.learning_path_items i join public.learning_contents c on c.id = i.content_id where i.path_id = p_id and c.status <> 'published')) then
    raise exception 'PATH_INCOMPLETE';
  end if;
  update public.learning_paths set published = p_published where id = p_id;
  if not found then raise exception 'NOT_FOUND'; end if;
  perform private.log_audit(case when p_published then 'path.published' else 'path.unpublished' end, 'learning_path', p_id::text);
end $$;

do $$
declare t text;
begin
  foreach t in array array['devotion_reviews', 'devotion_favorites', 'learning_paths', 'learning_path_items'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;
-- Peninjau tidak ditampilkan kepada siapa pun lewat aplikasi; namanya ada di audit log.
grant select (item_id, decision, note, reviewed_at) on public.devotion_reviews to authenticated;
create policy "Yang disetujui, atau tim konten" on public.devotion_reviews for select to authenticated
  using (decision = 'approved' or (select private.is_content_staff()));
grant select, insert (item_id), delete on public.devotion_favorites to authenticated;
create policy "Hanya pemilik" on public.devotion_favorites for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
grant select on public.learning_paths, public.learning_path_items to authenticated;
create policy "Jalur terbit sesuai usia, atau tim konten" on public.learning_paths for select to authenticated
  using ((published and (select private.my_age_group()) = any (age_groups)) or (select private.is_content_staff()));
create policy "Mengikuti jalurnya" on public.learning_path_items for select to authenticated
  using (exists (select 1 from public.learning_paths p where p.id = path_id));

create function public.review_devotion(p_item_id text, p_decision text, p_note text) returns void
language sql security invoker set search_path = '' as $$ select private.review_devotion(p_item_id, p_decision, p_note) $$;
create function public.save_learning_path(p_id uuid, p_title text, p_description text, p_age_groups text[], p_content_ids uuid[]) returns uuid
language sql security invoker set search_path = '' as $$ select private.save_learning_path(p_id, p_title, p_description, p_age_groups, p_content_ids) $$;
create function public.publish_learning_path(p_id uuid, p_published boolean) returns void
language sql security invoker set search_path = '' as $$ select private.publish_learning_path(p_id, p_published) $$;
revoke all on function private.review_devotion(text, text, text), private.save_learning_path(uuid, text, text, text[], uuid[]), private.publish_learning_path(uuid, boolean),
  public.review_devotion(text, text, text), public.save_learning_path(uuid, text, text, text[], uuid[]), public.publish_learning_path(uuid, boolean) from public, anon, authenticated;
grant execute on function private.review_devotion(text, text, text), private.save_learning_path(uuid, text, text, text[], uuid[]), private.publish_learning_path(uuid, boolean),
  public.review_devotion(text, text, text), public.save_learning_path(uuid, text, text, text[], uuid[]), public.publish_learning_path(uuid, boolean) to authenticated;

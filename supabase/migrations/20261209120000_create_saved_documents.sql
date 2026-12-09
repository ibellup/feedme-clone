-- Snapshots of conversion results a signed-in user chose to keep. One row per user and URL:
-- saving the same URL again replaces the row and moves saved_at forward.
create table public.saved_documents (
  id uuid not null primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  url text not null,
  title text not null default '',
  author text not null default '',
  site text not null default '',
  published text not null default '',
  word_count integer not null default 0,
  markdown text not null,
  saved_at timestamptz not null default now(),
  unique (user_id, url)
);

-- The list reads one user's rows newest first.
create index saved_documents_user_id_saved_at_idx
  on public.saved_documents (user_id, saved_at desc);

-- Tables are not exposed to the Data API automatically; grant only what the app needs.
revoke all on table public.saved_documents from anon, authenticated;
grant select, insert, delete on table public.saved_documents to authenticated;
-- An upsert's ON CONFLICT update sets every column it sent, url included; user_id and id stay fixed.
grant update (url, title, author, site, published, word_count, markdown, saved_at)
  on table public.saved_documents to authenticated;
grant all on table public.saved_documents to service_role;

alter table public.saved_documents enable row level security;

-- Owner-only access, the same principle as public.profiles.
create policy "Users can view their own saved documents"
  on public.saved_documents for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can save their own documents"
  on public.saved_documents for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can replace their own saved documents"
  on public.saved_documents for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own saved documents"
  on public.saved_documents for delete
  to authenticated
  using ((select auth.uid()) = user_id);

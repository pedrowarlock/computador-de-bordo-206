create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 50),
  message text not null check (char_length(btrim(message)) between 1 and 1000),
  created_at timestamptz not null default now()
);

alter table public.comments enable row level security;

revoke all on table public.comments from anon, authenticated;
grant select on table public.comments to anon;
grant insert (name, message) on table public.comments to anon;

drop policy if exists "Anyone can read comments" on public.comments;
create policy "Anyone can read comments"
  on public.comments
  for select
  to anon
  using (true);

drop policy if exists "Anyone can submit comments" on public.comments;
create policy "Anyone can submit comments"
  on public.comments
  for insert
  to anon
  with check (true);

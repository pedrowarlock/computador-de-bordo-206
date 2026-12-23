create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 50),
  message text not null check (char_length(btrim(message)) between 1 and 1000),
  avatar_path text,
  created_at timestamptz not null default now()
);

alter table public.comments
  add column if not exists avatar_path text;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.comments'::regclass
      and conname = 'comments_avatar_path_format'
  ) then
    alter table public.comments
      add constraint comments_avatar_path_format
      check (
        avatar_path is null
        or avatar_path ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$'
      );
  end if;
end;
$$;

alter table public.comments enable row level security;

revoke all on table public.comments from anon, authenticated;
grant select on table public.comments to anon;
grant insert (name, message, avatar_path) on table public.comments to anon;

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

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'comment-avatars',
  'comment-avatars',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can upload comment avatars" on storage.objects;
create policy "Anyone can upload comment avatars"
  on storage.objects
  for insert
  to anon
  with check (
    bucket_id = 'comment-avatars'
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$'
  );

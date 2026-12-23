create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 50),
  message text not null check (char_length(btrim(message)) between 1 and 1000),
  avatar_path text,
  parent_id uuid references public.comments(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.comments
  add column if not exists avatar_path text;

alter table public.comments
  add column if not exists parent_id uuid references public.comments(id) on delete cascade;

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

create index if not exists comments_parent_created_at_idx
  on public.comments (parent_id, created_at desc);

create table if not exists public.comment_likes (
  comment_id uuid not null references public.comments(id) on delete cascade,
  client_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (comment_id, client_id)
);

alter table public.comment_likes enable row level security;
revoke all on table public.comment_likes from anon, authenticated;

create or replace function public.enforce_single_level_comment_replies()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  parent_parent_id uuid;
begin
  if new.parent_id is null then
    return new;
  end if;

  if new.id = new.parent_id then
    raise exception 'A comment cannot reply to itself.';
  end if;

  select c.parent_id
    into parent_parent_id
    from public.comments as c
    where c.id = new.parent_id;

  if not found then
    raise exception 'A reply must refer to an existing comment.';
  end if;

  if parent_parent_id is not null then
    raise exception 'Replies can only be added to top-level comments.';
  end if;

  return new;
end;
$$;

drop trigger if exists comments_single_level_replies on public.comments;
create trigger comments_single_level_replies
  before insert or update of parent_id on public.comments
  for each row
  execute function public.enforce_single_level_comment_replies();

create or replace function public.set_comment_like(
  p_comment_id uuid,
  p_client_id uuid,
  p_liked boolean
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  total_likes integer;
  client_liked boolean;
begin
  if p_comment_id is null or p_client_id is null or p_liked is null then
    raise exception 'Comment, browser and like state are required.';
  end if;

  if not exists (
    select 1
    from public.comments
    where id = p_comment_id
  ) then
    raise exception 'The comment does not exist.';
  end if;

  if p_liked then
    insert into public.comment_likes (comment_id, client_id)
    values (p_comment_id, p_client_id)
    on conflict (comment_id, client_id) do nothing;
  else
    delete from public.comment_likes
    where comment_id = p_comment_id
      and client_id = p_client_id;
  end if;

  select count(*)::integer
    into total_likes
    from public.comment_likes
    where comment_id = p_comment_id;

  select exists (
    select 1
    from public.comment_likes
    where comment_id = p_comment_id
      and client_id = p_client_id
  )
    into client_liked;

  return jsonb_build_object(
    'like_count', total_likes,
    'liked', client_liked
  );
end;
$$;

revoke all on function public.set_comment_like(uuid, uuid, boolean) from public;
grant execute on function public.set_comment_like(uuid, uuid, boolean) to anon;

create or replace view public.comments_with_like_counts as
select
  c.id,
  c.name,
  c.message,
  c.avatar_path,
  c.parent_id,
  c.created_at,
  count(l.client_id)::integer as like_count
from public.comments as c
left join public.comment_likes as l on l.comment_id = c.id
group by c.id;

create or replace view public.top_comment_replies as
select
  ranked.id,
  ranked.name,
  ranked.message,
  ranked.avatar_path,
  ranked.parent_id,
  ranked.created_at,
  ranked.like_count,
  ranked.reply_rank
from (
  select
    c.id,
    c.name,
    c.message,
    c.avatar_path,
    c.parent_id,
    c.created_at,
    c.like_count,
    row_number() over (
      partition by c.parent_id
      order by c.like_count desc, c.created_at desc
    ) as reply_rank
  from public.comments_with_like_counts as c
  where c.parent_id is not null
) as ranked
where ranked.reply_rank <= 3;

create or replace view public.comment_reply_counts as
select parent_id, count(*)::integer as reply_count
from public.comments
where parent_id is not null
group by parent_id;

grant select on public.comments_with_like_counts to anon;
grant select on public.top_comment_replies to anon;
grant select on public.comment_reply_counts to anon;

alter table public.comments enable row level security;

revoke all on table public.comments from anon, authenticated;
grant select on table public.comments to anon;
grant insert (name, message, avatar_path, parent_id) on table public.comments to anon;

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

notify pgrst, 'reload schema';

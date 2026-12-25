alter table public.comments
  add column if not exists author_user_id uuid references auth.users(id) on delete set null,
  add column if not exists pinned_at timestamptz;

create index if not exists comments_pinned_created_at_idx
  on public.comments (pinned_at desc nulls last, created_at desc)
  where parent_id is null;

create or replace function public.is_comment_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
      from auth.identities as identity
      where identity.user_id = (select auth.uid())
        and identity.provider = 'github'
        and identity.provider_id = '2616950'
  );
$$;

revoke all on function public.is_comment_admin() from public, anon, authenticated;
grant execute on function public.is_comment_admin() to authenticated;
grant execute on function public.set_comment_like(uuid, uuid, boolean)
  to authenticated;

create or replace function public.set_github_comment_author()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  github_username text;
begin
  if auth.uid() is null then
    if new.author_user_id is not null then
      raise exception 'Anonymous comments cannot specify an author account.';
    end if;
    new.avatar_path := null;
    return new;
  end if;

  if new.author_user_id is distinct from auth.uid() then
    raise exception 'The comment author must match the signed-in account.';
  end if;

  select coalesce(
      identity.identity_data ->> 'user_name',
      identity.identity_data ->> 'preferred_username',
      identity.identity_data ->> 'login'
    )
    into github_username
    from auth.identities as identity
    where identity.user_id = (select auth.uid())
      and identity.provider = 'github';

  if github_username is null or char_length(btrim(github_username)) not between 1 and 50 then
    raise exception 'A valid GitHub username is required to publish as a signed-in user.';
  end if;

  new.name := btrim(github_username);
  new.avatar_path := null;
  return new;
end;
$$;

revoke all on function public.set_github_comment_author() from public, anon, authenticated;

drop trigger if exists comments_set_github_author on public.comments;
create trigger comments_set_github_author
  before insert on public.comments
  for each row
  execute function public.set_github_comment_author();

create or replace view public.comments_with_like_counts as
select
  c.id,
  c.name,
  c.message,
  case
    when c.author_user_id is not null
      then 'https://github.com/' || c.name || '.png'
    else null
  end as avatar_path,
  c.parent_id,
  c.created_at,
  count(l.client_id)::integer as like_count,
  c.pinned_at
from public.comments as c
left join public.comment_likes as l on l.comment_id = c.id
group by c.id;

grant select on public.comments_with_like_counts to authenticated;
grant select on public.top_comment_replies to authenticated;
grant select on public.comment_reply_counts to authenticated;

revoke all on table public.comments from authenticated;
revoke insert (avatar_path) on table public.comments from anon;
grant select on table public.comments to authenticated;
grant insert (name, message, parent_id, author_user_id)
  on table public.comments to authenticated;
grant update (pinned_at) on table public.comments to authenticated;
grant delete on table public.comments to authenticated;

drop policy if exists "GitHub users can submit comments" on public.comments;
create policy "GitHub users can submit comments"
  on public.comments
  for insert
  to authenticated
  with check (author_user_id = (select auth.uid()));

drop policy if exists "Signed-in users can read comments" on public.comments;
create policy "Signed-in users can read comments"
  on public.comments
  for select
  to authenticated
  using (true);

drop policy if exists "Only Pedro can pin top-level comments" on public.comments;
create policy "Only Pedro can pin top-level comments"
  on public.comments
  for update
  to authenticated
  using (
    (select public.is_comment_admin())
    and parent_id is null
  )
  with check (
    (select public.is_comment_admin())
    and parent_id is null
  );

drop policy if exists "Only Pedro can delete comments" on public.comments;
create policy "Only Pedro can delete comments"
  on public.comments
  for delete
  to authenticated
  using ((select public.is_comment_admin()));

drop policy if exists "Signed-in users can upload comment avatars" on storage.objects;
drop policy if exists "Anyone can upload comment avatars" on storage.objects;

notify pgrst, 'reload schema';

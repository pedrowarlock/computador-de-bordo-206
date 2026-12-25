create extension if not exists pg_net with schema extensions;

create or replace function public.notify_new_comment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  project_url text;
  webhook_secret text;
begin
  select decrypted_secret
    into project_url
    from vault.decrypted_secrets
    where name = 'comment_notification_project_url'
    limit 1;

  select decrypted_secret
    into webhook_secret
    from vault.decrypted_secrets
    where name = 'comment_notification_webhook_secret'
    limit 1;

  if project_url is null or webhook_secret is null then
    raise warning 'Comment notification secrets are missing from Supabase Vault.';
    return new;
  end if;

  perform net.http_post(
    url := rtrim(project_url, '/') || '/functions/v1/notify-comment',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-comment-notification-secret', webhook_secret
    ),
    body := jsonb_build_object(
      'type', tg_op,
      'schema', tg_table_schema,
      'table', tg_table_name,
      'record', to_jsonb(new),
      'old_record', null
    ),
    timeout_milliseconds := 2000
  );

  return new;
end;
$$;

revoke all on function public.notify_new_comment() from public, anon, authenticated;

drop trigger if exists comments_notify_new_comment on public.comments;
create trigger comments_notify_new_comment
  after insert on public.comments
  for each row
  execute function public.notify_new_comment();

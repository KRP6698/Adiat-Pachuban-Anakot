
-- Notifications schema and triggers (run in Supabase SQL editor)
create table if not exists public.notifications (
  id bigserial primary key,
  type text not null check (type in ('post_created','comment_added','post_liked')),
  actor_id uuid references auth.users (id) on delete set null,
  recipient_id uuid not null references auth.users (id) on delete cascade,
  post_id bigint references public.posts (id) on delete cascade,
  comment_id bigint references public.comments (id) on delete cascade,
  created_at timestamptz default now()
);

alter table public.notifications enable row level security;
create policy "recipient can select own notifications" on public.notifications
for select to authenticated using (auth.uid() = recipient_id);
create policy "insert by backend" on public.notifications
for insert to authenticated with check (true);

create or replace function public.notify_post_created() returns trigger language plpgsql as $$
begin
  insert into public.notifications (type, actor_id, recipient_id, post_id)
  select 'post_created', NEW.author_id, f.follower_id, NEW.id
  from public.follows f
  where f.following_id = NEW.author_id and f.follower_id <> NEW.author_id;
  return NEW;
end;$$;

create trigger trg_notify_post_created
after insert on public.posts
for each row execute function public.notify_post_created();

create or replace function public.notify_comment_added() returns trigger language plpgsql as $$
declare post_author uuid;
begin
  select author_id into post_author from public.posts where id = NEW.post_id;
  if post_author is not null and post_author <> NEW.user_id then
    insert into public.notifications (type, actor_id, recipient_id, post_id, comment_id)
    values ('comment_added', NEW.user_id, post_author, NEW.post_id, NEW.id);
  end if;
  return NEW;
end;$$;

create trigger trg_notify_comment_added
after insert on public.comments
for each row execute function public.notify_comment_added();

create or replace function public.notify_post_liked() returns trigger language plpgsql as $$
declare post_author uuid;
begin
  select author_id into post_author from public.posts where id = NEW.post_id;
  if post_author is not null and post_author <> NEW.user_id then
    insert into public.notifications (type, actor_id, recipient_id, post_id)
    values ('post_liked', NEW.user_id, post_author, NEW.post_id);
  end if;
  return NEW;
end;$$;

create trigger trg_notify_post_liked
after insert on public.likes
for each row execute function public.notify_post_liked();

alter publication supabase_realtime add table public.notifications;

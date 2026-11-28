-- 90-Day Goal OS: initial schema
-- One JSON document per user (mirrors the app's localStorage object) + usage events + admin allow-list.

create table if not exists public.planner_state (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  version    int   not null default 2,
  updated_at timestamptz not null default now()
);

create table if not exists public.planner_events (
  id        bigint generated always as identity primary key,
  user_id   uuid not null references auth.users(id) on delete cascade,
  type      text not null,
  detail    text,
  online    boolean not null default true,
  at        timestamptz not null default now()
);
create index if not exists planner_events_user_at_idx on public.planner_events (user_id, at desc);
create index if not exists planner_events_at_idx on public.planner_events (at desc);

-- Admins are added manually (SQL editor / service role); users cannot grant themselves access.
create table if not exists public.app_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.planner_state  enable row level security;
alter table public.planner_events enable row level security;
alter table public.app_admins     enable row level security;

-- planner_state: owner-only
create policy "state_select_own" on public.planner_state for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "state_insert_own" on public.planner_state for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "state_update_own" on public.planner_state for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "state_delete_own" on public.planner_state for delete to authenticated
  using ((select auth.uid()) = user_id);

-- planner_events: owner can insert/read own rows; no update/delete
create policy "events_insert_own" on public.planner_events for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "events_select_own" on public.planner_events for select to authenticated
  using ((select auth.uid()) = user_id);

-- app_admins: a user may only see whether they themselves are an admin
create policy "admins_select_self" on public.app_admins for select to authenticated
  using ((select auth.uid()) = user_id);

-- Keep updated_at honest
create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

create trigger planner_state_set_updated_at before update on public.planner_state
  for each row execute function public.set_updated_at();

-- Admin usage summary (aggregates only, no personal planner content). Admins only.
create or replace function public.admin_usage_summary()
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare result jsonb;
begin
  if not exists (select 1 from public.app_admins a where a.user_id = (select auth.uid())) then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  select jsonb_build_object(
    'total_users',      (select count(*) from public.planner_state),
    'active_24h',       (select count(distinct user_id) from public.planner_events where at > now() - interval '24 hours'),
    'active_7d',        (select count(distinct user_id) from public.planner_events where at > now() - interval '7 days'),
    'sessions_7d',      (select count(*) from public.planner_events where type = 'session' and at > now() - interval '7 days'),
    'offline_events_7d',(select count(*) from public.planner_events where online = false and at > now() - interval '7 days'),
    'last_event_at',    (select max(at) from public.planner_events)
  ) into result;
  return result;
end $$;

revoke all on function public.admin_usage_summary() from public, anon;
grant execute on function public.admin_usage_summary() to authenticated;

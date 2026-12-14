-- FormFit security: one row is added every time a signed-in user compresses.
-- The Edge Function counts rows from the last 24 hours to enforce a daily limit.

create table if not exists public.usage_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists usage_events_user_time_idx
  on public.usage_events (user_id, created_at desc);

-- Turn on Row Level Security so users cannot read other people's rows.
alter table public.usage_events enable row level security;

-- A user may read their own usage. Only the Edge Function (service role)
-- is allowed to insert rows.
drop policy if exists "Users can read own usage" on public.usage_events;
create policy "Users can read own usage"
  on public.usage_events
  for select
  to authenticated
  using (auth.uid() = user_id);

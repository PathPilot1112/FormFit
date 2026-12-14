-- FormFit database schema for Supabase.
--
-- Safe to run more than once. It creates the four tables (users, plans,
-- login, usage), adds any missing columns to tables that already exist,
-- turns on Row Level Security and adds the rules for normal users and
-- admins.
--
-- Run this in the Supabase dashboard: SQL Editor -> New query -> Run.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- plans
-- ---------------------------------------------------------------------------
create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text,
  price_cents integer not null default 0,
  currency text not null default 'INR',
  billing_interval text not null default 'month',
  monthly_check_limit integer,
  features jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.plans add column if not exists code text;
alter table public.plans add column if not exists name text;
alter table public.plans add column if not exists description text;
alter table public.plans add column if not exists price_cents integer default 0;
alter table public.plans add column if not exists currency text default 'INR';
alter table public.plans add column if not exists billing_interval text default 'month';
alter table public.plans add column if not exists monthly_check_limit integer;
alter table public.plans add column if not exists features jsonb default '[]'::jsonb;
alter table public.plans add column if not exists is_active boolean default true;
alter table public.plans add column if not exists created_at timestamptz default now();
create unique index if not exists plans_code_key on public.plans (code);

-- Prices are in Indian Rupees and include 18% GST.
-- Free: 3 checks in total, one time only. Pro monthly: Rs 99. Pro yearly: Rs 799
-- (about Rs 67 a month, one third less than 12 monthly payments).
insert into public.plans (code, name, description, price_cents, currency, billing_interval, monthly_check_limit, features)
values
  ('free', 'Free', 'Try 4 exam formats with 3 checks. One time only.', 0, 'INR', 'month', 3,
   '["3 free checks, one time only","All exam presets","No photo uploads","Browser extension"]'::jsonb),
  ('pro', 'Pro Monthly', 'Unlimited checks, billed each month.', 9900, 'INR', 'month', null,
   '["Unlimited photo checks","All exam presets","Priority support","Early access to new presets"]'::jsonb),
  ('pro_yearly', 'Pro Yearly', 'The best value: pay once for 12 months and save one third.', 79900, 'INR', 'year', null,
   '["Unlimited photo checks","All exam presets","Priority support","Early access to new presets","Save 33% against monthly"]'::jsonb)
on conflict (code) do update set
  name = excluded.name,
  description = excluded.description,
  price_cents = excluded.price_cents,
  currency = excluded.currency,
  billing_interval = excluded.billing_interval,
  monthly_check_limit = excluded.monthly_check_limit,
  features = excluded.features;

-- ---------------------------------------------------------------------------
-- users (one row per Supabase auth user)
-- ---------------------------------------------------------------------------
create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  phone text,
  target_exam text,
  provider text default 'email',
  role text not null default 'user',
  plan_id uuid references public.plans (id) on delete set null,
  subscription_status text not null default 'inactive',
  dodo_customer_id text,
  dodo_subscription_id text,
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.users add column if not exists email text;
alter table public.users add column if not exists full_name text;
alter table public.users add column if not exists avatar_url text;
alter table public.users add column if not exists phone text;
alter table public.users add column if not exists target_exam text;
alter table public.users add column if not exists provider text default 'email';
alter table public.users add column if not exists role text default 'user';
alter table public.users add column if not exists plan_id uuid;
alter table public.users add column if not exists subscription_status text default 'inactive';
alter table public.users add column if not exists dodo_customer_id text;
alter table public.users add column if not exists dodo_subscription_id text;
alter table public.users add column if not exists current_period_end timestamptz;
alter table public.users add column if not exists created_at timestamptz default now();
alter table public.users add column if not exists updated_at timestamptz default now();
create index if not exists users_email_idx on public.users (email);

-- ---------------------------------------------------------------------------
-- login (one row per sign in)
-- ---------------------------------------------------------------------------
create table if not exists public.login (
  id bigserial primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  email text,
  provider text,
  user_agent text,
  logged_in_at timestamptz not null default now()
);

alter table public.login add column if not exists user_id uuid;
alter table public.login add column if not exists email text;
alter table public.login add column if not exists provider text;
alter table public.login add column if not exists user_agent text;
alter table public.login add column if not exists logged_in_at timestamptz default now();
create index if not exists login_user_idx on public.login (user_id, logged_in_at desc);

-- ---------------------------------------------------------------------------
-- usage (one row per counted action)
-- ---------------------------------------------------------------------------
create table if not exists public.usage (
  id bigserial primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  action text not null default 'photo_check',
  count integer not null default 1,
  exam text,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.usage add column if not exists user_id uuid;
alter table public.usage add column if not exists action text default 'photo_check';
alter table public.usage add column if not exists count integer default 1;
alter table public.usage add column if not exists exam text;
alter table public.usage add column if not exists meta jsonb default '{}'::jsonb;
alter table public.usage add column if not exists created_at timestamptz default now();
create index if not exists usage_user_idx on public.usage (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- feedback (messages from the public feedback page, read by admins)
-- ---------------------------------------------------------------------------
create table if not exists public.feedback (
  id bigserial primary key,
  user_id uuid references auth.users (id) on delete set null,
  kind text not null default 'other',
  name text,
  email text,
  message text not null,
  page text,
  user_agent text,
  created_at timestamptz not null default now()
);

alter table public.feedback add column if not exists user_id uuid;
alter table public.feedback add column if not exists kind text default 'other';
alter table public.feedback add column if not exists name text;
alter table public.feedback add column if not exists email text;
alter table public.feedback add column if not exists message text;
alter table public.feedback add column if not exists page text;
alter table public.feedback add column if not exists user_agent text;
alter table public.feedback add column if not exists created_at timestamptz default now();
create index if not exists feedback_created_idx on public.feedback (created_at desc);
-- Writes come from the website API with the service role key, so there is
-- no public insert policy on purpose.

-- ---------------------------------------------------------------------------
-- helpers
-- ---------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.free_plan_id()
returns uuid
language sql
stable
as $$
  select id from public.plans where code = 'free' limit 1;
$$;

-- Make a users row for every new auth user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, full_name, avatar_url, provider, plan_id)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture'),
    coalesce(new.raw_app_meta_data ->> 'provider', 'email'),
    public.free_plan_id()
  )
  on conflict (id) do update
    set email = excluded.email,
        updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Admin check without reading the users table from inside its own policy.
create or replace function public.is_admin_uid(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.users where id = uid and role = 'admin');
$$;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.plans enable row level security;
alter table public.users enable row level security;
alter table public.login enable row level security;
alter table public.usage enable row level security;
alter table public.feedback enable row level security;

drop policy if exists "feedback admin read" on public.feedback;
create policy "feedback admin read" on public.feedback for select
  using (public.is_admin_uid(auth.uid()));

drop policy if exists "plans read" on public.plans;
create policy "plans read" on public.plans for select using (true);

drop policy if exists "plans admin write" on public.plans;
create policy "plans admin write" on public.plans for all
  using (public.is_admin_uid(auth.uid()))
  with check (public.is_admin_uid(auth.uid()));

drop policy if exists "users read own" on public.users;
create policy "users read own" on public.users for select
  using (id = auth.uid() or public.is_admin_uid(auth.uid()));

drop policy if exists "users insert own" on public.users;
create policy "users insert own" on public.users for insert
  with check (id = auth.uid());

drop policy if exists "users update own" on public.users;
create policy "users update own" on public.users for update
  using (id = auth.uid() or public.is_admin_uid(auth.uid()))
  with check (id = auth.uid() or public.is_admin_uid(auth.uid()));

drop policy if exists "login insert own" on public.login;
create policy "login insert own" on public.login for insert
  with check (user_id = auth.uid());

drop policy if exists "login read own" on public.login;
create policy "login read own" on public.login for select
  using (user_id = auth.uid() or public.is_admin_uid(auth.uid()));

drop policy if exists "usage insert own" on public.usage;
create policy "usage insert own" on public.usage for insert
  with check (user_id = auth.uid());

drop policy if exists "usage read own" on public.usage;
create policy "usage read own" on public.usage for select
  using (user_id = auth.uid() or public.is_admin_uid(auth.uid()));

-- ---------------------------------------------------------------------------
-- Make yourself an admin (change the email, then run once):
-- ---------------------------------------------------------------------------
-- update public.users set role = 'admin' where email = 'you@example.com';

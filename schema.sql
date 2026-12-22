-- miaxexe web app schema (Supabase / Postgres)
-- Two-person app, no real accounts — login is just "pick your name" in the
-- app, so there's no auth.uid() to check. Access is controlled only by
-- knowing the project's publishable key + URL (i.e. having the app link),
-- not by Postgres-level identity.
-- Paste this whole file into the Supabase dashboard's SQL Editor and run it once.

create table if not exists public.couple (
  id text primary key default 'main',
  start_date date not null default '2026-10-14',
  dog_name text not null default 'Mochi'
);

insert into public.couple (id, start_date, dog_name)
values ('main', '2026-10-14', 'Mochi')
on conflict (id) do nothing;

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  author text not null check (author in ('Quan', 'Mia')),
  text text not null,
  created_at timestamptz not null default now(),
  edited_at timestamptz,
  deleted_at timestamptz,
  read_at timestamptz
);

create table if not exists public.list_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  note text,
  created_by text not null check (created_by in ('Quan', 'Mia')),
  created_at timestamptz not null default now(),
  completed boolean not null default false,
  completed_by text check (completed_by in ('Quan', 'Mia')),
  completed_at timestamptz
);

create table if not exists public.locations (
  user_name text primary key check (user_name in ('Quan', 'Mia')),
  lat double precision,
  lng double precision,
  updated_at timestamptz,
  sharing boolean not null default false
);

insert into public.locations (user_name, sharing)
values ('Quan', false), ('Mia', false)
on conflict (user_name) do nothing;

create table if not exists public.pings (
  id uuid primary key default gen_random_uuid(),
  from_user text not null check (from_user in ('Quan', 'Mia')),
  created_at timestamptz not null default now()
);

alter table public.couple enable row level security;
alter table public.messages enable row level security;
alter table public.list_items enable row level security;
alter table public.locations enable row level security;
alter table public.pings enable row level security;

-- Open policies: see note at the top of this file about why there's no
-- per-user check here.
create policy "anon full access" on public.couple for all using (true) with check (true);
create policy "anon full access" on public.messages for all using (true) with check (true);
create policy "anon full access" on public.list_items for all using (true) with check (true);
create policy "anon full access" on public.locations for all using (true) with check (true);
create policy "anon full access" on public.pings for all using (true) with check (true);

-- Realtime: let the web app subscribe to live changes on these tables.
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.list_items;
alter publication supabase_realtime add table public.locations;
alter publication supabase_realtime add table public.pings;

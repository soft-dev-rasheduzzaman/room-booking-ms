create extension if not exists btree_gist;

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null,
  role text not null default 'user' check (role in ('user','admin')),
  club_name text,
  created_at timestamptz default now()
);

create table rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  type text not null check (type in ('classroom','lab','seminar')),
  building text not null,
  capacity int not null,
  equipment text
);

create table bookings (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references rooms on delete cascade,
  user_id uuid not null references profiles on delete cascade,
  start_time timestamptz not null,
  end_time timestamptz not null,
  purpose text not null,
  status text not null default 'pending'
    check (status in ('pending','approved','rejected','cancelled')),
  reviewed_by uuid references profiles,
  created_at timestamptz default now(),
  check (end_time > start_time),
  constraint no_overlap exclude using gist (
    room_id with =,
    tstzrange(start_time, end_time) with &&
  ) where (status in ('pending','approved'))
);

create table audit_log (
  id bigserial primary key,
  actor_id uuid references profiles,
  action text not null,
  target_id uuid,
  created_at timestamptz default now()
);

create or replace function is_admin() returns boolean
language sql security definer stable as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

alter table profiles enable row level security;
alter table rooms enable row level security;
alter table bookings enable row level security;
alter table audit_log enable row level security;

create policy "read own profile" on profiles for select using (id = auth.uid() or is_admin());
create policy "insert own profile" on profiles for insert with check (id = auth.uid() and role = 'user');

create policy "rooms read" on rooms for select using (auth.uid() is not null);
create policy "rooms admin write" on rooms for all using (is_admin()) with check (is_admin());

create policy "bookings read" on bookings for select using (auth.uid() is not null);
create policy "bookings insert own" on bookings for insert with check (user_id = auth.uid() and status = 'pending');
create policy "bookings cancel own" on bookings for update
  using (user_id = auth.uid()) with check (user_id = auth.uid() and status = 'cancelled');
create policy "bookings admin update" on bookings for update using (is_admin()) with check (is_admin());

create policy "audit admin read" on audit_log for select using (is_admin());
create policy "audit admin insert" on audit_log for insert with check (is_admin());

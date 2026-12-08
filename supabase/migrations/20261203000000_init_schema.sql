-- Esquema oficial de TurnoPro. Ejecutar con la CLI de Supabase.
create extension if not exists "pgcrypto";
create extension if not exists "btree_gist";

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 160),
  owner_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  organization text not null default '',
  email text,
  timezone text not null default 'America/Panama',
  locale text not null default 'es-PA',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.memberships (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'colaborador' check (role in ('colaborador', 'supervisor', 'admin')),
  created_at timestamptz not null default now(),
  unique (organization_id, user_id)
);

create table if not exists public.shift_blocks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  organization_id uuid references public.organizations(id) on delete set null,
  name text not null check (char_length(name) between 1 and 120),
  status text not null default 'pending' check (status in ('confirmed', 'pending')),
  start_date date not null,
  end_date date not null,
  weekday_start time,
  weekday_end time,
  saturday_mode text not null default 'free' check (saturday_mode in ('free', 'worked', 'pending')),
  saturday_start time,
  saturday_end time,
  sunday_mode text not null default 'free' check (sunday_mode in ('free', 'worked')),
  notes text not null default '',
  source text not null default 'manual' check (source in ('manual', 'import')),
  import_job_id uuid,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint shift_blocks_date_range check (start_date <= end_date),
  constraint shift_blocks_weekday_time_range check (weekday_start is null or weekday_end is null or weekday_end > weekday_start),
  constraint shift_blocks_saturday_time_range check (saturday_start is null or saturday_end is null or saturday_end > saturday_start),
  exclude using gist (user_id with =, daterange(start_date, end_date, '[]') with &&)
);

create index if not exists shift_blocks_user_date_idx on public.shift_blocks (user_id, start_date);

create table if not exists public.compensation_dates (
  id uuid primary key default gen_random_uuid(),
  shift_block_id uuid not null references public.shift_blocks(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  unique (shift_block_id, date)
);

create table if not exists public.vacations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null default 'Vacaciones',
  start_date date not null,
  end_date date not null,
  reminders integer[] not null default '{}',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint vacations_date_range check (start_date <= end_date)
);

create index if not exists vacations_user_date_idx on public.vacations (user_id, start_date);

create table if not exists public.personal_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 240),
  due_date date,
  category text not null default 'Personal',
  priority text not null default 'media' check (priority in ('alta', 'media', 'baja')),
  done boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.free_saturday_rules (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  anchor_date date not null,
  months_interval integer not null default 3 check (months_interval > 0),
  estimated_until date,
  notes text not null default '',
  is_confirmed boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists free_saturday_active_user_idx on public.free_saturday_rules (user_id) where is_active;

create table if not exists public.notification_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  shift_changes boolean not null default true,
  weekends boolean not null default true,
  vacations boolean not null default true,
  personal boolean not null default true,
  lead_hours integer not null default 24 check (lead_hours > 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.notification_queue (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null,
  payload jsonb not null default '{}',
  scheduled_for timestamptz not null,
  status text not null default 'pending' check (status in ('pending', 'sent', 'failed')),
  attempts integer not null default 0,
  sent_at timestamptz,
  error text,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entity text not null,
  entity_id text,
  action text not null,
  diff jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare table_name text;
begin
  foreach table_name in array array['profiles', 'shift_blocks', 'vacations', 'personal_reminders', 'free_saturday_rules', 'notification_settings'] loop
    execute format('drop trigger if exists %I_updated_at on public.%I', table_name, table_name);
    execute format('create trigger %I_updated_at before update on public.%I for each row execute function public.set_updated_at()', table_name, table_name);
  end loop;
end $$;

alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.memberships enable row level security;
alter table public.shift_blocks enable row level security;
alter table public.compensation_dates enable row level security;
alter table public.vacations enable row level security;
alter table public.personal_reminders enable row level security;
alter table public.free_saturday_rules enable row level security;
alter table public.notification_settings enable row level security;
alter table public.notification_queue enable row level security;
alter table public.audit_log enable row level security;

create policy profiles_self on public.profiles for all using (id = auth.uid()) with check (id = auth.uid());
create policy memberships_self on public.memberships for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy organizations_owner on public.organizations for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy shift_blocks_self on public.shift_blocks for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy compensation_dates_self on public.compensation_dates for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy vacations_self on public.vacations for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy reminders_self on public.personal_reminders for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy saturday_rules_self on public.free_saturday_rules for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy notification_settings_self on public.notification_settings for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy notification_queue_self on public.notification_queue for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy audit_log_self on public.audit_log for select using (user_id = auth.uid());

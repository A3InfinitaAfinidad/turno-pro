create table if not exists public.free_saturdays (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  status text not null default 'estimated' check (status in ('confirmed', 'estimated', 'taken', 'missed')),
  source text not null default 'manual' check (source in ('schedule', 'manual', 'projected')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, date)
);

alter table public.notification_queue
  add column if not exists channel text not null default 'app' check (channel in ('app', 'email', 'push')),
  add column if not exists dedupe_key text,
  add column if not exists read_at timestamptz;

alter table public.personal_reminders
  add column if not exists due_time time,
  add column if not exists lead_minutes integer not null default 0 check (lead_minutes in (0, 60, 1440, 10080)),
  add column if not exists channels text[] not null default array['app']::text[],
  add column if not exists recurrence text not null default 'none' check (recurrence in ('none', 'monthly', 'quarterly'));

create unique index if not exists notification_queue_user_dedupe_idx
  on public.notification_queue (user_id, dedupe_key)
  where dedupe_key is not null;

create index if not exists notification_queue_due_idx
  on public.notification_queue (status, channel, scheduled_for);

create trigger free_saturdays_updated_at
before update on public.free_saturdays
for each row execute function public.set_updated_at();

alter table public.free_saturdays enable row level security;
create policy free_saturdays_self on public.free_saturdays
for all using (user_id = auth.uid()) with check (user_id = auth.uid());

comment on table public.notification_queue is 'Cola de avisos. El canal app se muestra en TurnoPro; email y push requieren despachador.';
comment on table public.free_saturdays is 'Sábados libres confirmados, estimados o registrados manualmente.';

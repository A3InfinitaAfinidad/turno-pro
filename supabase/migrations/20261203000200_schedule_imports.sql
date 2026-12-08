create table if not exists public.import_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  file_path text not null,
  original_name text not null,
  mime text not null,
  file_size integer not null check (file_size > 0 and file_size <= 10485760),
  page_count integer check (page_count is null or page_count between 1 and 10),
  status text not null default 'uploaded' check (status in ('uploaded', 'processing', 'needs_review', 'confirmed', 'discarded', 'failed')),
  extracted_json jsonb,
  confidence jsonb,
  error text,
  created_at timestamptz not null default now(),
  confirmed_at timestamptz
);

create index if not exists import_jobs_user_created_idx on public.import_jobs (user_id, created_at desc);

alter table public.import_jobs enable row level security;
create policy import_jobs_self on public.import_jobs for all using (user_id = auth.uid()) with check (user_id = auth.uid());

insert into storage.buckets (id, name, public)
values ('schedule-imports', 'schedule-imports', false)
on conflict (id) do update set public = false;

create policy schedule_imports_select on storage.objects
for select using (
  bucket_id = 'schedule-imports'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy schedule_imports_insert on storage.objects
for insert with check (
  bucket_id = 'schedule-imports'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy schedule_imports_delete on storage.objects
for delete using (
  bucket_id = 'schedule-imports'
  and (storage.foldername(name))[1] = auth.uid()::text
);

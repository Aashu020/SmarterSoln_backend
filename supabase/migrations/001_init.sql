-- Team members
create table if not exists public.team_members (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 100),
  email       text not null unique,
  created_at  timestamptz not null default now()
);

-- Tasks
create table if not exists public.tasks (
  id           uuid primary key default gen_random_uuid(),
  title        text not null check (char_length(title) between 1 and 200),
  description  text not null default '',
  status       text not null default 'todo'
               check (status in ('todo', 'in_progress', 'completed')),
  priority     text not null default 'medium'
               check (priority in ('low', 'medium', 'high')),
  due_date     date,
  assignee_id  uuid references public.team_members(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists idx_tasks_status    on public.tasks(status);
create index if not exists idx_tasks_priority  on public.tasks(priority);
create index if not exists idx_tasks_assignee  on public.tasks(assignee_id);
create index if not exists idx_tasks_due_date  on public.tasks(due_date);
create index if not exists idx_tasks_created   on public.tasks(created_at desc);

-- Keep updated_at fresh
create or replace function public.set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_tasks_updated_at on public.tasks;
create trigger trg_tasks_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

-- The Node API connects with the database role, which bypasses RLS.
-- Enabling RLS with no policies blocks direct access via Supabase's public anon key.
alter table public.tasks        enable row level security;
alter table public.team_members enable row level security;

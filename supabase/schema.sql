-- ================================================================
-- Notes Saver — Supabase SQL Schema
-- Run this in your Supabase project: SQL Editor → New Query
-- ================================================================

-- 1. Create the notes table
create table if not exists public.notes (
  id          uuid        default gen_random_uuid() primary key,
  user_id     uuid        references auth.users(id) on delete cascade not null,
  title       text        not null default '',
  content     text        not null default '',
  created_at  timestamptz default now() not null,
  updated_at  timestamptz default now() not null
);

-- 2. Enable Row Level Security
alter table public.notes enable row level security;

-- 3. Drop old policies if re-running
drop policy if exists "Users can view own notes"   on public.notes;
drop policy if exists "Users can insert own notes" on public.notes;
drop policy if exists "Users can update own notes" on public.notes;
drop policy if exists "Users can delete own notes" on public.notes;

-- 4. RLS Policies: each user only touches their own rows
create policy "Users can view own notes"
  on public.notes for select
  using (auth.uid() = user_id);

create policy "Users can insert own notes"
  on public.notes for insert
  with check (auth.uid() = user_id);

create policy "Users can update own notes"
  on public.notes for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own notes"
  on public.notes for delete
  using (auth.uid() = user_id);

-- 5. Auto-update updated_at timestamp trigger
create or replace function public.update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_updated_at on public.notes;
create trigger set_updated_at
  before update on public.notes
  for each row
  execute function public.update_updated_at_column();

-- 6. Index for faster queries per user
create index if not exists notes_user_id_idx on public.notes(user_id);
create index if not exists notes_updated_at_idx on public.notes(updated_at desc);

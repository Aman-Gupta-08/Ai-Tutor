-- Version-controlled schema for StudyForge AI hybrid localStorage + Supabase sync.
-- Automatically applied on pushes to `main` via Supabase's GitHub Integration.

create table if not exists public.user_study_data (
  user_id text primary key,
  email text,
  custom_topics jsonb default '[]'::jsonb,
  active_session jsonb default '{}'::jsonb,
  updated_at timestamptz default now()
);

alter table public.user_study_data enable row level security;

create index if not exists idx_user_study_data_updated_at
  on public.user_study_data (updated_at desc);

comment on table public.user_study_data is
  'Stores per-learner custom study topics and active whiteboard/3-hint session state. Accessed server-side via SUPABASE_SECRET_KEY.';

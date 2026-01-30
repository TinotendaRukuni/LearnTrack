
-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ENUMS
create type plan_type as enum ('FREE', 'BASIC', 'STANDARD', 'PREMIUM');
create type subscription_status as enum ('TRIAL', 'PENDING_APPROVAL', 'ACTIVE', 'SUSPENDED');
create type school_type as enum ('PRIMARY', 'HIGH_SCHOOL', 'COLLEGE');

-- SCHOOLS TABLE
create table schools (
  id text primary key, -- Custom ID format like SCH-XXX
  name text not null,
  type school_type not null default 'HIGH_SCHOOL',
  address text,
  phone_number text,
  
  -- Branding (Protected Fields)
  primary_color text default '#2563EB',
  background_color text default '#f8fafc',
  logo_url text,
  motto text,
  mission text,
  vision text,
  
  -- Subscription
  plan plan_type not null default 'FREE',
  subscription_status subscription_status not null default 'TRIAL',
  subscription_expires_at bigint,
  
  -- Settings
  expected_total_fees numeric default 0,
  portal_access_code text,
  student_id_format text default 'MANUAL',
  
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- STUDENTS TABLE
create table students (
  id text primary key, -- Custom ID or UUID
  school_id text references schools(id) on delete cascade,
  name text not null,
  grade_level text,
  class_name text,
  balance numeric default 0,
  transcript_url text,
  
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- RLS: ENABLE
alter table schools enable row level security;
alter table students enable row level security;

-- RLS: POLICIES

-- Schools can only read/update their own data
create policy "Schools view own data" on schools
  for select using (auth.uid()::text = id); -- Assuming auth.uid maps to school ID for simplicity in this architecture

create policy "Schools update own data" on schools
  for update using (auth.uid()::text = id);

-- Students policy
create policy "Schools manage own students" on students
  for all using (school_id = auth.uid()::text);

-- STRICT FEATURE ENFORCEMENT VIA TRIGGERS

-- Function to check Branding updates
create or replace function enforce_branding_restrictions()
returns trigger as $$
begin
  -- If plan is NOT Premium
  if new.plan != 'PREMIUM' then
    -- Check if restricted fields are being changed
    if (new.primary_color is distinct from old.primary_color) or
       (new.background_color is distinct from old.background_color) or
       (new.logo_url is distinct from old.logo_url) or
       (new.motto is distinct from old.motto) or
       (new.mission is distinct from old.mission) or
       (new.vision is distinct from old.vision) then
       
      raise exception 'Custom branding requires a PREMIUM subscription.';
    end if;
  end if;
  return new;
end;
$$ language plpgsql;

-- Trigger for Branding
create trigger check_branding_update
  before update on schools
  for each row
  execute function enforce_branding_restrictions();

-- Function to enforce AI Usage (Called via RPC usually, but can be DB level if logging usage)
-- Note: Direct AI calls happen on Edge Functions, but we can prevent saving AI-derived data if needed.
-- For now, we rely on the trigger above for the most persistent restricted data (Branding).

-- Function to validate feature access (Callable from Frontend/Backend)
create or replace function check_feature_access(school_id_input text, feature_key text)
returns boolean as $$
declare
  current_plan plan_type;
begin
  select plan into current_plan from schools where id = school_id_input;
  
  if feature_key = 'AI_EXTRACTION' then
    return current_plan in ('STANDARD', 'PREMIUM');
  elsif feature_key = 'CUSTOM_BRANDING' then
    return current_plan = 'PREMIUM';
  elsif feature_key = 'ANALYTICS_BASIC' then
    return current_plan in ('STANDARD', 'PREMIUM');
  elsif feature_key = 'ANALYTICS_ADVANCED' then
    return current_plan = 'PREMIUM';
  elsif feature_key = 'MASS_MESSAGING' then
    return current_plan = 'PREMIUM';
  else
    return false;
  end if;
end;
$$ language plpgsql security definer;

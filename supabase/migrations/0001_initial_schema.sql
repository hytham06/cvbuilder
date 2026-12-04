-- ============================================================================
-- CVBuilder Complete Idempotent Supabase Schema
-- Safe to run cleanly in Supabase SQL Editor (resets app tables + policies)
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 0. Clean reset of app tables & functions
-- ----------------------------------------------------------------------------
drop table if exists public.ai_usage_logs cascade;
drop table if exists public.payments cascade;
drop table if exists public.resumes cascade;
drop table if exists public.profiles cascade;

drop function if exists public.review_payment(uuid, text, text) cascade;
drop function if exists public.consume_download_credit(uuid) cascade;
drop function if exists public.is_admin(uuid) cascade;

-- ----------------------------------------------------------------------------
-- 1. Shared updated_at trigger helper
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 2. Profiles table
-- ----------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'user' check (role in ('user', 'admin')),
  free_downloads_remaining integer not null default 1 check (free_downloads_remaining >= 0),
  paid_download_credits integer not null default 0 check (paid_download_credits >= 0),
  pro_expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Helper function to check admin role without RLS recursion
create or replace function public.is_admin(check_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = check_user_id
      and role = 'admin'
  );
$$;

-- Auto-create profile on signup with 1 free watermarked download credit
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    id,
    email,
    full_name,
    role,
    free_downloads_remaining,
    paid_download_credits
  )
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    'user',
    1,
    0
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill any existing auth.users rows into public.profiles
insert into public.profiles (
  id,
  email,
  full_name,
  role,
  free_downloads_remaining,
  paid_download_credits
)
select
  u.id,
  u.email,
  coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name'),
  'user',
  1,
  0
from auth.users u
on conflict (id) do nothing;

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "Users can update their own non-privileged profile fields"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
    and free_downloads_remaining = (select p.free_downloads_remaining from public.profiles p where p.id = auth.uid())
    and paid_download_credits = (select p.paid_download_credits from public.profiles p where p.id = auth.uid())
    and pro_expires_at is not distinct from (select p.pro_expires_at from public.profiles p where p.id = auth.uid())
  );

-- ----------------------------------------------------------------------------
-- 3. Resumes table
-- ----------------------------------------------------------------------------
create table public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null default 'سيرتي الذاتية',
  template text not null default 'arabic-rtl' check (template in ('arabic-rtl', 'english-ltr', 'bilingual')),
  content jsonb not null default '{}'::jsonb,
  style jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_resumes_user_updated
  on public.resumes (user_id, updated_at desc);

create trigger trg_resumes_updated_at
  before update on public.resumes
  for each row execute function public.set_updated_at();

alter table public.resumes enable row level security;

create policy "Users can view their own resumes"
  on public.resumes for select
  using (auth.uid() = user_id);

create policy "Users can insert their own resumes"
  on public.resumes for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own resumes"
  on public.resumes for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own resumes"
  on public.resumes for delete
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 4. Payments table (Manual CliQ + extensible providers)
-- ----------------------------------------------------------------------------
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan text not null check (plan in ('single_pass', 'monthly_pro')),
  amount_jod numeric(10, 2) not null check (amount_jod > 0),
  provider text not null default 'manual_cliq' check (provider in ('manual_cliq', 'paymob', 'tap', 'hyperpay')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  cliq_reference text,
  sender_name text,
  receipt_path text,
  admin_notes text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_payments_user_created
  on public.payments (user_id, created_at desc);

create index idx_payments_status_created
  on public.payments (status, created_at desc);

create trigger trg_payments_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();

alter table public.payments enable row level security;

create policy "Users can view their own payments and admins view all"
  on public.payments for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Users can create pending payments for themselves"
  on public.payments for insert
  with check (
    auth.uid() = user_id
    and status = 'pending'
    and reviewed_by is null
    and reviewed_at is null
  );

create policy "Admins can update payments"
  on public.payments for update
  using (public.is_admin())
  with check (public.is_admin());

-- Atomic admin review RPC for approving/rejecting payments and granting entitlements
create or replace function public.review_payment(
  p_payment_id uuid,
  p_decision text,
  p_admin_notes text default null
)
returns public.payments
language plpgsql
security definer
set search_path = public
as $$
declare
  v_admin_id uuid := auth.uid();
  v_payment public.payments;
begin
  if not public.is_admin(v_admin_id) then
    raise exception 'Only admins can review payments';
  end if;

  if p_decision not in ('approved', 'rejected') then
    raise exception 'Invalid decision: %', p_decision;
  end if;

  select * into v_payment
  from public.payments
  where id = p_payment_id
  for update;

  if not found then
    raise exception 'Payment not found';
  end if;

  if v_payment.status <> 'pending' then
    raise exception 'Payment has already been reviewed';
  end if;

  update public.payments
  set
    status = p_decision,
    admin_notes = coalesce(p_admin_notes, admin_notes),
    reviewed_by = v_admin_id,
    reviewed_at = now()
  where id = p_payment_id
  returning * into v_payment;

  if p_decision = 'approved' then
    if v_payment.plan = 'single_pass' then
      update public.profiles
      set paid_download_credits = paid_download_credits + 1
      where id = v_payment.user_id;
    elsif v_payment.plan = 'monthly_pro' then
      update public.profiles
      set pro_expires_at = greatest(coalesce(pro_expires_at, now()), now()) + interval '30 days'
      where id = v_payment.user_id;
    end if;
  end if;

  return v_payment;
end;
$$;

-- Atomic download entitlement consumption RPC
create or replace function public.consume_download_credit(p_user_id uuid default auth.uid())
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile public.profiles;
begin
  if auth.uid() is null or auth.uid() <> p_user_id then
    raise exception 'Unauthorized';
  end if;

  select * into v_profile
  from public.profiles
  where id = p_user_id
  for update;

  if not found then
    raise exception 'Profile not found';
  end if;

  if v_profile.pro_expires_at is not null and v_profile.pro_expires_at > now() then
    return 'pro_unlimited';
  end if;

  if v_profile.paid_download_credits > 0 then
    update public.profiles
    set paid_download_credits = paid_download_credits - 1
    where id = p_user_id;
    return 'paid_credit';
  end if;

  if v_profile.free_downloads_remaining > 0 then
    update public.profiles
    set free_downloads_remaining = free_downloads_remaining - 1
    where id = p_user_id;
    return 'free_watermarked';
  end if;

  return 'insufficient_credits';
end;
$$;

grant execute on function public.is_admin(uuid) to authenticated;
grant execute on function public.review_payment(uuid, text, text) to authenticated;
grant execute on function public.consume_download_credit(uuid) to authenticated;

-- ----------------------------------------------------------------------------
-- 5. AI Usage Logs table (per-user daily rate limiting)
-- ----------------------------------------------------------------------------
create table public.ai_usage_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  action_type text not null check (action_type in ('summary', 'experience_bullet', 'project_bullet')),
  language text not null check (language in ('ar', 'en')),
  created_at timestamptz not null default now()
);

create index idx_ai_usage_logs_user_created
  on public.ai_usage_logs (user_id, created_at desc);

alter table public.ai_usage_logs enable row level security;

create policy "Users can view their own AI usage logs"
  on public.ai_usage_logs for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Users can insert their own AI usage logs"
  on public.ai_usage_logs for insert
  with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 6. Storage buckets & idempotent policies (profile photos + payment receipts)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('profile-photos', 'profile-photos', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']),
  ('payment-receipts', 'payment-receipts', false, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read access for profile photos" on storage.objects;
create policy "Public read access for profile photos"
  on storage.objects for select
  using (bucket_id = 'profile-photos');

drop policy if exists "Users can upload their own profile photos" on storage.objects;
create policy "Users can upload their own profile photos"
  on storage.objects for insert
  with check (
    bucket_id = 'profile-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "Users can update their own profile photos" on storage.objects;
create policy "Users can update their own profile photos"
  on storage.objects for update
  using (
    bucket_id = 'profile-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "Users can delete their own profile photos" on storage.objects;
create policy "Users can delete their own profile photos"
  on storage.objects for delete
  using (
    bucket_id = 'profile-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "Users can view own receipts and admins view all" on storage.objects;
create policy "Users can view own receipts and admins view all"
  on storage.objects for select
  using (
    bucket_id = 'payment-receipts'
    and (
      auth.uid()::text = (storage.foldername(name))[1]
      or public.is_admin()
    )
  );

drop policy if exists "Users can upload their own payment receipts" on storage.objects;
create policy "Users can upload their own payment receipts"
  on storage.objects for insert
  with check (
    bucket_id = 'payment-receipts'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "Users can update their own payment receipts" on storage.objects;
create policy "Users can update their own payment receipts"
  on storage.objects for update
  using (
    bucket_id = 'payment-receipts'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- ----------------------------------------------------------------------------
-- 7. Least-Privilege Schema, Table & Sequence Grants for PostgREST roles
-- ----------------------------------------------------------------------------
revoke all on public.profiles, public.resumes, public.payments, public.ai_usage_logs from anon, authenticated;

grant usage on schema public to anon, authenticated;
grant select, update (full_name) on public.profiles to authenticated;
grant select, insert, update, delete on public.resumes to authenticated;
grant select, insert, update on public.payments to authenticated;
grant select, insert on public.ai_usage_logs to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Refresh PostgREST schema cache so API routes immediately see all tables/columns/RPCs
notify pgrst, 'reload schema';

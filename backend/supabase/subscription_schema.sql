-- ============================================================================
-- Shevify subscription enforcement schema
-- Run this AFTER the base schema.sql has been applied
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Add subscription columns to profiles
-- ----------------------------------------------------------------------------
alter table public.profiles
  add column if not exists subscription_plan_id text,
  add column if not exists subscription_billing_cycle text check (subscription_billing_cycle in ('monthly', 'yearly')),
  add column if not exists subscription_amount_cents integer,
  add column if not exists subscription_currency text default 'KES',
  add column if not exists subscription_reference text,
  add column if not exists subscription_status text not null default 'inactive'
    check (subscription_status in ('inactive', 'pending_payment', 'active', 'past_due', 'canceled', 'expired')),
  add column if not exists subscription_started_at timestamptz,
  add column if not exists subscription_expires_at timestamptz,
  add column if not exists subscription_canceled_at timestamptz;

create index if not exists idx_profiles_subscription_status on public.profiles(subscription_status);
create index if not exists idx_profiles_subscription_plan on public.profiles(subscription_plan_id);

-- ----------------------------------------------------------------------------
-- 2. Subscription history / invoices table
-- ----------------------------------------------------------------------------
create table if not exists public.subscription_payments (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles(id) on delete cascade,
  plan_id text not null,
  billing_cycle text not null check (billing_cycle in ('monthly', 'yearly')),
  amount_cents integer not null check (amount_cents > 0),
  currency text not null default 'KES',
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'failed', 'refunded')),
  provider text,
  provider_reference text,
  starts_at timestamptz,
  ends_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_subscription_payments_client on public.subscription_payments(client_id);
create index if not exists idx_subscription_payments_status on public.subscription_payments(status);

drop trigger if exists trg_subscription_payments_updated_at on public.subscription_payments;
create trigger trg_subscription_payments_updated_at
before update on public.subscription_payments
for each row
execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. Helper functions
-- ----------------------------------------------------------------------------
create or replace function public.is_client_subscription_active(target_client uuid)
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = target_client
      and p.role = 'client'
      and p.subscription_status = 'active'
      and (p.subscription_expires_at is null or p.subscription_expires_at > now())
  );
$$;

create or replace function public.client_has_subscription_access(target_client uuid)
returns boolean
language sql
stable
as $$
  -- Editors and reviewers are system owners; they always have access.
  -- Clients need an active, non-expired subscription.
  select
    coalesce(
      (select p.role = 'editor' or p.role = 'reviewer'
         from public.profiles p
         where p.id = target_client),
      false
    )
    or public.is_client_subscription_active(target_client);
$$;

grant execute on function public.is_client_subscription_active(uuid) to authenticated;
grant execute on function public.client_has_subscription_access(uuid) to authenticated;

-- ----------------------------------------------------------------------------
-- 4. RLS for subscription_payments
-- ----------------------------------------------------------------------------
alter table public.subscription_payments enable row level security;

drop policy if exists "subscription_payments_client_select_own" on public.subscription_payments;
create policy "subscription_payments_client_select_own"
on public.subscription_payments
for select
using (client_id = auth.uid());

drop policy if exists "subscription_payments_reviewer_select_all" on public.subscription_payments;
create policy "subscription_payments_reviewer_select_all"
on public.subscription_payments
for select
to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('reviewer', 'editor')
  )
);

drop policy if exists "subscription_payments_client_insert_own" on public.subscription_payments;
create policy "subscription_payments_client_insert_own"
on public.subscription_payments
for insert
with check (
  client_id = auth.uid()
  and exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'client'
  )
);

drop policy if exists "subscription_payments_reviewer_update" on public.subscription_payments;
create policy "subscription_payments_reviewer_update"
on public.subscription_payments
for update
using (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('reviewer', 'editor')
  )
)
with check (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('reviewer', 'editor')
  )
);

grant select, insert, update, delete on public.subscription_payments to authenticated;

-- ----------------------------------------------------------------------------
-- 5. Lock down client write actions until subscription is active
-- ----------------------------------------------------------------------------

-- Video requests: clients can only insert when their subscription is active.
drop policy if exists "video_requests_client_insert" on public.video_requests;
create policy "video_requests_client_insert"
on public.video_requests
for insert
with check (
  auth.uid() = client_id
  and public.client_has_subscription_access(auth.uid())
);

-- Request uploads: clients can only insert when their subscription is active.
drop policy if exists "request_uploads_members_insert" on public.request_uploads;
create policy "request_uploads_members_insert"
on public.request_uploads
for insert
with check (
  uploaded_by = auth.uid()
  and public.client_has_subscription_access(auth.uid())
);

-- Request messages: clients can only insert when their subscription is active.
drop policy if exists "request_messages_members_insert" on public.request_messages;
create policy "request_messages_members_insert"
on public.request_messages
for insert
with check (
  sender_id = auth.uid()
  and public.is_request_member(request_id, auth.uid())
  and (
    (select role from public.profiles where id = auth.uid()) in ('reviewer', 'editor')
    or public.client_has_subscription_access(auth.uid())
  )
);

-- Request feedback: clients can only insert when their subscription is active.
drop policy if exists "request_feedback_members_insert" on public.request_feedback;
create policy "request_feedback_members_insert"
on public.request_feedback
for insert
with check (
  author_id = auth.uid()
  and public.is_request_member(request_id, auth.uid())
  and (
    (select role from public.profiles where id = auth.uid()) in ('reviewer', 'editor')
    or public.client_has_subscription_access(auth.uid())
  )
);

-- Payments on per-request basis: clients can only create a payment when their subscription is active.
drop policy if exists "payments_client_insert_own" on public.payments;
create policy "payments_client_insert_own"
on public.payments
for insert
with check (
  client_id = auth.uid()
  and public.client_has_subscription_access(auth.uid())
  and exists (
    select 1
    from public.video_requests vr
    where vr.id = request_id
      and vr.client_id = auth.uid()
  )
);

-- ----------------------------------------------------------------------------
-- 6. Allow clients to update their own subscription-related fields
-- ----------------------------------------------------------------------------
drop policy if exists "profiles_update_subscription_own" on public.profiles;
create policy "profiles_update_subscription_own"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

-- (The original profiles_update_own policy is kept; the explicit grant above
--  is added as a safety net in case the original policy was dropped.)

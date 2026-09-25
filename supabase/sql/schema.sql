create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  role text not null default 'client' check (role in ('client', 'reviewer', 'editor')),
  is_suspended boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles
add column if not exists avatar_url text;

alter table public.profiles
add column if not exists is_suspended boolean not null default false;

create table if not exists public.video_requests (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  target_format text,
  priority text not null default 'normal' check (priority in ('low', 'normal', 'high')),
  status text not null default 'submitted' check (status in ('submitted', 'assigned', 'in_edit', 'in_review', 'revision_requested', 'delivered')),
  client_id uuid not null references public.profiles(id) on delete cascade,
  reviewer_id uuid references public.profiles(id) on delete set null,
  editor_id uuid references public.profiles(id) on delete set null,
  due_at timestamptz,
  assigned_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.review_comments (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.video_requests(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.request_messages (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.video_requests(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.request_feedback (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.video_requests(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  decision text not null check (decision in ('approved', 'revision_requested', 'comment')),
  note text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.request_uploads (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.video_requests(id) on delete cascade,
  uploaded_by uuid not null references public.profiles(id) on delete cascade,
  file_name text not null,
  file_url text,
  file_type text,
  file_size_bytes bigint,
  processing_status text not null default 'uploaded' check (processing_status in ('uploaded', 'processing', 'ready', 'failed')),
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.video_requests(id) on delete cascade,
  client_id uuid not null references public.profiles(id) on delete cascade,
  amount_cents integer not null check (amount_cents > 0),
  currency text not null default 'USD',
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'refunded')),
  provider text,
  provider_reference text,
  note text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_video_requests_client on public.video_requests(client_id);
create index if not exists idx_video_requests_editor on public.video_requests(editor_id);
create index if not exists idx_video_requests_status on public.video_requests(status);
create index if not exists idx_review_comments_request on public.review_comments(request_id);
create index if not exists idx_request_messages_request on public.request_messages(request_id);
create index if not exists idx_request_feedback_request on public.request_feedback(request_id);
create index if not exists idx_request_uploads_request on public.request_uploads(request_id);
create index if not exists idx_payments_request on public.payments(request_id);
create index if not exists idx_payments_client on public.payments(client_id);
create index if not exists idx_payments_status on public.payments(status);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url, role, is_suspended)
  values (
    new.id,
    new.email,
    nullif(new.raw_user_meta_data->>'full_name', ''),
    nullif(new.raw_user_meta_data->>'avatar_url', ''),
    coalesce(nullif(new.raw_user_meta_data->>'role', ''), 'client'),
    false
  )
  on conflict (id) do update
  set
    email = excluded.email,
    full_name = excluded.full_name,
    avatar_url = excluded.avatar_url,
    role = excluded.role,
    is_suspended = excluded.is_suspended,
    updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

drop trigger if exists trg_video_requests_updated_at on public.video_requests;
create trigger trg_video_requests_updated_at
before update on public.video_requests
for each row
execute function public.set_updated_at();

drop trigger if exists trg_payments_updated_at on public.payments;
create trigger trg_payments_updated_at
before update on public.payments
for each row
execute function public.set_updated_at();

create or replace function public.is_request_member(request_uuid uuid, user_uuid uuid)
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.video_requests vr
    where vr.id = request_uuid
      and (
        vr.client_id = user_uuid
        or vr.reviewer_id = user_uuid
        or vr.editor_id = user_uuid
      )
  );
$$;

alter table public.profiles enable row level security;
alter table public.video_requests enable row level security;
alter table public.review_comments enable row level security;
alter table public.request_messages enable row level security;
alter table public.request_feedback enable row level security;
alter table public.request_uploads enable row level security;
alter table public.payments enable row level security;

-- Profiles
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
on public.profiles
for select
using (auth.uid() = id);

drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated"
on public.profiles
for select
to authenticated
using (true);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles
for update
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
on public.profiles
for insert
with check (auth.uid() = id);

-- Video requests
drop policy if exists "video_requests_client_select_own" on public.video_requests;
create policy "video_requests_client_select_own"
on public.video_requests
for select
using (auth.uid() = client_id or auth.uid() = reviewer_id or auth.uid() = editor_id);

drop policy if exists "video_requests_reviewer_select_all" on public.video_requests;
create policy "video_requests_reviewer_select_all"
on public.video_requests
for select
to authenticated
using (
  exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.role = 'reviewer'
  )
);

drop policy if exists "video_requests_client_insert" on public.video_requests;
create policy "video_requests_client_insert"
on public.video_requests
for insert
with check (auth.uid() = client_id);

drop policy if exists "video_requests_reviewer_update" on public.video_requests;
create policy "video_requests_reviewer_update"
on public.video_requests
for update
using (
  exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.role = 'reviewer'
  )
)
with check (
  exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.role = 'reviewer'
  )
);

drop policy if exists "video_requests_client_update_review" on public.video_requests;
create policy "video_requests_client_update_review"
on public.video_requests
for update
to authenticated
using (client_id = auth.uid() and status = 'in_review')
with check (client_id = auth.uid() and status in ('revision_requested', 'delivered'));

drop policy if exists "video_requests_editor_update_assigned" on public.video_requests;
create policy "video_requests_editor_update_assigned"
on public.video_requests
for update
using (editor_id = auth.uid())
with check (editor_id = auth.uid() or (editor_id is null and status = 'submitted'));

-- Comments
drop policy if exists "review_comments_members_select" on public.review_comments;
create policy "review_comments_members_select"
on public.review_comments
for select
using (
  exists (
    select 1
    from public.video_requests vr
    where vr.id = request_id
      and (vr.client_id = auth.uid() or vr.reviewer_id = auth.uid() or vr.editor_id = auth.uid())
  )
);

drop policy if exists "review_comments_members_insert" on public.review_comments;
create policy "review_comments_members_insert"
on public.review_comments
for insert
with check (
  author_id = auth.uid()
  and exists (
    select 1
    from public.video_requests vr
    where vr.id = request_id
      and (vr.client_id = auth.uid() or vr.reviewer_id = auth.uid() or vr.editor_id = auth.uid())
  )
);

-- Request messages
drop policy if exists "request_messages_members_select" on public.request_messages;
create policy "request_messages_members_select"
on public.request_messages
for select
using (public.is_request_member(request_id, auth.uid()));

drop policy if exists "request_messages_reviewer_select_all" on public.request_messages;
create policy "request_messages_reviewer_select_all"
on public.request_messages
for select
to authenticated
using (
  exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.role = 'reviewer'
  )
);

drop policy if exists "request_messages_members_insert" on public.request_messages;
create policy "request_messages_members_insert"
on public.request_messages
for insert
with check (
  sender_id = auth.uid()
  and public.is_request_member(request_id, auth.uid())
);

-- Request feedback
drop policy if exists "request_feedback_members_select" on public.request_feedback;
create policy "request_feedback_members_select"
on public.request_feedback
for select
using (public.is_request_member(request_id, auth.uid()));

drop policy if exists "request_feedback_reviewer_select_all" on public.request_feedback;
create policy "request_feedback_reviewer_select_all"
on public.request_feedback
for select
to authenticated
using (
  exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.role = 'reviewer'
  )
);

drop policy if exists "request_feedback_members_insert" on public.request_feedback;
create policy "request_feedback_members_insert"
on public.request_feedback
for insert
with check (
  author_id = auth.uid()
  and public.is_request_member(request_id, auth.uid())
);

-- Request uploads
drop policy if exists "request_uploads_members_select" on public.request_uploads;
create policy "request_uploads_members_select"
on public.request_uploads
for select
using (public.is_request_member(request_id, auth.uid()));

drop policy if exists "request_uploads_reviewer_select_all" on public.request_uploads;
create policy "request_uploads_reviewer_select_all"
on public.request_uploads
for select
to authenticated
using (
  exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.role = 'reviewer'
  )
);

drop policy if exists "request_uploads_members_insert" on public.request_uploads;
create policy "request_uploads_members_insert"
on public.request_uploads
for insert
with check (
  uploaded_by = auth.uid()
  and public.is_request_member(request_id, auth.uid())
);

-- Payments
drop policy if exists "payments_members_select" on public.payments;
create policy "payments_members_select"
on public.payments
for select
using (public.is_request_member(request_id, auth.uid()));

drop policy if exists "payments_reviewer_select_all" on public.payments;
create policy "payments_reviewer_select_all"
on public.payments
for select
to authenticated
using (
  exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.role = 'reviewer'
  )
);

drop policy if exists "payments_client_insert_own" on public.payments;
create policy "payments_client_insert_own"
on public.payments
for insert
with check (
  client_id = auth.uid()
  and exists (
    select 1
    from public.video_requests vr
    where vr.id = request_id
      and vr.client_id = auth.uid()
  )
);

drop policy if exists "payments_reviewer_update" on public.payments;
create policy "payments_reviewer_update"
on public.payments
for update
using (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'reviewer'
  )
)
with check (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'reviewer'
  )
);

-- Data API grants (Supabase defaults changed on 2026-04-28; new projects may require explicit grants)
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.video_requests to authenticated;
grant select, insert, update, delete on public.review_comments to authenticated;
grant select, insert, update, delete on public.request_messages to authenticated;
grant select, insert, update, delete on public.request_feedback to authenticated;
grant select, insert, update, delete on public.request_uploads to authenticated;
grant select, insert, update, delete on public.payments to authenticated;

grant execute on function public.is_request_member(uuid, uuid) to authenticated;

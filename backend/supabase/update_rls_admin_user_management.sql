begin;

-- 1) Expand role constraint to support an admin role.
alter table public.profiles
drop constraint if exists profiles_role_check;

alter table public.profiles
add constraint profiles_role_check
check (role in ('client', 'reviewer', 'editor', 'admin'));

-- 2) Helper used by RLS policies to check management privileges.
create or replace function public.has_management_role(user_uuid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = user_uuid
      and p.role in ('admin', 'reviewer')
  );
$$;

grant execute on function public.has_management_role(uuid) to authenticated;

-- 3) Profiles RLS: managers can manage all users; users can manage only themselves.
drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_select_authenticated" on public.profiles;
drop policy if exists "profiles_insert_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
drop policy if exists "profiles_delete_own" on public.profiles;
drop policy if exists "profiles_insert_self_or_management" on public.profiles;
drop policy if exists "profiles_update_self_or_management" on public.profiles;
drop policy if exists "profiles_delete_self_or_management" on public.profiles;

create policy "profiles_select_authenticated"
on public.profiles
for select
to authenticated
using (true);

create policy "profiles_insert_self_or_management"
on public.profiles
for insert
to authenticated
with check (
  auth.uid() = id
  or public.has_management_role(auth.uid())
);

create policy "profiles_update_self_or_management"
on public.profiles
for update
to authenticated
using (
  auth.uid() = id
  or public.has_management_role(auth.uid())
)
with check (
  auth.uid() = id
  or public.has_management_role(auth.uid())
);

create policy "profiles_delete_self_or_management"
on public.profiles
for delete
to authenticated
using (
  auth.uid() = id
  or public.has_management_role(auth.uid())
);

-- 4) Video request assignment/management: allow admin + reviewer updates.
drop policy if exists "video_requests_reviewer_update" on public.video_requests;
drop policy if exists "video_requests_manager_update" on public.video_requests;

create policy "video_requests_manager_update"
on public.video_requests
for update
to authenticated
using (public.has_management_role(auth.uid()))
with check (public.has_management_role(auth.uid()));

-- 5) Payment management: allow admin + reviewer updates.
drop policy if exists "payments_reviewer_update" on public.payments;
drop policy if exists "payments_manager_update" on public.payments;

create policy "payments_manager_update"
on public.payments
for update
to authenticated
using (public.has_management_role(auth.uid()))
with check (public.has_management_role(auth.uid()));

commit;

# Subscription Lock for Client Dashboard

This document explains how the client dashboard is locked behind a paid
subscription, and how editors/reviewers always have full access.

## Roles

| Role        | Description                                | Subscription required? |
|-------------|--------------------------------------------|-------------------------|
| `client`    | External customer who buys a plan           | **Yes** |
| `editor`    | Employee of the business (system owner)     | No |
| `reviewer`  | Admin / employer / business owner (system owner) | No |

## Database changes

Run `backend/supabase/subscription_schema.sql` after the existing
`backend/supabase/schema.sql`. It:

1. Adds subscription columns to `public.profiles`:
   - `subscription_plan_id`
   - `subscription_billing_cycle`
   - `subscription_amount_cents`
   - `subscription_currency`
   - `subscription_reference`
   - `subscription_status` (`inactive` | `pending_payment` | `active` | `past_due` | `canceled` | `expired`)
   - `subscription_started_at`
   - `subscription_expires_at`
   - `subscription_canceled_at`

2. Creates a new `public.subscription_payments` table to store
   subscription history / invoices.

3. Adds two SQL helpers used by the API and the RLS policies:
   - `public.is_client_subscription_active(uuid)`
   - `public.client_has_subscription_access(uuid)`

4. Updates the RLS policies so a client cannot insert into
   `video_requests`, `request_uploads`, `request_messages`,
   `request_feedback`, or `payments` until their subscription is
   active. Editors and reviewers are not affected.

## Backend changes

- `backend/src/shared/types.ts` now exports `SubscriptionStatus`,
  `SubscriptionBillingCycle`, a normalized `UserProfile` model, and the
  helper `hasActiveSubscriptionAccess(profile)`.
- `backend/src/middleware/auth.ts` loads all subscription columns when
  fetching the profile, with safe fallbacks if the columns have not
  been added yet.
- `backend/src/middleware/requireActiveSubscription.ts` is a new
  middleware that returns `403 subscription_required` for clients
  without an active subscription. Editors and reviewers always pass.
- `backend/src/routes/requests.ts` now:
  - Requires an active subscription for `GET /api/requests/client`,
    `POST /api/requests`, and the client-only inserts/updates.
  - Inline-checks client senders in `messages`, `feedback`, `comments`
    and `uploads` so reviewers/editors are still allowed.
- `backend/src/routes/subscriptions.ts` is a new route that exposes
  `GET /api/subscriptions/me`, `POST /api/subscriptions/activate`,
  `POST /api/subscriptions/cancel`, and `GET /api/subscriptions` (for
  reviewers/editors to audit all clients).

## Frontend changes

- `src/types/auth.ts` now exports `SubscriptionStatus`,
  `hasActiveSubscriptionAccess`, and `isClientAwaitingSubscription`.
- `src/context/AuthContext.tsx` loads all subscription columns when
  hydrating the profile and exposes:
  - `hasActiveSubscription`
  - `isClientAwaitingSubscription`
  - `activateSubscription(...)` — calls the backend `POST
    /api/subscriptions/activate` endpoint (with a Supabase fallback
    if the endpoint is unreachable) so a Paystack success marks the
    client as active and unlocks the dashboard.
- `src/components/auth/SubscriptionGuard.tsx` is a new component that
  shows a locked-state UI for clients without an active subscription
  and auto-redirects to the subscription page.
- `src/components/auth/ProtectedRoute.tsx` now:
  - Redirects unauthenticated users to `/login`.
  - Honors the new `requireSubscription={false}` flag (used by the
    subscription page itself so the user can complete checkout).
  - Wraps the page in `<SubscriptionGuard>` for clients when the
    default subscription requirement is in effect.
- `src/App.tsx` adds `requireSubscription={false}` only to the
  subscription page. Every other client route keeps the default
  `requireSubscription` behavior and is therefore locked by default.
- `src/pages/dashboard/client/SubscriptionPage.tsx` now:
  - Redirects to `/dashboard/client` when an active subscription is
    detected.
  - Calls `activateSubscription(...)` after a successful Paystack
    payment, then `refreshProfile()` so the rest of the dashboard
    unlocks.
  - Shows a "Subscription required" banner when the user is bounced
    here from a locked page.
- `src/pages/Login.tsx` now sends clients without an active
  subscription directly to the subscription checkout.
- `src/components/dashboard/DashboardShell.tsx` now shows a small
  subscription status badge (e.g. "Silver • Active" or
  "Subscription required") under the user's name in the sidebar for
  client accounts.

## What is and isn't locked

### Locked until subscription is active (clients only)
- `/dashboard/client` and all sub-pages
  (`messages`, `feedback`, `upload`, `reports`)
- `/dashboard/account` (profile) — locked only when the user is a
  client and the requested route is a client route; editors and
  reviewers always have access.

### Always reachable
- `/dashboard/client/subscription` (the checkout page itself)
- Login page
- Sign up page
- Public marketing pages

## Backend enforcement

Even if a client bypassed the frontend guards, the backend enforces
the same rules at the API layer:

- `GET /api/requests/client` requires an active subscription.
- `POST /api/requests` (create a project) requires an active
  subscription.
- `POST /api/requests/:id/uploads`, `POST
  /api/requests/:id/messages`, `POST /api/requests/:id/feedback`,
  and `POST /api/requests/:id/comments` all return
  `403 subscription_required` for client senders without an active
  subscription.
- Supabase RLS policies in `subscription_schema.sql` prevent clients
  from inserting data at the database level.

## Sign up → subscription → dashboard flow

1. The user signs up on `/signup`. The Supabase `auth.signUp` call
   writes the plan + billing info into `auth.user_metadata` and the
   `handle_new_user` trigger creates a `profiles` row with
   `subscription_status = 'inactive'`.
2. After signup the user is sent to
   `/dashboard/client/subscription?plan=...&billing=...`.
3. The subscription page opens Paystack. On success, it calls
   `activateSubscription()` which marks the profile as `active` and
   creates a `subscription_payments` row.
4. The user is then sent to `/dashboard/client`, which is now
   unlocked.
5. If the user signs in later without ever paying, the login page
   detects `isClientAwaitingSubscription(profile)` and sends them
   straight back to the subscription checkout.

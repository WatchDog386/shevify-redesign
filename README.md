# Shevify Redesign

Frontend-only role-based video workflow platform, backed by Supabase.

## Architecture

- Frontend (this root folder): React + Vite + Tailwind
- Auth and database: Supabase, called directly from the frontend (no backend server)
- Payments: Paystack Inline checkout in the browser
- Roles:
1. Client dashboard
2. Reviewer dashboard (admin allocator)
3. Editor dashboard

## Frontend Setup

1. Install dependencies

```bash
npm install
```

2. Create frontend env file

Copy `.env.example` to `.env` and set values:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_PAYSTACK_PUBLIC_KEY=pk_test_YOUR_TEST_KEY_HERE
VITE_PAYSTACK_CURRENCY=USD
```
Remember to never commit real live keys to version control; use your hosting platform’s environment variables for production.

3. Start frontend

```bash
npm run dev
```

## Supabase SQL

Run these in the Supabase SQL editor, in order:

1. `supabase/sql/schema.sql` (tables and RLS policies)
2. `supabase/sql/subscription_schema.sql` (subscription columns and history)

## Paystack Payments

There is no backend server. Checkout runs entirely in the browser with
`VITE_PAYSTACK_PUBLIC_KEY` (Paystack Inline v2). When Paystack reports a
successful payment, the frontend writes the active subscription straight to
Supabase (`profiles` and `subscription_payments`).

Required env vars (Vercel / `.env`): `VITE_SUPABASE_URL`,
`VITE_SUPABASE_ANON_KEY`, `VITE_PAYSTACK_PUBLIC_KEY`, `VITE_PAYSTACK_CURRENCY`.

### Optional: server-side confirmation webhook

`supabase/functions/paystack-webhook` is an optional Supabase Edge Function
that confirms each charge with Paystack's signature and checks the amount paid
covers the plan before activating it. To use it:

```bash
supabase link --project-ref <project-ref>
supabase secrets set PAYSTACK_SECRET_KEY=sk_live_or_test_key
supabase functions deploy paystack-webhook --no-verify-jwt
```

Then set the Paystack webhook URL (Settings > API Keys & Webhooks) to
`https://<project-ref>.supabase.co/functions/v1/paystack-webhook`.
Plan prices live in both `src/lib/subscriptionPlans.ts` and the function; keep
them in sync.

## Main Routes

- Frontend
1. `/login`
2. `/dashboard/client`
3. `/dashboard/reviewer`
4. `/dashboard/editor`


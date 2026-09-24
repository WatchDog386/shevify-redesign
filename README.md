# Shevify Redesign

Frontend-only role-based video workflow platform, backed by Supabase.

## Architecture

- Frontend (this root folder): React + Vite + Tailwind
- Auth, database and payment webhook: Supabase (no separate backend server)
- Payments: Paystack Inline checkout in the browser, confirmed by the `paystack-webhook` Supabase Edge Function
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

Checkout runs entirely in the browser with `VITE_PAYSTACK_PUBLIC_KEY`. The
secret key never reaches the frontend: subscriptions are activated only by the
`paystack-webhook` Edge Function after Paystack confirms the charge. The
function checks Paystack's signature and that the amount paid covers the plan.

Deploy it once with the [Supabase CLI](https://supabase.com/docs/guides/cli):

```bash
supabase link --project-ref <project-ref>
supabase secrets set PAYSTACK_SECRET_KEY=sk_live_or_test_key
supabase functions deploy paystack-webhook --no-verify-jwt
```

Then in the Paystack dashboard (Settings > API Keys & Webhooks) set the
webhook URL to:

```
https://<project-ref>.supabase.co/functions/v1/paystack-webhook
```

Plan prices live in both `src/lib/subscriptionPlans.ts` and
`supabase/functions/paystack-webhook/index.ts`; keep them in sync.

## Main Routes

- Frontend
1. `/login`
2. `/dashboard/client`
3. `/dashboard/reviewer`
4. `/dashboard/editor`


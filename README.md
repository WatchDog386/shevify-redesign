# Shevify Redesign

Frontend-only role-based video workflow platform, backed by Supabase.

## Architecture

- Frontend (this root folder): React + Vite + Tailwind
- Auth and database: Supabase, called directly from the frontend
- Payments: Paystack Inline and PayPal checkout, with PayPal orders verified by a Supabase Edge Function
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
VITE_PAYPAL_CLIENT_ID=your_paypal_client_id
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

## Payment Methods

The subscription checkout offers Paystack and PayPal. PayPal order creation and
capture run through `supabase/functions/paypal-checkout`; the function sets the
price from the selected plan and only activates access after PayPal confirms the
matching amount was captured.

Set `VITE_PAYPAL_CLIENT_ID` in the frontend environment (local `.env` and your
hosting provider) to the PayPal app's client ID. The client ID is public and is
used only to load PayPal's checkout buttons. Keep the PayPal client secret out
of frontend environment variables and source control.

Configure the server-side credentials and deploy the function:

```bash
supabase link --project-ref <project-ref>
supabase secrets set PAYPAL_CLIENT_ID=<your-client-id> PAYPAL_CLIENT_SECRET=<your-client-secret> PAYPAL_ENV=sandbox
supabase functions deploy paypal-checkout
```

Use `PAYPAL_ENV=live` with live PayPal credentials for production. Use
`PAYPAL_ENV=sandbox` and sandbox credentials while testing. Supabase provides
the function's Supabase URL, anon key, and service role key as runtime secrets.

### Paystack

Paystack checkout runs in the browser with `VITE_PAYSTACK_PUBLIC_KEY`
(Paystack Inline v2). When Paystack reports a successful payment, the frontend
writes the active subscription to Supabase (`profiles` and
`subscription_payments`).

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


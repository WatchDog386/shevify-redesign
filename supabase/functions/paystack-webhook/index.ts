// Supabase Edge Function: Paystack webhook.
//
// Paystack calls this after every charge. It is the only place a
// subscription gets activated: the browser opens checkout with the public
// key, and this function (holding the secret key and the service role)
// confirms the charge and updates the customer's profile.
//
// Deploy:  supabase functions deploy paystack-webhook --no-verify-jwt
// Secrets: supabase secrets set PAYSTACK_SECRET_KEY=sk_live_...
// Then set the Paystack dashboard webhook URL to
//   https://<project-ref>.supabase.co/functions/v1/paystack-webhook

import { createClient } from "npm:@supabase/supabase-js@2";

const PAYSTACK_SECRET_KEY = Deno.env.get("PAYSTACK_SECRET_KEY") ?? "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

// Keep in sync with src/lib/subscriptionPlans.ts. The browser chooses the
// amount it sends to Paystack, so every paid amount is checked here.
const PLAN_AMOUNTS_CENTS: Record<string, Record<string, number>> = {
  bronze: { monthly: 64900, yearly: 658800 },
  silver: { monthly: 94900, yearly: 898800 },
  gold: { monthly: 164000, yearly: 1738800 },
};
const CUSTOM_PRICE_PER_VIDEO_CENTS = 1000;
const CUSTOM_MIN_VIDEO_COUNT = 30;
const CUSTOM_ACCESS_DURATION_DAYS = 30;
const DONATION_AMOUNT_CENTS = 5000;

// Prices are in USD but checkout may charge KES at a fixed rate, rounded up
// to a whole shilling. Must match toPaystackChargeAmount in the frontend.
const USD_TO_KES_RATE = 150;

/** The minimum a charge in `currency` must be to cover `usdCents`, or null if unsupported. */
const toChargeAmount = (usdCents: number, currency: string): number | null => {
  if (currency === "USD") return usdCents;
  if (currency === "KES") return Math.ceil((usdCents * USD_TO_KES_RATE) / 100) * 100;
  return null;
};

type PaystackCharge = {
  reference?: string | null;
  status?: string | null;
  amount?: number;
  currency?: string;
  paid_at?: string | null;
  customer?: { email?: string | null };
  metadata?: Record<string, unknown> | string | null;
};

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const toHex = (buffer: ArrayBuffer) =>
  Array.from(new Uint8Array(buffer)).map((byte) => byte.toString(16).padStart(2, "0")).join("");

// Paystack signs the raw body with HMAC-SHA512 using the secret key.
const isSignatureValid = async (rawBody: string, signature: string | null) => {
  if (!signature || !PAYSTACK_SECRET_KEY) return false;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(PAYSTACK_SECRET_KEY),
    { name: "HMAC", hash: "SHA-512" },
    false,
    ["sign"],
  );
  const expected = toHex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(rawBody)));
  if (expected.length !== signature.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  return diff === 0;
};

const parseMetadata = (metadata: PaystackCharge["metadata"]): Record<string, unknown> => {
  if (!metadata) return {};
  if (typeof metadata === "string") {
    try {
      return JSON.parse(metadata);
    } catch {
      return {};
    }
  }
  return metadata;
};

/** Returns the plan to activate, or null when the amount does not cover it. */
const resolvePurchase = (metadata: Record<string, unknown>, amountCents: number, currency: string) => {
  const mode = metadata.checkout_mode;
  const videoCount = Number(metadata.video_count);
  const covers = (usdCents: number) => {
    const required = toChargeAmount(usdCents, currency);
    return required !== null && amountCents >= required;
  };

  if (mode === "donation") {
    if (currency !== "KES" || amountCents < DONATION_AMOUNT_CENTS) return null;
    return { planId: "donation", billingCycle: "monthly", durationDays: 0, usdCents: 0, isDonation: true };
  }

  if (mode === "custom" || mode === "sample") {
    const minCount = mode === "custom" ? CUSTOM_MIN_VIDEO_COUNT : 1;
    if (!Number.isInteger(videoCount) || videoCount < minCount) return null;
    const usdCents = videoCount * CUSTOM_PRICE_PER_VIDEO_CENTS;
    if (!covers(usdCents)) return null;
    return { planId: "custom", billingCycle: "monthly", durationDays: CUSTOM_ACCESS_DURATION_DAYS, usdCents };
  }

  if (mode === "subscription") {
    const planId = String(metadata.plan_id ?? "");
    const billingCycle = metadata.billing_cycle === "yearly" ? "yearly" : "monthly";
    const usdCents = PLAN_AMOUNTS_CENTS[planId]?.[billingCycle];
    if (!usdCents || !covers(usdCents)) return null;
    return { planId, billingCycle, durationDays: billingCycle === "yearly" ? 365 : 30, usdCents };
  }

  return null;
};

const findProfileId = async (metadata: Record<string, unknown>, email: string | null | undefined) => {
  if (typeof metadata.user_id === "string" && metadata.user_id) {
    const { data } = await supabaseAdmin.from("profiles").select("id").eq("id", metadata.user_id).maybeSingle();
    if (data) return data.id as string;
  }
  if (email) {
    const { data } = await supabaseAdmin.from("profiles").select("id").ilike("email", email).maybeSingle();
    if (data) return data.id as string;
  }
  return null;
};

const activateSubscription = async (charge: PaystackCharge) => {
  const reference = charge.reference;
  const amountCents = typeof charge.amount === "number" ? charge.amount : 0;
  const currency = (charge.currency ?? "USD").toUpperCase();
  const metadata = parseMetadata(charge.metadata);

  if (!reference || charge.status !== "success") return "ignored: not a successful charge";
  if (metadata.checkout_mode === "cart") return "ignored: goods order";

  const purchase = resolvePurchase(metadata, amountCents, currency);
  if (!purchase) return `rejected: ${currency} ${amountCents} does not cover the purchase`;

  const profileId = await findProfileId(metadata, charge.customer?.email);
  if (!profileId) return "rejected: no matching profile";

  const { data: existing } = await supabaseAdmin
    .from("subscription_payments")
    .select("id")
    .eq("provider_reference", reference)
    .maybeSingle();
  if (existing) return "ignored: already processed";

  const startsAt = new Date();

  // Donations are recorded as payments but do not activate a subscription.
  if (purchase.isDonation) {
    const { error: paymentError } = await supabaseAdmin.from("subscription_payments").insert({
      client_id: profileId,
      plan_id: "donation",
      billing_cycle: "monthly",
      amount_cents: amountCents,
      currency,
      status: "paid",
      provider: "paystack",
      provider_reference: reference,
      starts_at: startsAt.toISOString(),
      ends_at: startsAt.toISOString(),
      paid_at: charge.paid_at ?? startsAt.toISOString(),
    });
    if (paymentError) throw paymentError;
    return "donation recorded";
  }

  const endsAt = new Date(startsAt);
  endsAt.setDate(endsAt.getDate() + purchase.durationDays);

  const { error: profileError } = await supabaseAdmin
    .from("profiles")
    .update({
      subscription_plan_id: purchase.planId,
      subscription_billing_cycle: purchase.billingCycle,
      // The profile keeps the USD plan price; the payment row below records
      // what was actually charged.
      subscription_amount_cents: purchase.usdCents,
      subscription_currency: "USD",
      subscription_reference: reference,
      subscription_status: "active",
      subscription_started_at: startsAt.toISOString(),
      subscription_expires_at: endsAt.toISOString(),
      subscription_canceled_at: null,
      updated_at: startsAt.toISOString(),
    })
    .eq("id", profileId);
  if (profileError) throw profileError;

  const { error: paymentError } = await supabaseAdmin.from("subscription_payments").insert({
    client_id: profileId,
    plan_id: purchase.planId,
    billing_cycle: purchase.billingCycle,
    amount_cents: amountCents,
    currency,
    status: "paid",
    provider: "paystack",
    provider_reference: reference,
    starts_at: startsAt.toISOString(),
    ends_at: endsAt.toISOString(),
    paid_at: charge.paid_at ?? startsAt.toISOString(),
  });
  if (paymentError) throw paymentError;

  return "activated";
};

Deno.serve(async (req) => {
  if (req.method !== "POST") return json(405, { message: "Method not allowed" });

  const rawBody = await req.text();
  if (!(await isSignatureValid(rawBody, req.headers.get("x-paystack-signature")))) {
    return json(401, { message: "Invalid signature" });
  }

  let event: { event?: string; data?: PaystackCharge };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return json(400, { message: "Invalid JSON" });
  }

  if (event.event !== "charge.success" || !event.data) {
    return json(200, { received: true });
  }

  try {
    const result = await activateSubscription(event.data);
    console.log(`[paystack-webhook] ${event.data.reference}: ${result}`);
    return json(200, { received: true, result });
  } catch (error) {
    // A 5xx makes Paystack retry the webhook later.
    console.error(`[paystack-webhook] ${event.data.reference}: failed`, error);
    return json(500, { message: "Could not apply payment" });
  }
});

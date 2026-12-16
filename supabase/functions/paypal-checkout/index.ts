// Creates and captures authenticated PayPal orders for client subscriptions.
// Prices and plan access are resolved here, never trusted from the browser.

import { createClient } from "npm:@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const PAYPAL_CLIENT_ID = Deno.env.get("PAYPAL_CLIENT_ID") ?? "";
const PAYPAL_CLIENT_SECRET = Deno.env.get("PAYPAL_CLIENT_SECRET") ?? "";
const paypalEnvSetting = (Deno.env.get("PAYPAL_ENV") ?? "sandbox").trim().toLowerCase();
const PAYPAL_ENV = ["live", "production"].includes(paypalEnvSetting)
  ? "live"
  : ["", "sandbox", "test"].includes(paypalEnvSetting)
    ? "sandbox"
    : null;
const PAYPAL_API_BASE = PAYPAL_ENV === "live"
  ? "https://api-m.paypal.com"
  : "https://api-m.sandbox.paypal.com";

const PLAN_AMOUNTS_CENTS: Record<string, Record<string, number>> = {
  bronze: { monthly: 74900, yearly: 658800 },
  silver: { monthly: 94900, yearly: 898800 },
  gold: { monthly: 164000, yearly: 1738800 },
};
const CUSTOM_PRICE_PER_VIDEO_CENTS = 1000;
const CUSTOM_MIN_VIDEO_COUNT = 30;
const SAMPLE_MIN_VIDEO_COUNT = 1;
const CUSTOM_ACCESS_DURATION_DAYS = 30;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

type Purchase = {
  mode: "subscription" | "custom" | "sample";
  plan_id: string;
  billing_cycle: "monthly" | "yearly";
  video_count?: number;
};

type PendingPayment = {
  id: string;
  client_id: string;
  plan_id: string;
  billing_cycle: "monthly" | "yearly";
  amount_cents: number;
  currency: string;
  status: string;
  provider_reference: string | null;
  starts_at: string | null;
};

const resolvePurchase = (purchase: Purchase) => {
  if (purchase.mode === "subscription") {
    const amountCents = PLAN_AMOUNTS_CENTS[purchase.plan_id]?.[purchase.billing_cycle];
    if (!amountCents) throw new Error("Choose a valid subscription plan and billing cycle.");
    return {
      planId: purchase.plan_id,
      billingCycle: purchase.billing_cycle,
      amountCents,
      durationDays: purchase.billing_cycle === "yearly" ? 365 : 30,
      description: `${purchase.plan_id[0].toUpperCase()}${purchase.plan_id.slice(1)} ${purchase.billing_cycle} plan`,
    };
  }

  if (purchase.mode === "custom" || purchase.mode === "sample") {
    const videoCount = Number(purchase.video_count);
    const minimum = purchase.mode === "custom" ? CUSTOM_MIN_VIDEO_COUNT : SAMPLE_MIN_VIDEO_COUNT;
    if (!Number.isSafeInteger(videoCount) || videoCount < minimum || videoCount > 10000) {
      throw new Error(`Choose between ${minimum} and 10,000 videos.`);
    }
    return {
      planId: "custom",
      billingCycle: "monthly" as const,
      amountCents: videoCount * CUSTOM_PRICE_PER_VIDEO_CENTS,
      durationDays: CUSTOM_ACCESS_DURATION_DAYS,
      description: `${purchase.mode === "sample" ? "Sample" : "Custom"} editing order (${videoCount} videos)`,
    };
  }

  throw new Error("Unsupported PayPal purchase.");
};

const getPayPalAccessToken = async () => {
  if (!PAYPAL_CLIENT_ID || !PAYPAL_CLIENT_SECRET) {
    throw new Error("PayPal server credentials are not configured.");
  }
  if (!PAYPAL_ENV) {
    throw new Error("PAYPAL_ENV must be set to sandbox or live (production is also accepted).");
  }

  const response = await fetch(`${PAYPAL_API_BASE}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${PAYPAL_CLIENT_ID}:${PAYPAL_CLIENT_SECRET}`)}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || typeof data.access_token !== "string") {
    console.error("[paypal-checkout] PayPal OAuth rejected the configured credentials.", {
      environment: PAYPAL_ENV,
      httpStatus: response.status,
      paypalError: typeof data.error === "string" ? data.error : undefined,
      correlationId: typeof data.correlation_id === "string" ? data.correlation_id : undefined,
    });

    if (response.status === 401 || data.error === "invalid_client") {
      const environmentName = PAYPAL_ENV === "live" ? "Live" : "Sandbox";
      throw new Error(`PayPal rejected the ${environmentName} API credentials. Use the client ID and secret from the same ${environmentName} app, then set PAYPAL_ENV=${PAYPAL_ENV}.`);
    }
    throw new Error("PayPal could not authenticate the API request. Check the PayPal credentials and environment in Supabase.");
  }
  return data.access_token as string;
};

const paypalRequest = async (path: string, accessToken: string, init: RequestInit = {}) => {
  const response = await fetch(`${PAYPAL_API_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const issue = Array.isArray(data.details) ? data.details[0]?.description : undefined;
    throw new Error(typeof issue === "string" ? issue : "PayPal could not process this checkout.");
  }
  return data as Record<string, any>;
};

const createOrder = async (admin: ReturnType<typeof createClient>, userId: string, purchase: Purchase) => {
  const details = resolvePurchase(purchase);
  const paymentId = crypto.randomUUID();
  const accessToken = await getPayPalAccessToken();
  const order = await paypalRequest("/v2/checkout/orders", accessToken, {
    method: "POST",
    headers: { "PayPal-Request-Id": paymentId },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [{
        custom_id: paymentId,
        invoice_id: paymentId,
        description: details.description,
        amount: {
          currency_code: "USD",
          value: (details.amountCents / 100).toFixed(2),
        },
      }],
      application_context: {
        brand_name: "Shevify",
        user_action: "PAY_NOW",
        shipping_preference: "NO_SHIPPING",
      },
    }),
  });

  if (typeof order.id !== "string" || order.status !== "CREATED") {
    throw new Error("PayPal did not create a valid order.");
  }

  const { error } = await admin.from("subscription_payments").insert({
    id: paymentId,
    client_id: userId,
    plan_id: details.planId,
    billing_cycle: details.billingCycle,
    amount_cents: details.amountCents,
    currency: "USD",
    status: "pending",
    provider: "paypal",
    provider_reference: order.id,
  });
  if (error) throw new Error("Could not prepare the PayPal payment record.");

  return { orderId: order.id };
};

const dollarsToCents = (value: unknown) => {
  if (typeof value !== "string" || !/^\d+(?:\.\d{1,2})?$/.test(value)) return null;
  const [whole, decimal = ""] = value.split(".");
  return Number(whole) * 100 + Number(decimal.padEnd(2, "0"));
};

const captureOrder = async (admin: ReturnType<typeof createClient>, userId: string, orderId: string) => {
  if (!/^[A-Za-z0-9-]{8,80}$/.test(orderId)) throw new Error("Invalid PayPal order ID.");

  const { data: pending, error: lookupError } = await admin
    .from("subscription_payments")
    .select("id, client_id, plan_id, billing_cycle, amount_cents, currency, status, provider_reference, starts_at")
    .eq("client_id", userId)
    .eq("provider", "paypal")
    .eq("provider_reference", orderId)
    .maybeSingle();
  if (lookupError || !pending) throw new Error("This PayPal order was not found for your account.");
  const payment = pending as PendingPayment;

  if (payment.status === "paid") return { paid: true, planId: payment.plan_id };
  if (payment.status !== "pending") throw new Error("This PayPal order is no longer payable.");

  const accessToken = await getPayPalAccessToken();
  let order: Record<string, any>;
  try {
    order = await paypalRequest(`/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`, accessToken, {
      method: "POST",
      headers: { "PayPal-Request-Id": `capture-${orderId}` },
      body: "{}",
    });
  } catch {
    // A previous capture may have succeeded even when its HTTP response was
    // lost. Read the order before reporting failure so the operation is safe
    // to retry.
    order = await paypalRequest(`/v2/checkout/orders/${encodeURIComponent(orderId)}`, accessToken);
  }

  const unit = order.purchase_units?.[0];
  const capture = unit?.payments?.captures?.find((item: Record<string, any>) => item.status === "COMPLETED");
  const capturedCents = dollarsToCents(capture?.amount?.value);
  if (
    order.status !== "COMPLETED" ||
    unit?.custom_id !== payment.id ||
    !capture ||
    capturedCents !== payment.amount_cents ||
    capture.amount?.currency_code !== payment.currency
  ) {
    throw new Error("PayPal could not confirm the expected payment amount.");
  }

  const paidAt = typeof capture.create_time === "string" ? new Date(capture.create_time) : new Date();
  const startsAt = Number.isNaN(paidAt.getTime()) ? new Date() : paidAt;
  const endsAt = new Date(startsAt);
  const durationDays = payment.plan_id === "custom"
    ? CUSTOM_ACCESS_DURATION_DAYS
    : payment.billing_cycle === "yearly" ? 365 : 30;
  endsAt.setDate(endsAt.getDate() + durationDays);

  const { error: profileError } = await admin.from("profiles").update({
    subscription_plan_id: payment.plan_id,
    subscription_billing_cycle: payment.billing_cycle,
    subscription_amount_cents: payment.amount_cents,
    subscription_currency: payment.currency,
    subscription_reference: orderId,
    subscription_status: "active",
    subscription_started_at: startsAt.toISOString(),
    subscription_expires_at: endsAt.toISOString(),
    subscription_canceled_at: null,
    updated_at: new Date().toISOString(),
  }).eq("id", userId);
  if (profileError) throw new Error("Payment was captured, but account activation needs to be retried.");

  const { data: updatedPayment, error: paymentError } = await admin
    .from("subscription_payments")
    .update({
      status: "paid",
      starts_at: startsAt.toISOString(),
      ends_at: endsAt.toISOString(),
      paid_at: startsAt.toISOString(),
    })
    .eq("id", payment.id)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();
  if (paymentError) throw new Error("Payment was captured, but its invoice needs to be updated.");
  if (!updatedPayment) {
    const { data: latest } = await admin.from("subscription_payments").select("status").eq("id", payment.id).maybeSingle();
    if (latest?.status !== "paid") throw new Error("Payment was captured, but its invoice needs to be updated.");
  }

  return { paid: true, planId: payment.plan_id };
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { message: "Method not allowed" });

  const authorization = req.headers.get("Authorization");
  if (!authorization || !SUPABASE_URL || !SUPABASE_ANON_KEY || !SUPABASE_SERVICE_ROLE_KEY) {
    return json(401, { message: "Sign in to continue with PayPal." });
  }

  try {
    const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: { user }, error: userError } = await userClient.auth.getUser();
    if (userError || !user) return json(401, { message: "Your session has expired. Sign in again." });

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: profile, error: profileError } = await admin
      .from("profiles")
      .select("id, role")
      .eq("id", user.id)
      .maybeSingle();
    if (profileError || profile?.role !== "client") return json(403, { message: "PayPal checkout is available to client accounts." });

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return json(400, { message: "Invalid checkout request." });

    if (body.action === "create") {
      if (!body.purchase || typeof body.purchase !== "object") return json(400, { message: "Choose a plan before paying." });
      return json(200, await createOrder(admin, user.id, body.purchase as Purchase));
    }
    if (body.action === "capture" && typeof body.orderId === "string") {
      return json(200, await captureOrder(admin, user.id, body.orderId));
    }
    return json(400, { message: "Unsupported checkout request." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "PayPal checkout failed.";
    console.error("[paypal-checkout]", message);
    return json(400, { message });
  }
});

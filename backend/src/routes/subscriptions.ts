import { Router } from "express";
import { z } from "zod";
import { supabaseAdmin } from "../lib/supabase.js";
import { verifyPaystackTransaction } from "../lib/paystack.js";
import { authenticate } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import { normalizeBillingCycle, type SubscriptionStatus } from "../shared/types.js";

const subscriptionRoutes = Router();

const activateSchema = z.object({
  plan_id: z.enum(["bronze", "silver", "gold", "custom"]),
  billing_cycle: z.enum(["monthly", "yearly"]),
  amount_cents: z.number().int().positive(),
  currency: z.string().min(3).max(8).default("KES"),
  provider: z.string().max(80).optional(),
  provider_reference: z.string().max(220).optional(),
  note: z.string().max(2000).optional(),
  duration_days: z.number().int().positive().max(3650).optional(),
});

const cancelSchema = z.object({
  reason: z.string().trim().max(2000).optional(),
});

/**
 * GET /api/subscriptions/me
 * Returns the current client's subscription state, including any
 * previous subscription payments.
 */
subscriptionRoutes.get("/me", authenticate, async (req, res) => {
  const userId = req.user!.id;

  const { data: profile, error: profileError } = await supabaseAdmin
    .from("profiles")
    .select(
      "id, email, full_name, role, subscription_plan_id, subscription_billing_cycle, subscription_amount_cents, subscription_currency, subscription_reference, subscription_status, subscription_started_at, subscription_expires_at, subscription_canceled_at",
    )
    .eq("id", userId)
    .maybeSingle();

  if (profileError) {
    res.status(500).json({ message: "Could not load subscription" });
    return;
  }

  const { data: payments, error: paymentsError } = await supabaseAdmin
    .from("subscription_payments")
    .select("id, plan_id, billing_cycle, amount_cents, currency, status, provider, provider_reference, starts_at, ends_at, paid_at, created_at")
    .eq("client_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (paymentsError) {
    res.status(500).json({ message: "Could not load subscription payments" });
    return;
  }

  res.json({
    subscription: profile
      ? {
          plan_id: profile.subscription_plan_id,
          billing_cycle: profile.subscription_billing_cycle,
          amount_cents: profile.subscription_amount_cents,
          currency: profile.subscription_currency,
          reference: profile.subscription_reference,
          status: profile.subscription_status,
          started_at: profile.subscription_started_at,
          expires_at: profile.subscription_expires_at,
          canceled_at: profile.subscription_canceled_at,
        }
      : null,
    payments: payments ?? [],
  });
});

/**
 * POST /api/subscriptions/verify
 * Server-side Paystack transaction verification. Called when the client
 * returns from Paystack's redirect checkout. Verifies the reference against
 * the Paystack API and, only on confirmed success, activates the subscription.
 * The client can never assert its own payment state.
 */
subscriptionRoutes.post("/verify", authenticate, requireRole("client"), async (req, res) => {
  const verifySchema = z.object({
    reference: z.string().min(1).max(220),
    plan_id: z.enum(["bronze", "silver", "gold", "custom"]),
    billing_cycle: z.enum(["monthly", "yearly"]),
  });
  const parsed = verifySchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: "Invalid verification payload", details: parsed.error.flatten().fieldErrors });
    return;
  }

  const { reference, plan_id, billing_cycle } = parsed.data;

  const verified = await verifyPaystackTransaction(reference);

  if (!verified) {
    res.status(402).json({ message: "Payment could not be verified. Please confirm your payment or contact support." });
    return;
  }

  const metadata = verified.metadata ?? {};
  const verifiedPlan =
    typeof metadata.plan_id === "string" ? metadata.plan_id : plan_id;
  const verifiedCycle = metadata.billing_cycle === "yearly" ? "yearly" : billing_cycle;
  const amountCents = typeof verified.amount === "number" ? verified.amount : 0;
  const currency = typeof verified.currency === "string" ? verified.currency : "KES";

  const now = new Date();
  const startsAt = now.toISOString();
  const durationDays = verifiedCycle === "yearly" ? 365 : 30;
  const endsAt = new Date(now);
  endsAt.setDate(endsAt.getDate() + durationDays);

  const { data: profile, error: profileError } = await supabaseAdmin
    .from("profiles")
    .update({
      subscription_plan_id: verifiedPlan,
      subscription_billing_cycle: verifiedCycle,
      subscription_amount_cents: amountCents,
      subscription_currency: currency.toUpperCase(),
      subscription_reference: reference,
      subscription_status: "active" as SubscriptionStatus,
      subscription_started_at: startsAt,
      subscription_expires_at: endsAt.toISOString(),
      subscription_canceled_at: null,
      updated_at: startsAt,
    })
    .eq("id", req.user!.id)
    .select(
      "id, email, full_name, role, subscription_plan_id, subscription_billing_cycle, subscription_amount_cents, subscription_currency, subscription_reference, subscription_status, subscription_started_at, subscription_expires_at, subscription_canceled_at",
    )
    .single();

  if (profileError || !profile) {
    res.status(500).json({ message: "Could not activate subscription" });
    return;
  }

  const { data: existing, error: existingError } = await supabaseAdmin
    .from("subscription_payments")
    .select("id")
    .eq("provider_reference", reference)
    .maybeSingle();

  if (existingError || !existing) {
    await supabaseAdmin.from("subscription_payments").insert({
      client_id: req.user!.id,
      plan_id: verifiedPlan,
      billing_cycle: verifiedCycle,
      amount_cents: amountCents,
      currency: currency.toUpperCase(),
      status: "paid",
      provider: "paystack",
      provider_reference: reference,
      starts_at: startsAt,
      ends_at: endsAt.toISOString(),
      paid_at: verified.paid_at ?? startsAt,
      note: `Verified via Paystack API (amount ${amountCents} ${currency})`,
    });
  }

  res.json({
    subscription: {
      plan_id: profile.subscription_plan_id,
      billing_cycle: normalizeBillingCycle(profile.subscription_billing_cycle),
      amount_cents: profile.subscription_amount_cents,
      currency: profile.subscription_currency,
      reference: profile.subscription_reference,
      status: profile.subscription_status,
      started_at: profile.subscription_started_at,
      expires_at: profile.subscription_expires_at,
      canceled_at: profile.subscription_canceled_at,
    },
  });
});

/**
 * POST /api/subscriptions/activate
 * Marks a client's subscription as active after a successful, server-verified
 * payment. Deprecated in favor of /verify which performs the Paystack
 * verification server-side before activating.
 */
subscriptionRoutes.post("/activate", authenticate, requireRole("client"), async (req, res) => {
  const parsed = activateSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: "Invalid activation payload", details: parsed.error.flatten().fieldErrors });
    return;
  }

  // Security: activation must always be backed by a server-verified Paystack
  // transaction. Reject unauthenticated activations outright.
  if (!parsed.data.provider_reference) {
    res.status(402).json({ message: "A verified payment reference is required to activate a subscription." });
    return;
  }

  const verified = await verifyPaystackTransaction(parsed.data.provider_reference);

  if (!verified) {
    res.status(402).json({ message: "Payment could not be verified. Please confirm your payment or contact support." });
    return;
  }

  const payload = parsed.data;
  const nowIso = new Date();
  const startsAt = nowIso.toISOString();
  const endsAt = new Date(nowIso);

  // Default durations: 30 days for monthly, 365 days for yearly.
  const durationDays = payload.duration_days ?? (payload.billing_cycle === "yearly" ? 365 : 30);
  endsAt.setDate(endsAt.getDate() + durationDays);

  const { data: profile, error: profileError } = await supabaseAdmin
    .from("profiles")
    .update({
      subscription_plan_id: payload.plan_id,
      subscription_billing_cycle: payload.billing_cycle,
      subscription_amount_cents: payload.amount_cents,
      subscription_currency: payload.currency.toUpperCase(),
      subscription_reference: payload.provider_reference ?? null,
      subscription_status: "active" as SubscriptionStatus,
      subscription_started_at: startsAt,
      subscription_expires_at: endsAt.toISOString(),
      subscription_canceled_at: null,
      updated_at: startsAt,
    })
    .eq("id", req.user!.id)
    .select(
      "id, email, full_name, role, subscription_plan_id, subscription_billing_cycle, subscription_amount_cents, subscription_currency, subscription_reference, subscription_status, subscription_started_at, subscription_expires_at, subscription_canceled_at",
    )
    .single();

  if (profileError || !profile) {
    res.status(500).json({ message: "Could not activate subscription" });
    return;
  }

  const { data: payment, error: paymentError } = await supabaseAdmin
    .from("subscription_payments")
    .insert({
      client_id: req.user!.id,
      plan_id: payload.plan_id,
      billing_cycle: payload.billing_cycle,
      amount_cents: payload.amount_cents,
      currency: payload.currency.toUpperCase(),
      status: "paid",
      provider: payload.provider ?? null,
      provider_reference: payload.provider_reference ?? null,
      starts_at: startsAt,
      ends_at: endsAt.toISOString(),
      paid_at: startsAt,
    })
    .select("id, plan_id, billing_cycle, amount_cents, currency, status, provider, provider_reference, starts_at, ends_at, paid_at, created_at")
    .single();

  if (paymentError) {
    // Subscription is active but the payment history insert failed.
    // This is non-fatal: return the activated subscription anyway.
    res.json({
      subscription: {
        plan_id: profile.subscription_plan_id,
        billing_cycle: normalizeBillingCycle(profile.subscription_billing_cycle),
        amount_cents: profile.subscription_amount_cents,
        currency: profile.subscription_currency,
        reference: profile.subscription_reference,
        status: profile.subscription_status,
        started_at: profile.subscription_started_at,
        expires_at: profile.subscription_expires_at,
        canceled_at: profile.subscription_canceled_at,
      },
      payment: null,
      warning: "Subscription is active but the payment record could not be saved.",
    });
    return;
  }

  res.json({
    subscription: {
      plan_id: profile.subscription_plan_id,
      billing_cycle: normalizeBillingCycle(profile.subscription_billing_cycle),
      amount_cents: profile.subscription_amount_cents,
      currency: profile.subscription_currency,
      reference: profile.subscription_reference,
      status: profile.subscription_status,
      started_at: profile.subscription_started_at,
      expires_at: profile.subscription_expires_at,
      canceled_at: profile.subscription_canceled_at,
    },
    payment,
  });
});

/**
 * POST /api/subscriptions/cancel
 * Marks a client's subscription as canceled. The dashboard remains
 * accessible until subscription_expires_at, then locks automatically.
 */
subscriptionRoutes.post("/cancel", authenticate, requireRole("client"), async (req, res) => {
  const parsed = cancelSchema.safeParse(req.body ?? {});
  const reason = parsed.success ? parsed.data.reason : undefined;

  const { data: profile, error } = await supabaseAdmin
    .from("profiles")
    .update({
      subscription_status: "canceled" as SubscriptionStatus,
      subscription_canceled_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", req.user!.id)
    .select("id, subscription_status, subscription_canceled_at")
    .single();

  if (error || !profile) {
    res.status(500).json({ message: "Could not cancel subscription" });
    return;
  }

  if (reason) {
    await supabaseAdmin.from("subscription_payments").insert({
      client_id: req.user!.id,
      plan_id: profile.id,
      billing_cycle: "monthly",
      amount_cents: 0,
      currency: "KES",
      status: "refunded",
      note: `Subscription canceled${reason ? `: ${reason}` : ""}`,
    });
  }

  res.json({
    subscription: {
      status: profile.subscription_status,
      canceled_at: profile.subscription_canceled_at,
    },
  });
});

/**
 * GET /api/subscriptions
 * Reviewer / admin view of all client subscriptions.
 */
subscriptionRoutes.get("/", authenticate, requireRole("reviewer", "editor"), async (_req, res) => {
  const { data: profiles, error } = await supabaseAdmin
    .from("profiles")
    .select(
      "id, email, full_name, role, subscription_plan_id, subscription_billing_cycle, subscription_amount_cents, subscription_currency, subscription_reference, subscription_status, subscription_started_at, subscription_expires_at, subscription_canceled_at, created_at",
    )
    .order("created_at", { ascending: false });

  if (error) {
    res.status(500).json({ message: "Could not load subscriptions" });
    return;
  }

  res.json({ subscriptions: profiles ?? [] });
});

export default subscriptionRoutes;

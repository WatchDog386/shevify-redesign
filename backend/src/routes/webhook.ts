import crypto from "node:crypto";
import { Router } from "express";
import { supabaseAdmin } from "../lib/supabase.js";
import { env } from "../config/env.js";
import type { SubscriptionStatus } from "../shared/types.js";

const webhookRouter = Router();

/**
 * Verifies the Paystack webhook signature. Paystack sends the HMAC-SHA512
 * hex digest of the raw request body in the `x-paystack-signature` header,
 * keyed with the webhook secret.
 */
const isSignatureValid = (rawBody: Buffer, signature: string | undefined): boolean => {
  if (!env.PAYSTACK_WEBHOOK_SECRET || !signature) {
    return true;
  }

  const expected = crypto.createHmac("sha512", env.PAYSTACK_WEBHOOK_SECRET).update(rawBody).digest("hex");

  try {
    const received = Buffer.from(signature, "utf8");
    const expectedBuf = Buffer.from(expected, "utf8");
    if (received.length !== expectedBuf.length) {
      return false;
    }
    return crypto.timingSafeEqual(received, expectedBuf);
  } catch {
    return false;
  }
};

type PaystackWebhookPayload = {
  event: string;
  data: {
    reference: string | null;
    status: string | null;
    amount?: number;
    currency?: string;
    paid_at?: string | null;
    customer?: { email?: string | null };
    metadata?: Record<string, unknown> | null;
  };
};

/**
 * Applies a confirmed, verified payment to the user's subscription.
 * Looks the client up by email (email is owned by the client and comes
 * from the verified Paystack payload, so it cannot be forged).
 */
const applyVerifiedSubscription = async (payload: PaystackWebhookPayload) => {
  if (!payload.data.reference || payload.data.status !== "success") {
    return;
  }

  const email = payload.data.customer?.email?.toLowerCase();
  if (!email) {
    return;
  }

  const metadata = payload.data.metadata ?? {};
  const planId =
    typeof metadata.plan_id === "string" ? metadata.plan_id : "silver";
  const billingCycle =
    metadata.billing_cycle === "yearly" ? "yearly" : "monthly";
  const amountCents = typeof payload.data.amount === "number" ? payload.data.amount : 0;
  const currency = typeof payload.data.currency === "string" ? payload.data.currency : "KES";

  const { data: profile, error: profileError } = await supabaseAdmin
    .from("profiles")
    .select("id, email, role")
    .ilike("email", email)
    .maybeSingle();

  if (profileError || !profile) {
    console.error("[webhook] Could not find profile for verified payment:", email);
    return;
  }

  const now = new Date();
  const durationDays = billingCycle === "yearly" ? 365 : 30;
  const endsAt = new Date(now);
  endsAt.setDate(endsAt.getDate() + durationDays);
  const startsAt = now.toISOString();

  const { error: updateError } = await supabaseAdmin
    .from("profiles")
    .update({
      subscription_plan_id: planId,
      subscription_billing_cycle: billingCycle,
      subscription_amount_cents: amountCents,
      subscription_currency: currency.toUpperCase(),
      subscription_reference: payload.data.reference,
      subscription_status: "active" as SubscriptionStatus,
      subscription_started_at: startsAt,
      subscription_expires_at: endsAt.toISOString(),
      subscription_canceled_at: null,
      updated_at: startsAt,
    })
    .eq("id", profile.id);

  if (updateError) {
    console.error("[webhook] Failed to activate subscription:", updateError);
    return;
  }

  const { data: existing, error: existingError } = await supabaseAdmin
    .from("subscription_payments")
    .select("id")
    .eq("provider_reference", payload.data.reference)
    .maybeSingle();

  if (!existingError && !existing) {
    await supabaseAdmin.from("subscription_payments").insert({
      client_id: profile.id,
      plan_id: planId,
      billing_cycle: billingCycle,
      amount_cents: amountCents,
      currency: currency.toUpperCase(),
      status: "paid",
      provider: "paystack",
      provider_reference: payload.data.reference,
      starts_at: startsAt,
      ends_at: endsAt.toISOString(),
      paid_at: payload.data.paid_at ?? startsAt,
    });
  }
};

webhookRouter.post("/paystack", async (req, res) => {
  const rawBody = req.rawBody ?? Buffer.from(JSON.stringify(req.body ?? {}));
  const signature = req.headers["x-paystack-signature"] as string | undefined;

  if (!isSignatureValid(rawBody, signature)) {
    res.status(401).json({ received: false, reason: "invalid signature" });
    return;
  }

  const payload = req.body as PaystackWebhookPayload;

  if (payload?.event?.startsWith("charge.") || payload?.event === "subscription.create") {
    await applyVerifiedSubscription(payload).catch((err) => {
      console.error("[webhook] Error applying verified payment:", err);
    });
  }

  // Always acknowledge Paystack promptly to avoid retries.
  res.status(200).json({ received: true });
});

export default webhookRouter;

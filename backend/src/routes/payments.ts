import { Router } from "express";
import { z } from "zod";
import { env } from "../config/env.js";
import { supabaseAdmin } from "../lib/supabase.js";
import { initializePaystackTransaction } from "../lib/paystack.js";
import { authenticate } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";

const paymentRoutes = Router();

const initializeSchema = z.object({
  email: z.string().email("A valid customer email is required."),
  amount: z
    .number()
    .int("Amount must be an integer in the smallest currency unit (cents).")
    .positive("Amount must be greater than zero."),
  currency: z
    .string()
    .trim()
    .min(3)
    .max(8)
    .default("USD")
    .transform((currency) => currency.toUpperCase()),
  plan: z.string().trim().regex(/^PLN_/, "Plan must be a valid Paystack plan code (PLN_...).").optional(),
  reference: z.string().trim().min(1).max(220).optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

const createPaymentSchema = z.object({
  request_id: z.string().uuid(),
  amount_cents: z.number().int().positive(),
  currency: z.string().min(3).max(8).default("USD"),
  provider: z.string().max(80).optional(),
  provider_reference: z.string().max(220).optional(),
  note: z.string().max(2000).optional(),
});

const updatePaymentStatusSchema = z.object({
  status: z.enum(["pending", "paid", "failed", "refunded"]),
  provider_reference: z.string().max(220).optional(),
  note: z.string().max(2000).optional(),
});

/**
 * POST /api/payments/initialize
 * Creates a Paystack transaction server-side (with the secret key) and
 * returns an `access_code` for the inline SDK.
 *
 * This is intentionally public (the customer is usually at checkout when
 * this is called, possibly before sign-in). It is equivalent to Paystack's
 * own public initialize endpoint, except it runs through our server so the
 * real Paystack error message survives and the inline iframe never has to
 * call `checkout/request_inline` (which rejects valid requests with a bare
 * 400). The authoritative success check still happens server-side later via
 * the webhook / verification endpoints.
 */
paymentRoutes.post("/initialize", async (req, res) => {
  const parsed = initializeSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: "Invalid initialization payload", details: parsed.error.flatten().fieldErrors });
    return;
  }

  if (!env.PAYSTACK_SECRET_KEY) {
    res.status(500).json({ message: "Paystack is not configured on the server. Set PAYSTACK_SECRET_KEY in the backend environment." });
    return;
  }

  const payload = parsed.data;

  const initialized = await initializePaystackTransaction({
    email: payload.email,
    amount: payload.amount,
    currency: payload.currency,
    plan: payload.plan,
    reference: payload.reference,
    metadata: payload.metadata,
  });

  if (!initialized.status || !initialized.data?.access_code) {
    res.status(400).json({ message: initialized.message || "Paystack could not initialize this transaction." });
    return;
  }

  res.json({
    message: initialized.message,
    reference: initialized.data.reference,
    access_code: initialized.data.access_code,
    authorization_url: initialized.data.authorization_url,
  });
});

paymentRoutes.get("/", authenticate, async (req, res) => {
  const userId = req.user!.id;
  const role = req.profile?.role;

  if (!role) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  let paymentRows: Array<{
    id: string;
    request_id: string;
    client_id: string;
    amount_cents: number;
    currency: string;
    status: string;
    provider: string | null;
    provider_reference: string | null;
    note: string | null;
    reviewed_by: string | null;
    paid_at: string | null;
    created_at: string;
    updated_at: string;
  }> = [];

  if (role === "client") {
    const { data, error } = await supabaseAdmin
      .from("payments")
      .select("id, request_id, client_id, amount_cents, currency, status, provider, provider_reference, note, reviewed_by, paid_at, created_at, updated_at")
      .eq("client_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      res.status(500).json({ message: "Could not load payments" });
      return;
    }

    paymentRows = data ?? [];
  } else if (role === "reviewer") {
    const { data, error } = await supabaseAdmin
      .from("payments")
      .select("id, request_id, client_id, amount_cents, currency, status, provider, provider_reference, note, reviewed_by, paid_at, created_at, updated_at")
      .order("created_at", { ascending: false })
      .limit(300);

    if (error) {
      res.status(500).json({ message: "Could not load payments" });
      return;
    }

    paymentRows = data ?? [];
  } else {
    const { data: requestRows, error: requestError } = await supabaseAdmin
      .from("video_requests")
      .select("id")
      .eq("editor_id", userId);

    if (requestError) {
      res.status(500).json({ message: "Could not load editor assignments" });
      return;
    }

    const requestIds = (requestRows ?? []).map((row) => row.id);

    if (requestIds.length === 0) {
      res.json({ payments: [] });
      return;
    }

    const { data, error } = await supabaseAdmin
      .from("payments")
      .select("id, request_id, client_id, amount_cents, currency, status, provider, provider_reference, note, reviewed_by, paid_at, created_at, updated_at")
      .in("request_id", requestIds)
      .order("created_at", { ascending: false });

    if (error) {
      res.status(500).json({ message: "Could not load payments" });
      return;
    }

    paymentRows = data ?? [];
  }

  const requestIds = Array.from(new Set(paymentRows.map((payment) => payment.request_id)));
  const clientIds = Array.from(new Set(paymentRows.map((payment) => payment.client_id)));

  const [{ data: requestRows }, { data: clientRows }] = await Promise.all([
    requestIds.length
      ? supabaseAdmin.from("video_requests").select("id, title, status").in("id", requestIds)
      : Promise.resolve({ data: [] as Array<{ id: string; title: string; status: string }> }),
    clientIds.length
      ? supabaseAdmin.from("profiles").select("id, full_name").in("id", clientIds)
      : Promise.resolve({ data: [] as Array<{ id: string; full_name: string | null }> }),
  ]);

  const requestById = new Map((requestRows ?? []).map((request) => [request.id, request]));
  const clientNameById = new Map((clientRows ?? []).map((profile) => [profile.id, profile.full_name ?? "Client"]));

  res.json({
    payments: paymentRows.map((payment) => ({
      ...payment,
      request_title: requestById.get(payment.request_id)?.title ?? "Request",
      request_status: requestById.get(payment.request_id)?.status ?? "unknown",
      client_name: clientNameById.get(payment.client_id) ?? "Client",
    })),
  });
});

paymentRoutes.post("/", authenticate, requireRole("client"), async (req, res) => {
  const parsed = createPaymentSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: "Invalid payment payload", details: parsed.error.flatten().fieldErrors });
    return;
  }

  const payload = parsed.data;

  const { data: requestRow, error: requestError } = await supabaseAdmin
    .from("video_requests")
    .select("id, client_id")
    .eq("id", payload.request_id)
    .maybeSingle();

  if (requestError || !requestRow) {
    res.status(404).json({ message: "Request not found" });
    return;
  }

  if (requestRow.client_id !== req.user!.id) {
    res.status(403).json({ message: "Not allowed to create payment for this request" });
    return;
  }

  const { data, error } = await supabaseAdmin
    .from("payments")
    .insert({
      request_id: payload.request_id,
      client_id: req.user!.id,
      amount_cents: payload.amount_cents,
      currency: payload.currency.toUpperCase(),
      status: "pending",
      provider: payload.provider ?? null,
      provider_reference: payload.provider_reference ?? null,
      note: payload.note ?? null,
    })
    .select("id, request_id, client_id, amount_cents, currency, status, provider, provider_reference, note, reviewed_by, paid_at, created_at, updated_at")
    .single();

  if (error || !data) {
    res.status(500).json({ message: "Could not create payment" });
    return;
  }

  res.status(201).json({ payment: data });
});

paymentRoutes.patch("/:paymentId/status", authenticate, requireRole("reviewer"), async (req, res) => {
  const parsed = updatePaymentStatusSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: "Invalid payment status payload", details: parsed.error.flatten().fieldErrors });
    return;
  }

  const { paymentId } = req.params;
  const status = parsed.data.status;

  const { data, error } = await supabaseAdmin
    .from("payments")
    .update({
      status,
      reviewed_by: req.user!.id,
      paid_at: status === "paid" ? new Date().toISOString() : null,
      provider_reference: parsed.data.provider_reference ?? null,
      note: parsed.data.note ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", paymentId)
    .select("id, request_id, client_id, amount_cents, currency, status, provider, provider_reference, note, reviewed_by, paid_at, created_at, updated_at")
    .single();

  if (error || !data) {
    res.status(404).json({ message: "Payment not found or update failed" });
    return;
  }

  res.json({ payment: data });
});

export default paymentRoutes;

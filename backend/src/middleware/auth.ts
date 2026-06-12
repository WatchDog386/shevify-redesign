import type { RequestHandler } from "express";
import { supabaseAdmin, supabaseAuthClient } from "../lib/supabase.js";
import {
  normalizeBillingCycle,
  normalizeRole,
  normalizeSubscriptionStatus,
  type UserProfile,
} from "../shared/types.js";

const unauthorized = (message: string) => ({ status: 401 as const, message });

const isMissingSuspendedColumnError = (error: unknown): boolean => {
  if (!error || typeof error !== "object") {
    return false;
  }

  const candidate = error as { code?: unknown; message?: unknown; details?: unknown };
  const code = typeof candidate.code === "string" ? candidate.code : "";
  const message = `${typeof candidate.message === "string" ? candidate.message : ""} ${typeof candidate.details === "string" ? candidate.details : ""}`.toLowerCase();

  return code === "42703" || code === "PGRST204" || message.includes("is_suspended");
};

const isMissingSubscriptionColumnError = (error: unknown): boolean => {
  if (!error || typeof error !== "object") {
    return false;
  }

  const candidate = error as { code?: unknown; message?: unknown; details?: unknown };
  const code = typeof candidate.code === "string" ? candidate.code : "";
  const message = `${typeof candidate.message === "string" ? candidate.message : ""} ${typeof candidate.details === "string" ? candidate.details : ""}`.toLowerCase();

  return (
    code === "42703" ||
    code === "PGRST204" ||
    message.includes("subscription_plan_id") ||
    message.includes("subscription_status") ||
    message.includes("subscription_billing_cycle") ||
    message.includes("subscription_started_at") ||
    message.includes("subscription_expires_at")
  );
};

type ProfileRow = {
  id: string;
  email: string | null;
  full_name: string | null;
  role: string;
  is_suspended?: unknown;
  subscription_plan_id?: string | null;
  subscription_billing_cycle?: string | null;
  subscription_amount_cents?: number | null;
  subscription_currency?: string | null;
  subscription_reference?: string | null;
  subscription_status?: string | null;
  subscription_started_at?: string | null;
  subscription_expires_at?: string | null;
  subscription_canceled_at?: string | null;
};

const toProfileModel = (profileRow: ProfileRow): UserProfile => ({
  id: profileRow.id,
  email: profileRow.email,
  full_name: profileRow.full_name,
  role: normalizeRole(profileRow.role),
  is_suspended: Boolean(profileRow.is_suspended),
  subscription_plan_id: profileRow.subscription_plan_id ?? null,
  subscription_billing_cycle: normalizeBillingCycle(profileRow.subscription_billing_cycle),
  subscription_amount_cents:
    typeof profileRow.subscription_amount_cents === "number" ? profileRow.subscription_amount_cents : null,
  subscription_currency: profileRow.subscription_currency ?? null,
  subscription_reference: profileRow.subscription_reference ?? null,
  subscription_status: normalizeSubscriptionStatus(profileRow.subscription_status),
  subscription_started_at: profileRow.subscription_started_at ?? null,
  subscription_expires_at: profileRow.subscription_expires_at ?? null,
  subscription_canceled_at: profileRow.subscription_canceled_at ?? null,
});

export const authenticate: RequestHandler = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    const error = unauthorized("Missing Bearer token");
    res.status(error.status).json({ message: error.message });
    return;
  }

  const accessToken = authHeader.slice(7);
  const { data, error } = await supabaseAuthClient.auth.getUser(accessToken);

  if (error || !data.user) {
    const authError = unauthorized("Invalid or expired access token");
    res.status(authError.status).json({ message: authError.message });
    return;
  }

  const user = data.user;

  // Try to load the full profile with subscription fields. If the
  // subscription columns don't exist yet (older deployments) we retry
  // without them so the rest of the app still works.
  let profileResult = await supabaseAdmin
    .from("profiles")
    .select(
      "id, email, full_name, role, is_suspended, subscription_plan_id, subscription_billing_cycle, subscription_amount_cents, subscription_currency, subscription_reference, subscription_status, subscription_started_at, subscription_expires_at, subscription_canceled_at",
    )
    .eq("id", user.id)
    .maybeSingle();

  if (profileResult.error && isMissingSubscriptionColumnError(profileResult.error)) {
    profileResult = await supabaseAdmin
      .from("profiles")
      .select("id, email, full_name, role, is_suspended")
      .eq("id", user.id)
      .maybeSingle();
  }

  let profileRow: ProfileRow | null = (profileResult.data as ProfileRow | null) ?? null;
  let profileError = profileResult.error;

  if (profileError && isMissingSuspendedColumnError(profileError)) {
    const fallbackProfileResult = await supabaseAdmin
      .from("profiles")
      .select("id, email, full_name, role")
      .eq("id", user.id)
      .maybeSingle();

    profileRow = (fallbackProfileResult.data as ProfileRow | null) ?? null;
    profileError = fallbackProfileResult.error;
  }

  if (profileError) {
    const withCode = profileError as { code?: string };

    if (withCode.code !== "PGRST116") {
      res.status(500).json({ message: "Could not load user profile" });
      return;
    }
  }

  let profile: UserProfile | null = profileRow ? toProfileModel(profileRow) : null;

  if (!profile) {
    const fallbackRole = normalizeRole(user.user_metadata?.role);
    const fallbackName =
      typeof user.user_metadata?.full_name === "string"
        ? user.user_metadata.full_name
        : typeof user.user_metadata?.name === "string"
          ? user.user_metadata.name
          : null;

    const insertPayload = {
      id: user.id,
      email: user.email ?? null,
      full_name: fallbackName,
      role: fallbackRole,
      is_suspended: false,
      subscription_status: "inactive",
    };

    let insertWithAll = await supabaseAdmin
      .from("profiles")
      .upsert(insertPayload, { onConflict: "id" })
      .select(
        "id, email, full_name, role, is_suspended, subscription_plan_id, subscription_billing_cycle, subscription_amount_cents, subscription_currency, subscription_reference, subscription_status, subscription_started_at, subscription_expires_at, subscription_canceled_at",
      )
      .single();

    let insertedProfile: ProfileRow | null = (insertWithAll.data as ProfileRow | null) ?? null;
    let profileInsertError = insertWithAll.error;

    if (profileInsertError && isMissingSubscriptionColumnError(profileInsertError)) {
      const fallbackInsert = await supabaseAdmin
        .from("profiles")
        .upsert(
          {
            id: user.id,
            email: user.email ?? null,
            full_name: fallbackName,
            role: fallbackRole,
            is_suspended: false,
          },
          { onConflict: "id" },
        )
        .select("id, email, full_name, role, is_suspended")
        .single();

      insertedProfile = (fallbackInsert.data as ProfileRow | null) ?? null;
      profileInsertError = fallbackInsert.error;
    }

    if (profileInsertError && isMissingSuspendedColumnError(profileInsertError)) {
      const minimalInsert = await supabaseAdmin
        .from("profiles")
        .upsert(
          {
            id: user.id,
            email: user.email ?? null,
            full_name: fallbackName,
            role: fallbackRole,
          },
          { onConflict: "id" },
        )
        .select("id, email, full_name, role")
        .single();

      insertedProfile = (minimalInsert.data as ProfileRow | null) ?? null;
      profileInsertError = minimalInsert.error;
    }

    if (profileInsertError || !insertedProfile) {
      res.status(500).json({ message: "Could not initialize user profile" });
      return;
    }

    profile = toProfileModel(insertedProfile);
  }

  if (profile.is_suspended) {
    res.status(403).json({ message: "This account is suspended. Contact your reviewer." });
    return;
  }

  req.accessToken = accessToken;
  req.user = user;
  req.profile = profile;

  next();
};

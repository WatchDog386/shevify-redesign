import type { RequestHandler } from "express";
import { supabaseAdmin, supabaseAuthClient } from "../lib/supabase.js";
import { normalizeRole, type UserProfile } from "../shared/types.js";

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
  const profileResult = await supabaseAdmin
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  let profileRow: {
    id: string;
    email: string | null;
    full_name: string | null;
    role: string;
    is_suspended?: unknown;
  } | null = profileResult.data as {
    id: string;
    email: string | null;
    full_name: string | null;
    role: string;
    is_suspended?: unknown;
  } | null;
  let profileError = profileResult.error;

  if (profileError && isMissingSuspendedColumnError(profileError)) {
    const fallbackProfileResult = await supabaseAdmin
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    profileRow = fallbackProfileResult.data as {
      id: string;
      email: string | null;
      full_name: string | null;
      role: string;
      is_suspended?: unknown;
    } | null;
    profileError = fallbackProfileResult.error;
  }

  if (profileError) {
    const withCode = profileError as { code?: string };

    if (withCode.code !== "PGRST116") {
      res.status(500).json({ message: "Could not load user profile" });
      return;
    }
  }

  let profile: UserProfile | null = null;

  if (profileRow) {
    profile = {
      id: profileRow.id,
      email: profileRow.email,
      full_name: profileRow.full_name,
      role: normalizeRole(profileRow.role),
      is_suspended: Boolean((profileRow as { is_suspended?: unknown }).is_suspended),
    };
  }

  if (!profile) {
    const fallbackRole = normalizeRole(user.user_metadata?.role);
    const fallbackName =
      typeof user.user_metadata?.full_name === "string"
        ? user.user_metadata.full_name
        : typeof user.user_metadata?.name === "string"
          ? user.user_metadata.name
          : null;

    const insertWithSuspension = await supabaseAdmin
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
      .select("*")
      .single();

    let insertedProfile: {
      id: string;
      email: string | null;
      full_name: string | null;
      role: string;
      is_suspended?: unknown;
    } | null = insertWithSuspension.data as {
      id: string;
      email: string | null;
      full_name: string | null;
      role: string;
      is_suspended?: unknown;
    } | null;
    let profileInsertError = insertWithSuspension.error;

    if (profileInsertError && isMissingSuspendedColumnError(profileInsertError)) {
      const fallbackInsert = await supabaseAdmin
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
        .select("*")
        .single();

      insertedProfile = fallbackInsert.data as {
        id: string;
        email: string | null;
        full_name: string | null;
        role: string;
        is_suspended?: unknown;
      } | null;
      profileInsertError = fallbackInsert.error;
    }

    if (profileInsertError || !insertedProfile) {
      res.status(500).json({ message: "Could not initialize user profile" });
      return;
    }

    profile = {
      id: insertedProfile.id,
      email: insertedProfile.email,
      full_name: insertedProfile.full_name,
      role: normalizeRole(insertedProfile.role),
      is_suspended: Boolean((insertedProfile as { is_suspended?: unknown }).is_suspended),
    };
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

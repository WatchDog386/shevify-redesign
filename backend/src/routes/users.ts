import { Router } from "express";
import { z } from "zod";
import { supabaseAdmin } from "../lib/supabase.js";
import { authenticate } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";

const userRoutes = Router();

const createUserSchema = z.object({
  email: z.string().email(),
  full_name: z.string().min(2).max(140),
  role: z.enum(["client", "reviewer", "editor"]),
  password: z.string().min(8).max(100),
});

const setSuspensionSchema = z.object({
  suspended: z.boolean(),
});

const isMissingSuspendedColumnError = (error: unknown): boolean => {
  if (!error || typeof error !== "object") {
    return false;
  }

  const candidate = error as { code?: unknown; message?: unknown; details?: unknown };
  const code = typeof candidate.code === "string" ? candidate.code : "";
  const message = `${typeof candidate.message === "string" ? candidate.message : ""} ${typeof candidate.details === "string" ? candidate.details : ""}`.toLowerCase();

  return code === "42703" || code === "PGRST204" || message.includes("is_suspended");
};

const toManagedUser = (row: {
  id: string;
  email: string | null;
  full_name: string | null;
  role: string;
  created_at?: string;
  is_suspended?: unknown;
}) => {
  return {
    id: row.id,
    email: row.email,
    full_name: row.full_name,
    role: row.role,
    is_suspended: Boolean(row.is_suspended),
    created_at: row.created_at,
  };
};

userRoutes.get("/", authenticate, requireRole("reviewer"), async (_req, res) => {
  const listResult = await supabaseAdmin
    .from("profiles")
    .select("id, email, full_name, role, is_suspended, created_at")
    .order("created_at", { ascending: false })
    .limit(250);

  let data: Array<{
    id: string;
    email: string | null;
    full_name: string | null;
    role: string;
    created_at?: string;
    is_suspended?: unknown;
  }> | null = listResult.data as Array<{
    id: string;
    email: string | null;
    full_name: string | null;
    role: string;
    created_at?: string;
    is_suspended?: unknown;
  }> | null;
  let error = listResult.error;

  if (error && isMissingSuspendedColumnError(error)) {
    const fallbackListResult = await supabaseAdmin
      .from("profiles")
      .select("id, email, full_name, role, created_at")
      .order("created_at", { ascending: false })
      .limit(250);

    data = fallbackListResult.data as Array<{
      id: string;
      email: string | null;
      full_name: string | null;
      role: string;
      created_at?: string;
      is_suspended?: unknown;
    }> | null;
    error = fallbackListResult.error;

    if (data) {
      data = data.map((row) => ({ ...row, is_suspended: false }));
    }
  }

  if (error) {
    res.status(500).json({ message: "Could not load users" });
    return;
  }

  const users = (data ?? []).map((row) =>
    toManagedUser({
      id: row.id,
      email: row.email,
      full_name: row.full_name,
      role: row.role,
      created_at: row.created_at,
      is_suspended: (row as { is_suspended?: unknown }).is_suspended,
    }),
  );

  const roleCounts = users.reduce(
    (acc, user) => {
      if (user.role === "client") {
        acc.client += 1;
      } else if (user.role === "reviewer") {
        acc.reviewer += 1;
      } else if (user.role === "editor") {
        acc.editor += 1;
      }

      if (user.is_suspended) {
        acc.suspended += 1;
      }

      acc.total += 1;
      return acc;
    },
    { client: 0, reviewer: 0, editor: 0, suspended: 0, total: 0 },
  );

  res.json({ users, role_counts: roleCounts });
});

userRoutes.post("/", authenticate, requireRole("reviewer"), async (req, res) => {
  const parsed = createUserSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: "Invalid create-user payload", details: parsed.error.flatten().fieldErrors });
    return;
  }

  const payload = parsed.data;

  const createResult = await supabaseAdmin.auth.admin.createUser({
    email: payload.email,
    password: payload.password,
    email_confirm: true,
    user_metadata: {
      full_name: payload.full_name,
      role: payload.role,
    },
  });

  if (createResult.error || !createResult.data.user) {
    res.status(500).json({ message: createResult.error?.message ?? "Could not create auth user" });
    return;
  }

  const authUser = createResult.data.user;

  const insertWithSuspension = await supabaseAdmin
    .from("profiles")
    .upsert(
      {
        id: authUser.id,
        email: authUser.email ?? payload.email,
        full_name: payload.full_name,
        role: payload.role,
        is_suspended: false,
      },
      { onConflict: "id" },
    )
    .select("id, email, full_name, role, is_suspended, created_at")
    .single();

  let profile: {
    id: string;
    email: string | null;
    full_name: string | null;
    role: string;
    created_at?: string;
    is_suspended?: unknown;
  } | null = insertWithSuspension.data as {
    id: string;
    email: string | null;
    full_name: string | null;
    role: string;
    created_at?: string;
    is_suspended?: unknown;
  } | null;
  let profileError = insertWithSuspension.error;

  if (profileError && isMissingSuspendedColumnError(profileError)) {
    const fallbackInsert = await supabaseAdmin
      .from("profiles")
      .upsert(
        {
          id: authUser.id,
          email: authUser.email ?? payload.email,
          full_name: payload.full_name,
          role: payload.role,
        },
        { onConflict: "id" },
      )
      .select("id, email, full_name, role, created_at")
      .single();

    profile = fallbackInsert.data
      ? { ...fallbackInsert.data, is_suspended: false }
      : (fallbackInsert.data as {
          id: string;
          email: string | null;
          full_name: string | null;
          role: string;
          created_at?: string;
          is_suspended?: unknown;
        } | null);
    profileError = fallbackInsert.error;
  }

  if (profileError || !profile) {
    await supabaseAdmin.auth.admin.deleteUser(authUser.id);
    res.status(500).json({ message: "Could not create profile" });
    return;
  }

  res.status(201).json({
    user: toManagedUser({
      id: profile.id,
      email: profile.email,
      full_name: profile.full_name,
      role: profile.role,
      created_at: profile.created_at,
      is_suspended: (profile as { is_suspended?: unknown }).is_suspended,
    }),
  });
});

userRoutes.patch("/:userId/suspend", authenticate, requireRole("reviewer"), async (req, res) => {
  const parsed = setSuspensionSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: "Invalid suspension payload", details: parsed.error.flatten().fieldErrors });
    return;
  }

  const { userId } = req.params;

  if (req.user?.id === userId && parsed.data.suspended) {
    res.status(400).json({ message: "You cannot suspend your own account" });
    return;
  }

  const suspendResult = await supabaseAdmin
    .from("profiles")
    .update({
      is_suspended: parsed.data.suspended,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId)
    .select("id, email, full_name, role, is_suspended, created_at")
    .single();

  let data = suspendResult.data;
  let error = suspendResult.error;

  if (error && isMissingSuspendedColumnError(error)) {
    res.status(400).json({
      message: "Suspension requires the latest database migration. Add profiles.is_suspended and retry.",
    });
    return;
  }

  if (error || !data) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  res.json({
    user: toManagedUser({
      id: data.id,
      email: data.email,
      full_name: data.full_name,
      role: data.role,
      created_at: data.created_at,
      is_suspended: data.is_suspended,
    }),
  });
});

userRoutes.delete("/:userId", authenticate, requireRole("reviewer"), async (req, res) => {
  const { userId } = req.params;

  if (req.user?.id === userId) {
    res.status(400).json({ message: "You cannot delete your own account" });
    return;
  }

  const { error: deleteAuthError } = await supabaseAdmin.auth.admin.deleteUser(userId);

  if (deleteAuthError) {
    res.status(500).json({ message: deleteAuthError.message || "Could not delete auth user" });
    return;
  }

  // Fallback cleanup in case profile row still exists for any reason.
  await supabaseAdmin.from("profiles").delete().eq("id", userId);

  res.status(204).send();
});

export default userRoutes;

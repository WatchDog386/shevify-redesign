import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../middleware/auth.js";
import { supabaseAdmin } from "../lib/supabase.js";
import { supabaseAuthClient } from "../lib/supabase.js";

const authRoutes = Router();

const updateProfileSchema = z.object({
  full_name: z.string().min(1).max(140).optional(),
  email: z.string().email().optional(),
});

const avatarUploadSchema = z.object({
  file_name: z.string().min(1).max(240),
  content_type: z.enum(["image/jpeg", "image/png", "image/webp", "image/gif"]),
  data_base64: z.string().min(16),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  full_name: z.string().min(1).max(140),
  role: z.enum(["client", "editor", "reviewer", "admin"]).default("client"),
});

const MAX_AVATAR_BYTES = 4 * 1024 * 1024;

const extensionByMime: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

const ensureAvatarBucket = async () => {
  const existingBucket = await supabaseAdmin.storage.getBucket("avatars");

  if (!existingBucket.error && existingBucket.data) {
    return;
  }

  const createResult = await supabaseAdmin.storage.createBucket("avatars", {
    public: true,
    fileSizeLimit: "4MB",
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"],
  });

  if (createResult.error && !createResult.error.message.toLowerCase().includes("already")) {
    throw createResult.error;
  }
};

const decodeBase64Image = (raw: string): Buffer => {
  const payload = raw.includes(",") ? raw.split(",").pop() ?? "" : raw;
  return Buffer.from(payload, "base64");
};

authRoutes.get("/me", authenticate, (req, res) => {
  res.json({
    user: {
      id: req.user?.id,
      email: req.user?.email ?? null,
    },
    profile: req.profile ?? null,
  });
});

authRoutes.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: "Invalid login payload", details: parsed.error.flatten().fieldErrors });
    return;
  }

  const { data, error } = await supabaseAuthClient.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.session || !data.user) {
    res.status(401).json({ message: error?.message ?? "Invalid email or password" });
    return;
  }

  res.json({
    session: data.session,
    user: {
      id: data.user.id,
      email: data.user.email ?? null,
      user_metadata: data.user.user_metadata ?? null,
    },
  });
});

authRoutes.post("/signup", async (req, res) => {
  const parsed = signupSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: "Invalid signup payload", details: parsed.error.flatten().fieldErrors });
    return;
  }

  const { email, password, full_name, role } = parsed.data;

  // Create user via admin API (bypasses any auth RLS / trigger issues)
  const { data: userData, error: createError } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name, role },
  });

  if (createError) {
    res.status(400).json({ message: createError.message });
    return;
  }

  if (!userData?.user) {
    res.status(500).json({ message: "User creation returned no data" });
    return;
  }

  const userId = userData.user.id;

  // Create profile row via admin (bypasses RLS)
  const { error: profileError } = await supabaseAdmin
    .from("profiles")
    .upsert(
      {
        id: userId,
        email,
        full_name,
        role,
        is_suspended: false,
        subscription_status: "inactive",
      },
      { onConflict: "id" },
    );

  if (profileError) {
    console.warn("Profile creation during signup failed:", profileError.message);
    // Non-fatal — the auth user was created; profile can be retried on login.
  }

  // Sign the user in to return a session
  const { data: sessionData, error: signInError } = await supabaseAdmin.auth.admin.generateLink({
    type: "magiclink",
    email,
  });

  // generateLink doesn't give us a session directly; use the password-based signIn
  // approach instead: create a short-lived OTP or just sign in with the auth client.
  // Since we know the credentials, sign in directly.
  const { data: loginData, error: loginError } = await supabaseAuthClient.auth.signInWithPassword({
    email,
    password,
  });

  if (loginError || !loginData?.session) {
    // User was created but we can't return a session — client will retry on login page.
    res.json({
      user: {
        id: userId,
        email,
        user_metadata: { full_name, role },
      },
      session: null,
      requires_email_verification: false,
    });
    return;
  }

  res.json({
    user: {
      id: loginData.user.id,
      email: loginData.user.email ?? null,
      user_metadata: loginData.user.user_metadata ?? null,
    },
    session: loginData.session,
    requires_email_verification: false,
  });
});

authRoutes.patch("/me", authenticate, async (req, res) => {
  const parsed = updateProfileSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: "Invalid profile payload", details: parsed.error.flatten().fieldErrors });
    return;
  }

  if (!parsed.data.full_name && !parsed.data.email) {
    res.status(400).json({ message: "Provide at least one profile field to update" });
    return;
  }

  const updatePayload: { full_name?: string; email?: string; updated_at: string } = {
    updated_at: new Date().toISOString(),
  };

  if (parsed.data.full_name) {
    updatePayload.full_name = parsed.data.full_name;
  }

  if (parsed.data.email) {
    updatePayload.email = parsed.data.email;
  }

  const { data, error } = await supabaseAdmin
    .from("profiles")
    .update(updatePayload)
    .eq("id", req.user!.id)
    .select("id, email, full_name, role, created_at")
    .single();

  if (error || !data) {
    res.status(500).json({ message: "Could not update profile" });
    return;
  }

  res.json({
    profile: {
      id: data.id,
      email: data.email,
      full_name: data.full_name,
      role: data.role,
      created_at: data.created_at,
    },
  });
});

authRoutes.post("/avatar", authenticate, async (req, res) => {
  const parsed = avatarUploadSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: "Invalid avatar payload", details: parsed.error.flatten().fieldErrors });
    return;
  }

  let imageBuffer: Buffer;

  try {
    imageBuffer = decodeBase64Image(parsed.data.data_base64);
  } catch {
    res.status(400).json({ message: "Avatar image is not valid base64" });
    return;
  }

  if (!imageBuffer.length) {
    res.status(400).json({ message: "Avatar image is empty" });
    return;
  }

  if (imageBuffer.length > MAX_AVATAR_BYTES) {
    res.status(400).json({ message: "Avatar image must be 4MB or less" });
    return;
  }

  try {
    await ensureAvatarBucket();
  } catch {
    res.status(500).json({ message: "Could not prepare avatar storage bucket" });
    return;
  }

  const safeBaseName = parsed.data.file_name
    .replace(/\.[^/.]+$/, "")
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  const extension = extensionByMime[parsed.data.content_type] ?? "jpg";
  const storagePath = `${req.user!.id}/${safeBaseName || "avatar"}-${Date.now()}.${extension}`;

  const uploadResult = await supabaseAdmin.storage.from("avatars").upload(storagePath, imageBuffer, {
    upsert: true,
    contentType: parsed.data.content_type,
    cacheControl: "3600",
  });

  if (uploadResult.error) {
    res.status(500).json({ message: `Could not upload avatar: ${uploadResult.error.message}` });
    return;
  }

  const { data: publicUrlData } = supabaseAdmin.storage.from("avatars").getPublicUrl(storagePath);
  const avatarUrl = publicUrlData.publicUrl;

  const metadataUpdate = await supabaseAdmin.auth.admin.updateUserById(req.user!.id, {
    user_metadata: {
      ...(req.user?.user_metadata ?? {}),
      avatar_url: avatarUrl,
    },
  });

  if (metadataUpdate.error) {
    res.status(500).json({ message: `Could not save avatar metadata: ${metadataUpdate.error.message}` });
    return;
  }

  res.json({ avatar_url: avatarUrl });
});

export default authRoutes;

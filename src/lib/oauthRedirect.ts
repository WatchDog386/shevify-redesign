import { getDashboardPath, isClientAwaitingSubscription, type UserProfile } from "@/types/auth";

/**
 * "Continue with Google" leaves the app and comes back on a fresh page load,
 * so the checkout context (plan, billing, custom order size, payment method) is kept in
 * localStorage across the redirect. After Supabase restores the session,
 * `getPostAuthDestination` sends the user exactly where the email flow would.
 */

const STORAGE_KEY = "shevify.pendingOAuth";
const MAX_AGE_MS = 30 * 60 * 1000;

type PendingOAuth = {
  checkoutQuery: string;
  startedAt: number;
};

export const savePendingOAuth = (checkoutQuery: string) => {
  try {
    const value: PendingOAuth = { checkoutQuery, startedAt: Date.now() };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Storage blocked: the callback falls back to the role-based destination.
  }
};

export const readPendingOAuth = (): PendingOAuth | null => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as PendingOAuth;
    if (typeof value?.startedAt !== "number" || Date.now() - value.startedAt > MAX_AGE_MS) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return { checkoutQuery: typeof value.checkoutQuery === "string" ? value.checkoutQuery : "", startedAt: value.startedAt };
  } catch {
    return null;
  }
};

export const clearPendingOAuth = () => {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore.
  }
};

/** Keeps only the params the checkout page understands. */
export const pickCheckoutQuery = (search: string): string => {
  const source = new URLSearchParams(search);
  const kept = new URLSearchParams();
  for (const key of ["plan", "billing", "mode", "videos", "payment"]) {
    const value = source.get(key);
    if (value) kept.set(key, value);
  }
  return kept.toString();
};

export const getPostAuthDestination = (profile: UserProfile, checkoutQuery = ""): string => {
  if (profile.role === "client" && isClientAwaitingSubscription(profile)) {
    const params = new URLSearchParams(checkoutQuery);
    params.set("reason", "subscription_required");
    return `/dashboard/client/subscription?${params.toString()}`;
  }

  return getDashboardPath(profile.role);
};

// Supabase reports OAuth failures (cancelled consent, provider errors) in the
// URL it redirects back to, and clears that URL while initializing. Capture it
// once at startup, before the auth client runs.
const readUrlError = (): string | null => {
  if (typeof window === "undefined") return null;
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const queryParams = new URLSearchParams(window.location.search);
  const description =
    hashParams.get("error_description") ??
    queryParams.get("error_description") ??
    hashParams.get("error") ??
    queryParams.get("error");
  return description ? description.replace(/\+/g, " ") : null;
};

const initialOAuthError = readUrlError();

export const getInitialOAuthError = () => initialOAuthError;

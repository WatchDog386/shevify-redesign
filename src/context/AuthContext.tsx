import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { AuthError, Session, User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { postBackendJson } from "@/lib/backend";
import { normalizeAvatarUrl } from "@/lib/avatarUrl";
import type { BillingCycle, SubscriptionPlanId } from "@/lib/subscriptionPlans";
import {
  hasActiveSubscriptionAccess,
  isClientAwaitingSubscription,
  normalizeSubscriptionStatus,
  normalizeUserRole,
  type UserProfile,
  type UserRole,
} from "@/types/auth";

interface SignInPayload {
  email: string;
  password: string;
}

interface SignUpPayload {
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
  subscriptionPlanId?: SubscriptionPlanId;
  subscriptionBillingCycle?: BillingCycle;
  subscriptionAmountCents?: number;
  subscriptionCurrency?: string;
}

interface SignUpResult {
  role: UserRole;
  requiresEmailVerification: boolean;
}

interface ActivateSubscriptionPayload {
  planId: SubscriptionPlanId;
  billingCycle: BillingCycle;
  amountCents: number;
  currency: string;
  provider?: string;
  providerReference?: string;
  note?: string;
  durationDays?: number;
}

interface VerifySubscriptionPayload {
  reference: string;
  planId: SubscriptionPlanId;
  billingCycle: BillingCycle;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: UserProfile | null;
  isLoading: boolean;
  error: string | null;
  hasActiveSubscription: boolean;
  isClientAwaitingSubscription: boolean;
  signIn: (payload: SignInPayload) => Promise<UserRole>;
  signUp: (payload: SignUpPayload) => Promise<SignUpResult>;
  signInWithGoogle: (redirectTo?: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  activateSubscription: (payload: ActivateSubscriptionPayload) => Promise<UserProfile>;
  verifySubscription: (payload: VerifySubscriptionPayload) => Promise<UserProfile>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const isMissingSubscriptionColumnError = (error: unknown): boolean => {
  if (!error || typeof error !== "object") {
    return false;
  }

  const candidate = error as { code?: unknown; message?: unknown; details?: unknown; hint?: unknown };
  const code = candidate.code;
  const message = `${typeof candidate.message === "string" ? candidate.message : ""} ${typeof candidate.details === "string" ? candidate.details : ""} ${typeof candidate.hint === "string" ? candidate.hint : ""}`.toLowerCase();

  // PostgREST undefined column error codes
  if (code === "42703" || code === 42703 || code === "PGRST204" || code === 204 || code === "PGRST116") {
    return true;
  }

  // HTTP 401 - Unauthorized (RLS or auth issues)
  if (code === "PGRST115" || code === 401 || code === "401") {
    return true;
  }

  // HTTP 400 with column-related errors
  if (code === 400 || code === "400") {
    return true;
  }

  // Generic "column does not exist" / "undefined column" messages
  if (
    message.includes("does not exist") ||
    message.includes("undefined column") ||
    message.includes("column") && message.includes("not found") ||
    message.includes("subscription_plan_id") ||
    message.includes("subscription_status") ||
    message.includes("subscription_billing_cycle") ||
    message.includes("subscription_started_at") ||
    message.includes("subscription_expires_at") ||
    message.includes("subscription_canceled_at") ||
    message.includes("subscription_reference") ||
    message.includes("subscription_amount_cents") ||
    message.includes("subscription_currency")
  ) {
    return true;
  }

  return false;
};

const toUserProfile = (row: unknown): UserProfile | null => {
  if (!row || typeof row !== "object") {
    return null;
  }

  const input = row as Record<string, unknown>;

  if (typeof input.id !== "string") {
    return null;
  }

  return {
    id: input.id,
    email: typeof input.email === "string" ? input.email : null,
    full_name: typeof input.full_name === "string" ? input.full_name : null,
    role: normalizeUserRole(input.role),
    avatar_url: normalizeAvatarUrl(typeof input.avatar_url === "string" ? input.avatar_url : undefined),
    created_at: typeof input.created_at === "string" ? input.created_at : undefined,
    is_suspended: Boolean(input.is_suspended),
    subscriptionPlanId: typeof input.subscription_plan_id === "string" ? input.subscription_plan_id : null,
    subscriptionBillingCycle:
      input.subscription_billing_cycle === "monthly" || input.subscription_billing_cycle === "yearly"
        ? input.subscription_billing_cycle
        : null,
    subscriptionAmountCents:
      typeof input.subscription_amount_cents === "number" ? input.subscription_amount_cents : null,
    subscriptionCurrency: typeof input.subscription_currency === "string" ? input.subscription_currency : null,
    subscriptionReference: typeof input.subscription_reference === "string" ? input.subscription_reference : null,
    subscriptionStatus: normalizeSubscriptionStatus(input.subscription_status),
    subscriptionStartedAt:
      typeof input.subscription_started_at === "string" ? input.subscription_started_at : null,
    subscriptionExpiresAt:
      typeof input.subscription_expires_at === "string" ? input.subscription_expires_at : null,
    subscriptionCanceledAt:
      typeof input.subscription_canceled_at === "string" ? input.subscription_canceled_at : null,
  };
};

const getAvatarUrl = (user: User): string | undefined => {
  const metadata = user.user_metadata as Record<string, unknown> | undefined;
  const avatar =
    typeof metadata?.avatar_url === "string"
      ? metadata.avatar_url
      : typeof metadata?.picture === "string"
        ? metadata.picture
        : undefined;
  return normalizeAvatarUrl(avatar);
};

const getFullNameFromMetadata = (user: User): string | null => {
  const metadata = user.user_metadata as Record<string, unknown> | undefined;

  if (typeof metadata?.full_name === "string" && metadata.full_name.trim()) {
    return metadata.full_name.trim();
  }

  if (typeof metadata?.name === "string" && metadata.name.trim()) {
    return metadata.name.trim();
  }

  return null;
};

const getSubscriptionPlanId = (value: unknown): SubscriptionPlanId | null => {
  return value === "bronze" || value === "silver" || value === "gold" || value === "custom" ? value : null;
};

const getSubscriptionBillingCycle = (value: unknown): BillingCycle | null => {
  return value === "monthly" || value === "yearly" ? value : null;
};

const getSubscriptionStatus = (value: unknown) => {
  return normalizeSubscriptionStatus(value);
};

const mergeSubscriptionMetadata = (baseProfile: UserProfile, metadata: Record<string, unknown> | undefined): UserProfile => {
  return {
    ...baseProfile,
    subscriptionPlanId: getSubscriptionPlanId(metadata?.subscription_plan_id) ?? baseProfile.subscriptionPlanId ?? null,
    subscriptionBillingCycle:
      getSubscriptionBillingCycle(metadata?.subscription_billing_cycle) ?? baseProfile.subscriptionBillingCycle ?? null,
    subscriptionAmountCents:
      typeof metadata?.subscription_amount_cents === "number"
        ? metadata.subscription_amount_cents
        : baseProfile.subscriptionAmountCents ?? null,
    subscriptionCurrency:
      typeof metadata?.subscription_currency === "string"
        ? metadata.subscription_currency
        : baseProfile.subscriptionCurrency ?? null,
    subscriptionReference:
      typeof metadata?.subscription_reference === "string"
        ? metadata.subscription_reference
        : baseProfile.subscriptionReference ?? null,
    subscriptionStatus:
      typeof metadata?.subscription_status === "string"
        ? getSubscriptionStatus(metadata.subscription_status)
        : baseProfile.subscriptionStatus ?? "inactive",
  };
};

const mergeProfileWithUser = (baseProfile: UserProfile, user: User): UserProfile => {
  const metadata = user.user_metadata as Record<string, unknown> | undefined;

  return {
    ...baseProfile,
    avatar_url: getAvatarUrl(user),
    ...mergeSubscriptionMetadata(baseProfile, metadata),
  };
};

const ensureActiveProfile = async (profile: UserProfile): Promise<UserProfile> => {
  if (profile.is_suspended) {
    await supabase?.auth.signOut();
    throw new Error("This account is suspended. Contact support.");
  }

  return profile;
};

const AUTH_BOOTSTRAP_TIMEOUT_MS = 6000;

const withTimeout = async <T,>(promise: Promise<T>, timeoutMs: number, message: string): Promise<T> => {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  try {
    return (await Promise.race([
      promise,
      new Promise<never>((_, reject) => { timeoutId = setTimeout(() => reject(new Error(message)), timeoutMs);
      }),
    ])) as T;
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
};

const fetchProfile = async (userId: string): Promise<UserProfile | null> => {
  if (!supabase) {
    return null;
  }

  const fullSelect =
    "id, email, full_name, role, is_suspended, subscription_plan_id, subscription_billing_cycle, subscription_amount_cents, subscription_currency, subscription_reference, subscription_status, subscription_started_at, subscription_expires_at, subscription_canceled_at";
  const minimalSelect = "id, email, full_name, role";

  let result: { data: unknown; error: unknown } = await supabase
    .from("profiles")
    .select(fullSelect)
    .eq("id", userId)
    .maybeSingle();

  if (result.error && isMissingSubscriptionColumnError(result.error)) {
    result = (await supabase
      .from("profiles")
      .select(minimalSelect)
      .eq("id", userId)
      .maybeSingle()) as { data: unknown; error: unknown };
  }

  if (result.error) {
    const errorWithCode = result.error as { code?: string };

    if (errorWithCode.code === "PGRST116") {
      return null;
    }

    throw result.error;
  }

  return toUserProfile(result.data);
};

const ensureProfile = async (
  user: User,
  preferredRole?: UserRole,
  preferredName?: string,
): Promise<UserProfile> => {
  if (!supabase) {
    return {
      id: user.id,
      email: user.email ?? null,
      full_name: preferredName ?? user.user_metadata?.full_name ?? null,
      role: normalizeUserRole(preferredRole ?? user.user_metadata?.role),
      avatar_url: getAvatarUrl(user),
      is_suspended: false,
      subscriptionStatus: "inactive",
    };
  }

  const existingProfile = await fetchProfile(user.id);

  if (existingProfile) {
    const providerName = getFullNameFromMetadata(user);

    // When a provider (e.g. Google) supplies a full name and the profile
    // has none yet, sync it so the user sees and can edit their name in
    // the profile page.
    if (providerName && !existingProfile.full_name?.trim()) {
      try {
        const { error: updateError } = await supabase
          .from("profiles")
          .update({ full_name: providerName, updated_at: new Date().toISOString() })
          .eq("id", user.id);

        if (!updateError) {
          return { ...existingProfile, full_name: providerName };
        }
      } catch {
        // Ignore sync failures; the profile still works as-is.
      }
    }

    return existingProfile;
  }

  const fallbackRole = normalizeUserRole(preferredRole ?? user.user_metadata?.role);
  const fullNameFromMetadata = getFullNameFromMetadata(user);

  const basePayload = {
    id: user.id,
    email: user.email ?? null,
    full_name: preferredName ?? fullNameFromMetadata,
    role: fallbackRole,
  };

  const fullPayload = {
    ...basePayload,
    subscription_status: "inactive",
    is_suspended: false,
  };

  const midPayload = {
    ...basePayload,
    is_suspended: false,
  };

  const fullSelect =
    "id, email, full_name, role, is_suspended, subscription_plan_id, subscription_billing_cycle, subscription_amount_cents, subscription_currency, subscription_reference, subscription_status, subscription_started_at, subscription_expires_at, subscription_canceled_at";
  const midSelect = "id, email, full_name, role, is_suspended";
  const minimalSelect = "id, email, full_name, role";

  let data: unknown;
  let error: unknown;

  try {
    const insertWithAll = await supabase
      .from("profiles")
      .upsert(fullPayload, { onConflict: "id" })
      .select(fullSelect)
      .single();

    data = insertWithAll.data;
    error = insertWithAll.error;
  } catch {
    error = new Error("Database error");
  }

  if (error && isMissingSubscriptionColumnError(error)) {
    try {
      const fallbackInsert = await supabase
        .from("profiles")
        .upsert(midPayload, { onConflict: "id" })
        .select(midSelect)
        .single();

      data = fallbackInsert.data;
      error = fallbackInsert.error;
    } catch {
      error = new Error("Database error");
    }
  }

  if (error && isMissingSubscriptionColumnError(error)) {
    try {
      const minimalInsert = await supabase
        .from("profiles")
        .upsert(basePayload, { onConflict: "id" })
        .select(minimalSelect)
        .single();

      data = minimalInsert.data;
      error = minimalInsert.error;
    } catch {
      error = new Error("Database error");
    }
  }

  if (error) {
    // If database is inaccessible (e.g., RLS blocking), create a fallback profile
    // This allows signup to succeed even if profiles table is restricted
    console.warn("Profile creation failed, using fallback profile:", error);
    return {
      id: user.id,
      email: user.email ?? null,
      full_name: preferredName ?? fullNameFromMetadata,
      role: fallbackRole,
      avatar_url: getAvatarUrl(user),
      is_suspended: false,
      subscriptionStatus: "inactive",
    };
  }

  const hydrated = toUserProfile(data);

  if (!hydrated) {
    throw new Error("Could not create profile");
  }

  return hydrated;
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const hydrateSession = useCallback(async (nextSession: Session | null) => {
    setSession(nextSession);
    setUser(nextSession?.user ?? null);

    if (!nextSession?.user) {
      setProfile(null);
      return;
    }

    const nextProfile = await ensureProfile(nextSession.user);
    setProfile(mergeProfileWithUser(await ensureActiveProfile(nextProfile), nextSession.user));
  }, []);

  useEffect(() => {
    let isMounted = true;

    const bootstrap = async () => {
      try {
        setIsLoading(true);

        if (!supabase) {
          if (isMounted) {
            setIsLoading(false);
          }
          return;
        }

        const { data, error: sessionError } = (await withTimeout(
          supabase.auth.getSession(),
          AUTH_BOOTSTRAP_TIMEOUT_MS,
          "Timed out while loading your session.",
        )) as { data: { session: Session | null }; error: AuthError | null };

        if (!isMounted) {
          return;
        }

        if (sessionError) {
          setError(sessionError.message);
          return;
        }

        await withTimeout(
          hydrateSession(data.session),
          AUTH_BOOTSTRAP_TIMEOUT_MS,
          "Timed out while loading your workspace.",
        );
      } catch (caughtError) {
        const message = caughtError instanceof Error ? caughtError.message : "Unable to initialize auth";
        setError(message);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void bootstrap();

    if (!supabase) {
      return () => {
        isMounted = false;
      };
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      void (async () => {
        try {
          await withTimeout(
            hydrateSession(nextSession),
            AUTH_BOOTSTRAP_TIMEOUT_MS,
            "Timed out while refreshing your workspace.",
          );
          setError(null);
        } catch (caughtError) {
          const message = caughtError instanceof Error ? caughtError.message : "Failed to refresh session";
          setError(message);
        } finally {
          if (isMounted) {
            setIsLoading(false);
          }
        }
      })();
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [hydrateSession]);

  const signIn = useCallback(async ({ email, password }: SignInPayload): Promise<UserRole> => {
    setError(null);

    if (!supabase) {
      throw new Error("Authentication is not configured. Supabase credentials are missing.");
    }

    let data: { session: Session | null; user: User | null } | null = null;

    try {
      const response = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (response.error) {
        throw response.error;
      }

      data = response.data as { session: Session | null; user: User | null };
    } catch (caughtError) {
      try {
        const backendResponse = await postBackendJson<{
          session: Session;
          user: Pick<User, "id" | "email" | "user_metadata">;
        }>("/api/auth/login", {
          email,
          password,
        });

        const userStub: User = {
          id: backendResponse.user.id,
          email: backendResponse.user.email ?? null,
          user_metadata: backendResponse.user.user_metadata ?? {},
          app_metadata: {},
          aud: "authenticated",
          created_at: new Date().toISOString(),
        } as unknown as User;

        data = {
          session: backendResponse.session,
          user: userStub,
        };
      } catch (backendError) {
        const message = backendError instanceof Error ? backendError.message : "Unable to sign in. Please try again.";
        const fallbackMessage = caughtError instanceof Error ? caughtError.message : message;
        throw new Error(fallbackMessage);
      }
    }

    if (!data?.user || !data.session) {
      throw new Error("Sign in failed. Try again.");
    }

    try {
      await supabase.auth.setSession({
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
      });
    } catch {
      // The hosted browser may block direct auth calls, but the session can still be used locally.
    }

    const nextProfile = await ensureProfile(data.user);
    await ensureActiveProfile(nextProfile);

    setSession(data.session);
    setUser(data.user);
    setProfile(mergeProfileWithUser(nextProfile, data.user));

    return nextProfile.role;
  }, []);

  const signUp = useCallback(
    async ({
      email,
      password,
      fullName,
      role,
      subscriptionPlanId,
      subscriptionBillingCycle,
      subscriptionAmountCents,
      subscriptionCurrency,
    }: SignUpPayload): Promise<SignUpResult> => {
      setError(null);

      // Try the backend signup endpoint first (uses service_role, bypasses RLS).
      try {
        const backendResponse = await postBackendJson<{
          user: { id: string; email: string | null; user_metadata?: Record<string, unknown> };
          session: { access_token: string; refresh_token: string } | null;
          requires_email_verification?: boolean;
        }>("/api/auth/signup", {
          email: email.trim(),
          password,
          full_name: fullName.trim(),
          role,
        });

        if (backendResponse.session) {
          try {
            await supabase?.auth.setSession({
              access_token: backendResponse.session.access_token,
              refresh_token: backendResponse.session.refresh_token,
            });
          } catch {
            // Ignore — session is usable locally even if setSession fails.
          }
        }

        const userStub: User = {
          id: backendResponse.user.id,
          email: backendResponse.user.email ?? null,
          user_metadata: backendResponse.user.user_metadata ?? { full_name: fullName, role },
          app_metadata: {},
          aud: "authenticated",
          created_at: new Date().toISOString(),
        } as unknown as User;

        const nextProfile = await ensureProfile(userStub, role, fullName);
        setProfile(mergeProfileWithUser(nextProfile, userStub));
        setUser(userStub);

        if (backendResponse.session) {
          setSession(backendResponse.session as unknown as Session);
        } else {
          setSession(null);
        }

        return {
          role,
          requiresEmailVerification: backendResponse.requires_email_verification ?? false,
        };
      } catch (backendError) {
        console.warn("Backend signup failed, falling back to direct Supabase:", backendError);
      }

      // Fallback: direct Supabase signup (may fail due to RLS).
      if (!supabase) {
        throw new Error("Authentication is not configured. Supabase credentials are missing.");
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            role,
          },
        },
      });

      if (signUpError) {
        throw new Error(signUpError.message);
      }

      if (data.user) {
        const nextProfile = await ensureProfile(data.user, role, fullName);
        setProfile(mergeProfileWithUser(nextProfile, data.user));
        setUser(data.user);
      }

      setSession(data.session ?? null);

      return {
        role,
        requiresEmailVerification: !data.session,
      };
    },
    [],
  );

  const signInWithGoogle = useCallback(async (redirectTo?: string): Promise<void> => {
    setError(null);

    if (!supabase) {
      throw new Error("Authentication is not configured. Supabase credentials are missing.");
    }

    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: redirectTo ?? window.location.origin + "/login",
      },
    });

    if (oauthError) {
      throw new Error(oauthError.message);
    }
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) {
      setSession(null);
      setUser(null);
      setProfile(null);
      return;
    }

    const { error: signOutError } = await supabase.auth.signOut();

    if (signOutError) {
      throw new Error(signOutError.message);
    }

    setSession(null);
    setUser(null);
    setProfile(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!session?.access_token || !supabase) {
      setProfile(null);
      return;
    }

    const { data, error: userError } = await supabase.auth.getUser(session.access_token);

    if (userError || !data.user) {
      throw new Error(userError?.message ?? "Could not refresh user session");
    }

    setUser(data.user);
    const refreshed = await ensureProfile(data.user);
    setProfile(mergeProfileWithUser(await ensureActiveProfile(refreshed), data.user));
  }, [session?.access_token]);

  const activateSubscription = useCallback(
    async (payload: ActivateSubscriptionPayload): Promise<UserProfile> => {
      if (!supabase) {
        throw new Error("Authentication is not configured. Supabase credentials are missing.");
      }

      if (!session?.access_token) {
        throw new Error("You must be signed in to activate a subscription.");
      }

      // Try the backend activation endpoint first; this writes the
      // subscription + a subscription_payments record atomically and
      // also bumps auth metadata.
      try {
        const response = await postBackendJson<{ subscription: Record<string, unknown> | null }>(
          "/api/subscriptions/activate",
          {
            plan_id: payload.planId,
            billing_cycle: payload.billingCycle,
            amount_cents: payload.amountCents,
            currency: payload.currency,
            provider: payload.provider,
            provider_reference: payload.providerReference,
            note: payload.note,
            duration_days: payload.durationDays,
          },
          session.access_token,
        );

        if (response?.subscription) {
          await refreshProfile();
          const refreshed = await ensureProfile(
            (await supabase.auth.getUser()).data.user ?? ({} as User),
          );
          return refreshed;
        }
      } catch (backendError) {
        // Fall through to direct Supabase updates if the backend endpoint
        // is unavailable.
        console.warn("Backend subscription activation failed, falling back:", backendError);
      }

      // Fallback: write directly to the profile via Supabase.
      const { data, error } = await supabase.auth.updateUser({
        data: {
          subscription_plan_id: payload.planId,
          subscription_billing_cycle: payload.billingCycle,
          subscription_amount_cents: payload.amountCents,
          subscription_currency: payload.currency,
          subscription_status: "active",
          subscription_reference: payload.providerReference ?? null,
          subscription_started_at: new Date().toISOString(),
        },
      });

      if (error) {
        throw new Error(error.message);
      }

      if (data.user) {
        const refreshed = await ensureProfile(data.user);
        setProfile(mergeProfileWithUser(refreshed, data.user));
        return refreshed;
      }

      throw new Error("Subscription could not be activated. Please contact support.");
    },
    [refreshProfile, session?.access_token],
  );

  const verifySubscription = useCallback(
    async (payload: VerifySubscriptionPayload): Promise<UserProfile> => {
      if (!supabase) {
        throw new Error("Authentication is not configured. Supabase credentials are missing.");
      }

      if (!session?.access_token) {
        throw new Error("You must be signed in to verify a payment.");
      }

      // Server-side verification: the backend contacts Paystack and only
      // activates the subscription on a confirmed successful payment.
      const response = await postBackendJson<{ subscription: Record<string, unknown> | null }>(
        "/api/subscriptions/verify",
        {
          reference: payload.reference,
          plan_id: payload.planId,
          billing_cycle: payload.billingCycle,
        },
        session.access_token,
      );

      if (!response?.subscription) {
        throw new Error("Payment could not be verified. Please confirm your payment or contact support.");
      }

      await refreshProfile();
      const refreshed = await ensureProfile(
        (await supabase.auth.getUser()).data.user ?? ({} as User),
      );
      return refreshed;
    },
    [refreshProfile, session?.access_token],
  );

  const hasActiveSubscription = hasActiveSubscriptionAccess(profile);
  const clientAwaitingSubscription = isClientAwaitingSubscription(profile);

  const contextValue = useMemo<AuthContextValue>(
    () => ({
      session,
      user,
      profile,
      isLoading,
      error,
      hasActiveSubscription,
      isClientAwaitingSubscription: clientAwaitingSubscription,
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
      refreshProfile,
      activateSubscription,
      verifySubscription,
    }),
    [
      session,
      user,
      profile,
      isLoading,
      error,
      hasActiveSubscription,
      clientAwaitingSubscription,
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
      refreshProfile,
      activateSubscription,
      verifySubscription,
    ],
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};

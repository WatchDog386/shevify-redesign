import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { postBackendJson } from "@/lib/backend";
import { normalizeAvatarUrl } from "@/lib/avatarUrl";
import type { BillingCycle, SubscriptionPlanId } from "@/lib/subscriptionPlans";
import { normalizeUserRole, type UserProfile, type UserRole } from "@/types/auth";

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

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: UserProfile | null;
  isLoading: boolean;
  error: string | null;
  signIn: (payload: SignInPayload) => Promise<UserRole>;
  signUp: (payload: SignUpPayload) => Promise<SignUpResult>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const isMissingSuspendedColumnError = (error: unknown): boolean => {
  if (!error || typeof error !== "object") {
    return false;
  }

  const candidate = error as { code?: unknown; message?: unknown; details?: unknown };
  const code = typeof candidate.code === "string" ? candidate.code : "";
  const message = `${typeof candidate.message === "string" ? candidate.message : ""} ${typeof candidate.details === "string" ? candidate.details : ""}`.toLowerCase();

  return code === "42703" || code === "PGRST204" || message.includes("is_suspended");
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
    subscriptionStatus: typeof input.subscription_status === "string" ? input.subscription_status : null,
  };
};

const getAvatarUrl = (user: User): string | undefined => {
  const metadata = user.user_metadata as Record<string, unknown> | undefined;
  return normalizeAvatarUrl(typeof metadata?.avatar_url === "string" ? metadata.avatar_url : undefined);
};

const getSubscriptionPlanId = (value: unknown): SubscriptionPlanId | null => {
  return value === "bronze" || value === "silver" || value === "gold" ? value : null;
};

const getSubscriptionBillingCycle = (value: unknown): BillingCycle | null => {
  return value === "monthly" || value === "yearly" ? value : null;
};

const mergeSubscriptionMetadata = (baseProfile: UserProfile, metadata: Record<string, unknown> | undefined): UserProfile => {
  return {
    ...baseProfile,
    subscriptionPlanId: getSubscriptionPlanId(metadata?.subscription_plan_id) ?? baseProfile.subscriptionPlanId ?? null,
    subscriptionBillingCycle: getSubscriptionBillingCycle(metadata?.subscription_billing_cycle) ?? baseProfile.subscriptionBillingCycle ?? null,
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
        ? metadata.subscription_status
        : baseProfile.subscriptionStatus ?? null,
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
  let timeoutId: ReturnType<typeof window.setTimeout> | undefined;

  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timeoutId = window.setTimeout(() => reject(new Error(message)), timeoutMs);
      }),
    ]);
  } finally {
    if (timeoutId) {
      window.clearTimeout(timeoutId);
    }
  }
};

const fetchProfile = async (userId: string): Promise<UserProfile | null> => {
  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) {

    const errorWithCode = error as { code?: string };

    if (errorWithCode.code === "PGRST116") {
      return null;
    }

    throw error;
  }

  return toUserProfile(data);
};

const ensureProfile = async (
  user: User,
  preferredRole?: UserRole,
  preferredName?: string,
): Promise<UserProfile> => {
  if (!supabase) {
    // Return a mock profile when supabase is not available
    return {
      id: user.id,
      email: user.email ?? null,
      full_name: preferredName ?? user.user_metadata?.full_name ?? null,
      role: normalizeUserRole(preferredRole ?? user.user_metadata?.role),
      avatar_url: getAvatarUrl(user),
      is_suspended: false,
    };
  }

  const existingProfile = await fetchProfile(user.id);

  if (existingProfile) {
    return existingProfile;
  }

  const fallbackRole = normalizeUserRole(preferredRole ?? user.user_metadata?.role);
  const fullNameFromMetadata =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : typeof user.user_metadata?.name === "string"
        ? user.user_metadata.name
        : null;

  const payload = {
    id: user.id,
    email: user.email ?? null,
    full_name: preferredName ?? fullNameFromMetadata,
    role: fallbackRole,
  };

  let data: unknown;
  let error: unknown;

  const insertWithSuspension = await supabase
    .from("profiles")
    .upsert({ ...payload, is_suspended: false }, { onConflict: "id" })
    .select("*")
    .single();

  data = insertWithSuspension.data;
  error = insertWithSuspension.error;

  if (insertWithSuspension.error && isMissingSuspendedColumnError(insertWithSuspension.error)) {
    const fallbackInsert = await supabase
      .from("profiles")
      .upsert(payload, { onConflict: "id" })
      .select("*")
      .single();

    data = fallbackInsert.data;
    error = fallbackInsert.error;

    if (fallbackInsert.data) {
      data = {
        ...(fallbackInsert.data as Record<string, unknown>),
        is_suspended: false,
      };
    }
  }

  if (error) {
    throw error;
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
          // Supabase is not available, skip authentication
          if (isMounted) {
            setIsLoading(false);
          }
          return;
        }

        const { data, error: sessionError } = await withTimeout(
          supabase.auth.getSession(),
          AUTH_BOOTSTRAP_TIMEOUT_MS,
          "Timed out while loading your session.",
        );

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

      data = response.data;
    } catch (caughtError) {
      try {
        data = await postBackendJson<{ session: Session; user: Pick<User, "id" | "email" | "user_metadata"> }>("/api/auth/login", {
          email,
          password,
        });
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

  const signUp = useCallback(async ({ email, password, fullName, role, subscriptionPlanId, subscriptionBillingCycle, subscriptionAmountCents, subscriptionCurrency }: SignUpPayload): Promise<SignUpResult> => {
    setError(null);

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
          subscription_plan_id: subscriptionPlanId ?? null,
          subscription_billing_cycle: subscriptionBillingCycle ?? null,
          subscription_amount_cents: subscriptionAmountCents ?? null,
          subscription_currency: subscriptionCurrency ?? null,
          subscription_status: subscriptionPlanId ? "pending_payment" : null,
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

    setSession(data.session);

    return {
      role,
      requiresEmailVerification: !data.session,
    };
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

  const contextValue = useMemo<AuthContextValue>(
    () => ({
      session,
      user,
      profile,
      isLoading,
      error,
      signIn,
      signUp,
      signOut,
      refreshProfile,
    }),
    [session, user, profile, isLoading, error, signIn, signUp, signOut, refreshProfile],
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

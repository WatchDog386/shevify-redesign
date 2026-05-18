import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { normalizeAvatarUrl } from "@/lib/avatarUrl";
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
  };
};

const getAvatarUrl = (user: User): string | undefined => {
  const metadata = user.user_metadata as Record<string, unknown> | undefined;
  return normalizeAvatarUrl(typeof metadata?.avatar_url === "string" ? metadata.avatar_url : undefined);
};

const mergeProfileWithUser = (baseProfile: UserProfile, user: User): UserProfile => {
  return {
    ...baseProfile,
    avatar_url: getAvatarUrl(user),
  };
};

const ensureActiveProfile = async (profile: UserProfile): Promise<UserProfile> => {
  if (profile.is_suspended) {
    await supabase?.auth.signOut();
    throw new Error("This account is suspended. Contact support.");
  }

  return profile;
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

        const { data, error: sessionError } = await supabase.auth.getSession();

        if (!isMounted) {
          return;
        }

        if (sessionError) {
          setError(sessionError.message);
          return;
        }

        await hydrateSession(data.session);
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
          await hydrateSession(nextSession);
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

    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      throw new Error(signInError.message);
    }

    if (!data.user) {
      throw new Error("Sign in failed. Try again.");
    }

    const nextProfile = await ensureProfile(data.user);
    await ensureActiveProfile(nextProfile);

    setSession(data.session);
    setUser(data.user);
    setProfile(mergeProfileWithUser(nextProfile, data.user));

    return nextProfile.role;
  }, []);

  const signUp = useCallback(async ({ email, password, fullName, role }: SignUpPayload): Promise<SignUpResult> => {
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

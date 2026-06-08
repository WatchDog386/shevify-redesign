export type UserRole = "client" | "reviewer" | "editor";

export type SubscriptionStatus =
  | "inactive"
  | "pending_payment"
  | "active"
  | "past_due"
  | "canceled"
  | "expired";

export interface UserProfile {
  id: string;
  email: string | null;
  full_name: string | null;
  role: UserRole;
  avatar_url?: string;
  created_at?: string;
  is_suspended?: boolean;
  subscriptionPlanId?: string | null;
  subscriptionBillingCycle?: "monthly" | "yearly" | null;
  subscriptionAmountCents?: number | null;
  subscriptionCurrency?: string | null;
  subscriptionReference?: string | null;
  subscriptionStatus?: SubscriptionStatus | null;
  subscriptionStartedAt?: string | null;
  subscriptionExpiresAt?: string | null;
  subscriptionCanceledAt?: string | null;
}

export const normalizeUserRole = (rawRole: unknown): UserRole => {
  if (rawRole === "reviewer" || rawRole === "editor") {
    return rawRole as UserRole;
  }

  return "client";
};

export const normalizeSubscriptionStatus = (rawStatus: unknown): SubscriptionStatus => {
  if (
    rawStatus === "inactive" ||
    rawStatus === "pending_payment" ||
    rawStatus === "active" ||
    rawStatus === "past_due" ||
    rawStatus === "canceled" ||
    rawStatus === "expired"
  ) {
    return rawStatus;
  }
  return "inactive";
};

export const getDashboardPath = (role: UserRole): string => {
  if (role === "reviewer") {
    return "/dashboard/reviewer/queue";
  }

  if (role === "editor") {
    return "/dashboard/editor";
  }

  return "/dashboard/client";
};

/**
 * Returns true when the user has access to the full dashboard.
 * Editors and reviewers are system owners and always have access.
 * Clients need an active, non-expired subscription.
 */
export const hasActiveSubscriptionAccess = (
  profile: UserProfile | null | undefined,
): boolean => {
  if (!profile) {
    return false;
  }

  if (profile.role === "editor" || profile.role === "reviewer") {
    return true;
  }

  if (profile.subscriptionStatus !== "active") {
    return false;
  }

  if (profile.subscriptionExpiresAt) {
    const expiresAt = new Date(profile.subscriptionExpiresAt).getTime();
    if (!Number.isNaN(expiresAt) && expiresAt <= Date.now()) {
      return false;
    }
  }

  return true;
};

/**
 * Returns true when the user is a client whose subscription still
 * needs to be activated (no active subscription, never paid, etc.).
 */
export const isClientAwaitingSubscription = (profile: UserProfile | null | undefined): boolean => {
  if (!profile) {
    return false;
  }
  if (profile.role !== "client") {
    return false;
  }
  return !hasActiveSubscriptionAccess(profile);
};

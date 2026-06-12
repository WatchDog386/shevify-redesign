export type UserRole = "client" | "reviewer" | "editor";

export type SubscriptionStatus =
  | "inactive"
  | "pending_payment"
  | "active"
  | "past_due"
  | "canceled"
  | "expired";

export type SubscriptionBillingCycle = "monthly" | "yearly";

export interface UserProfile {
  id: string;
  email: string | null;
  full_name: string | null;
  role: UserRole;
  is_suspended?: boolean;
  // Subscription fields
  subscription_plan_id?: string | null;
  subscription_billing_cycle?: SubscriptionBillingCycle | null;
  subscription_amount_cents?: number | null;
  subscription_currency?: string | null;
  subscription_reference?: string | null;
  subscription_status?: SubscriptionStatus | null;
  subscription_started_at?: string | null;
  subscription_expires_at?: string | null;
  subscription_canceled_at?: string | null;
}

export const normalizeRole = (value: unknown): UserRole => {
  if (value === "reviewer" || value === "editor") {
    return value;
  }

  return "client";
};

export const normalizeSubscriptionStatus = (value: unknown): SubscriptionStatus => {
  if (
    value === "inactive" ||
    value === "pending_payment" ||
    value === "active" ||
    value === "past_due" ||
    value === "canceled" ||
    value === "expired"
  ) {
    return value;
  }

  return "inactive";
};

export const normalizeBillingCycle = (value: unknown): SubscriptionBillingCycle | null => {
  if (value === "monthly" || value === "yearly") {
    return value;
  }
  return null;
};

/**
 * Returns true when the user has access to the dashboard based on role + subscription.
 * Editors and reviewers are system owners and always have access.
 * Clients must have an active, non-expired subscription.
 */
export const hasActiveSubscriptionAccess = (profile: UserProfile | null | undefined): boolean => {
  if (!profile) {
    return false;
  }

  if (profile.role === "editor" || profile.role === "reviewer") {
    return true;
  }

  if (profile.subscription_status !== "active") {
    return false;
  }

  if (profile.subscription_expires_at) {
    const expiresAt = new Date(profile.subscription_expires_at).getTime();
    if (!Number.isNaN(expiresAt) && expiresAt <= Date.now()) {
      return false;
    }
  }

  return true;
};

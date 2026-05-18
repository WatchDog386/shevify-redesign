export type UserRole = "client" | "reviewer" | "editor";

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
  subscriptionStatus?: string | null;
}

export const normalizeUserRole = (rawRole: unknown): UserRole => {
  if (rawRole === "reviewer" || rawRole === "editor") {
    return rawRole as UserRole;
  }

  return "client";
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

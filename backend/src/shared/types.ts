export type UserRole = "client" | "reviewer" | "editor";

export interface UserProfile {
  id: string;
  email: string | null;
  full_name: string | null;
  role: UserRole;
  is_suspended?: boolean;
}

export const normalizeRole = (value: unknown): UserRole => {
  if (value === "reviewer" || value === "editor") {
    return value;
  }

  return "client";
};

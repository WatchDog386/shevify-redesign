import { loadClientDashboardData, loadEditorDashboardData, loadReviewerDashboardData } from "@/lib/dashboardSupabase";

export const fetchAuthorizedJson = async <T>(path: string, accessToken: string): Promise<T> => {
  if (path === "/api/dashboard/client") {
    return (await loadClientDashboardData(accessToken)) as T;
  }

  if (path === "/api/dashboard/reviewer") {
    return (await loadReviewerDashboardData(accessToken)) as T;
  }

  if (path === "/api/dashboard/editor") {
    return (await loadEditorDashboardData(accessToken)) as T;
  }

  throw new Error(`Unsupported frontend-only endpoint: ${path}`);
};

export const postAuthorizedJson = async <TResponse, TBody = unknown>(): Promise<TResponse> => {
  throw new Error("Backend mutations are handled by Supabase helpers in frontend-only mode.");
};

export const patchAuthorizedJson = async <TResponse, TBody = unknown>(): Promise<TResponse> => {
  throw new Error("Backend mutations are handled by Supabase helpers in frontend-only mode.");
};

export const deleteAuthorizedJson = async <TResponse = unknown>(): Promise<TResponse> => {
  throw new Error("Backend mutations are handled by Supabase helpers in frontend-only mode.");
};

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { fetchAuthorizedJson } from "@/lib/api";
import { getClientRequests, type ClientRequestRecord } from "@/lib/dashboardApi";

export interface ClientDashboardData {
  metrics?: {
    active_projects?: number;
    waiting_review?: number;
    completed_this_month?: number;
    avg_turnaround_days?: number;
  };
  requests?: ClientRequestRecord[];
}

export const useClientDashboardData = () => {
  const { session, profile } = useAuth();
  const [data, setData] = useState<ClientDashboardData>({});
  const [requests, setRequests] = useState<ClientRequestRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const load = async (accessToken: string) => {
    setIsLoading(true);

    try {
      const [dashboardResponse, requestResponse] = await Promise.all([
        fetchAuthorizedJson<ClientDashboardData>("/api/dashboard/client", accessToken),
        getClientRequests(accessToken),
      ]);

      setData(dashboardResponse);
      setRequests(requestResponse);
      setError(null);
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Unable to load client dashboard";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!session?.access_token) {
      return;
    }

    void load(session.access_token);
  }, [session?.access_token]);

  const stats = useMemo(
    () => [
      { label: "Active Projects", value: `${data.metrics?.active_projects ?? 0}`, change: "Currently in progress" },
      { label: "Awaiting Review", value: `${data.metrics?.waiting_review ?? 0}`, change: "Needs your approval" },
      { label: "Completed This Month", value: `${data.metrics?.completed_this_month ?? 0}`, change: "Delivered successfully" },
      { label: "Avg Turnaround", value: `${data.metrics?.avg_turnaround_days ?? 0} days`, change: "Across latest edits" },
    ],
    [data.metrics],
  );

  const firstName = profile?.full_name?.trim().split(/\s+/)[0] ?? "there";
  const refresh = async () => {
    if (!session?.access_token) {
      return;
    }

    await load(session.access_token);
  };

  return {
    data,
    error,
    isLoading,
    stats,
    requests,
    firstName,
    refresh,
  };
};

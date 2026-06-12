import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { fetchAuthorizedJson } from "@/lib/api";
import { getEditorAssignments, type EditorAssignmentRecord } from "@/lib/dashboardApi";
import { type EditorDashboardData, getEditorStats } from "./editorShared";

const fallbackActivity: NonNullable<EditorDashboardData["activity"]> = [
  {
    id: "act-1",
    action: "No production notes yet. Updates will appear once work starts.",
    timestamp: new Date().toISOString(),
  },
];

export const useEditorWorkspaceData = () => {
  const { session } = useAuth();
  const [data, setData] = useState<EditorDashboardData>({});
  const [assignments, setAssignments] = useState<EditorAssignmentRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const load = useCallback(async (accessToken: string) => {
    setIsLoading(true);

    try {
      const [dashboardResponse, assignmentResponse] = await Promise.all([
        fetchAuthorizedJson<EditorDashboardData>("/api/dashboard/editor", accessToken),
        getEditorAssignments(accessToken),
      ]);

      setData(dashboardResponse);
      setAssignments(assignmentResponse);
      setError(null);
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Unable to load editor workspace";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!session?.access_token) {
      return;
    }

    void load(session.access_token);
  }, [load, session?.access_token]);

  const refresh = useCallback(async () => {
    if (!session?.access_token) {
      return;
    }

    await load(session.access_token);
  }, [load, session?.access_token]);

  const stats = useMemo(() => getEditorStats(data.metrics), [data.metrics]);
  const activity = useMemo(() => ((data.activity ?? []).length > 0 ? data.activity! : fallbackActivity), [data.activity]);

  return {
    data,
    assignments,
    activity,
    stats,
    error,
    isLoading,
    refresh,
    accessToken: session?.access_token ?? null,
  };
};

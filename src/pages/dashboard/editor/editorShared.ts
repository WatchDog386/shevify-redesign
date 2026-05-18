import type { EditorAssignmentRecord } from "@/lib/dashboardApi";

export interface EditorDashboardData {
  metrics?: {
    assigned_jobs?: number;
    delivered_this_week?: number;
    awaiting_feedback?: number;
    overdue?: number;
  };
  activity?: Array<{
    id: string;
    action: string;
    timestamp: string;
  }>;
}

export const editorStatusToneMap: Record<string, string> = {
  submitted: "bg-cyan-500/10 text-cyan-200 border-cyan-500/20",
  assigned: "bg-slate-500/10 text-slate-200 border-slate-500/25",
  in_edit: "bg-violet-500/10 text-violet-200 border-violet-500/20",
  in_review: "bg-blue-500/10 text-blue-200 border-blue-500/20",
  revision_requested: "bg-amber-500/10 text-amber-200 border-amber-500/25",
  delivered: "bg-emerald-500/10 text-emerald-200 border-emerald-500/20",
};

export const formatDate = (value?: string | null): string => {
  if (!value) {
    return "No due date";
  }

  return new Date(value).toLocaleDateString();
};

export const formatDateTime = (value: string): string => {
  return new Date(value).toLocaleString();
};

export const getEditorStats = (metrics?: EditorDashboardData["metrics"]) => {
  return [
    { label: "Assigned Jobs", value: `${metrics?.assigned_jobs ?? 0}`, change: "Current active queue" },
    { label: "Delivered This Week", value: `${metrics?.delivered_this_week ?? 0}`, change: "Recent completions" },
    { label: "Awaiting Feedback", value: `${metrics?.awaiting_feedback ?? 0}`, change: "Client response pending" },
    { label: "Overdue", value: `${metrics?.overdue ?? 0}`, change: "Needs attention" },
  ];
};

export const toRelativeHours = (isoDate: string): string => {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const hours = Math.max(1, Math.round(diffMs / (1000 * 60 * 60)));
  return `${hours}h ago`;
};

export const activeAssignableStatuses = new Set<EditorAssignmentRecord["status"]>([
  "assigned",
  "in_edit",
  "in_review",
  "revision_requested",
]);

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
  submitted: "bg-[#edf3f8] text-[#4f6b81]",
  assigned: "bg-[#eaf6ff] text-[#1d5f97]",
  in_edit: "bg-[#dff6ff] text-[#116a82]",
  in_review: "bg-[#eef7ea] text-[#2d6d2d]",
  revision_requested: "bg-[#fff0f1] text-[#9c2f3b]",
  delivered: "bg-[#e9f8f0] text-[#1f7a52]",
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

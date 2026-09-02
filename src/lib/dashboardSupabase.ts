import { supabase } from "@/lib/supabase";
import { normalizeAvatarUrl } from "@/lib/avatarUrl";

export interface ClientRequestRecord {
  id: string;
  title: string;
  description?: string | null;
  target_format?: string | null;
  priority: "low" | "normal" | "high";
  status: string;
  due_at?: string | null;
  created_at: string;
  updated_at: string;
  editor_name?: string | null;
  message_count?: number;
  feedback_count?: number;
  upload_count?: number;
  latest_payment?: {
    status: string;
    amount_cents: number;
  } | null;
}

export interface RequestMessageRecord {
  id: string;
  request_id: string;
  sender_id: string;
  body: string;
  created_at: string;
}

export interface RequestFeedbackRecord {
  id: string;
  request_id: string;
  author_id: string;
  decision: "approved" | "revision_requested" | "comment";
  note: string;
  created_at: string;
}

export interface RequestUploadRecord {
  id: string;
  request_id: string;
  uploaded_by: string;
  file_name: string;
  file_url?: string | null;
  file_type?: string | null;
  file_size_bytes?: number | null;
  processing_status: "uploaded" | "processing" | "ready" | "failed";
  created_at: string;
}

export interface ReviewerQueueRecord {
  id: string;
  title: string;
  status: string;
  priority: string;
  due_at?: string | null;
  created_at: string;
  updated_at: string;
  client_id: string;
  editor_id?: string | null;
  client_name: string;
  editor_name?: string | null;
}

export interface EditorAssignmentRecord {
  id: string;
  title: string;
  status: string;
  due_at?: string | null;
  priority: string;
  created_at: string;
  updated_at: string;
  client_id?: string;
  client_name?: string;
  reviewer_id?: string | null;
  reviewer_name?: string | null;
}

export interface PaymentRecord {
  id: string;
  request_id: string;
  client_id: string;
  amount_cents: number;
  currency: string;
  status: "pending" | "paid" | "failed" | "refunded";
  provider?: string | null;
  provider_reference?: string | null;
  note?: string | null;
  reviewed_by?: string | null;
  paid_at?: string | null;
  created_at: string;
  updated_at: string;
  request_title: string;
  request_status: string;
  client_name: string;
}

export interface ManagedUserRecord {
  id: string;
  email: string | null;
  full_name: string | null;
  role: "client" | "reviewer" | "editor";
  is_suspended: boolean;
  created_at?: string;
}

export interface ManagedUserRoleCounts {
  client: number;
  reviewer: number;
  editor: number;
  suspended: number;
  total: number;
}

export interface ReviewerProjectRecord {
  id: string;
  title: string;
  status: string;
  priority: string;
  due_at?: string | null;
  created_at: string;
  updated_at: string;
  client_name: string;
  reviewer_name?: string | null;
  editor_name?: string | null;
  assignment_state: "assigned" | "unassigned";
  uploaded_count: number;
  is_uploaded: boolean;
  latest_upload_status?: string | null;
  review_count: number;
  is_reviewed: boolean;
  latest_review_decision?: string | null;
}

export interface ReviewerProjectMetrics {
  total: number;
  assigned: number;
  unassigned: number;
  uploaded: number;
  reviewed: number;
}

export type DashboardMetrics = {
  active_projects?: number;
  waiting_review?: number;
  completed_this_month?: number;
  avg_turnaround_days?: number;
  incoming_requests?: number;
  assigned_today?: number;
  qa_pending?: number;
  active_editors?: number;
  assigned_jobs?: number;
  delivered_this_week?: number;
  awaiting_feedback?: number;
  overdue?: number;
};

export interface ClientDashboardData {
  metrics?: DashboardMetrics;
  requests?: Array<{
    id: string;
    title: string;
    status: string;
    updated_at: string;
    editor_name?: string | null;
  }>;
}

export interface ReviewerDashboardData {
  metrics?: DashboardMetrics;
  pending?: Array<{
    id: string;
    title: string;
    status: string;
    requested_by?: string | null;
    priority?: string | null;
  }>;
  editors?: Array<{
    id: string;
    full_name: string;
    active_tasks: number;
  }>;
}

export interface EditorDashboardData {
  metrics?: DashboardMetrics;
  activity?: Array<{
    id: string;
    action: string;
    timestamp: string;
  }>;
}

const currentUser = async (accessToken: string) => {
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const { data, error } = await supabase.auth.getUser(accessToken);

  if (error || !data.user) {
    throw new Error(error?.message ?? "Invalid or expired access token");
  }

  return data.user;
};

const fetchProfilesByIds = async (ids: string[]): Promise<Map<string, { full_name: string | null }>> => {
  if (!supabase || ids.length === 0) {
    return new Map();
  }

  const { data, error } = await supabase.from("profiles").select("id, full_name").in("id", ids);

  if (error) {
    throw error;
  }

  return new Map((data ?? []).map((profile) => [profile.id, { full_name: profile.full_name ?? null }]));
};

const countByRequestId = (rows: Array<{ request_id: string }>): Map<string, number> => {
  const counts = new Map<string, number>();

  for (const row of rows) {
    counts.set(row.request_id, (counts.get(row.request_id) ?? 0) + 1);
  }

  return counts;
};

const latestByRequestId = <T extends { request_id: string; created_at?: string }>(rows: T[]): Map<string, T> => {
  const latest = new Map<string, T>();

  for (const row of rows) {
    const existing = latest.get(row.request_id);
    if (!existing) {
      latest.set(row.request_id, row);
      continue;
    }

    const currentTime = row.created_at ? new Date(row.created_at).getTime() : 0;
    const existingTime = existing.created_at ? new Date(existing.created_at).getTime() : 0;

    if (currentTime >= existingTime) {
      latest.set(row.request_id, row);
    }
  }

  return latest;
};

export const loadClientDashboardData = async (accessToken: string): Promise<ClientDashboardData> => {
  const user = await currentUser(accessToken);

  const [activeProjects, waitingReview, completedThisMonth, completedRows, latestRequests] = await Promise.all([
    supabase
      .from("video_requests")
      .select("id", { count: "exact", head: true })
      .eq("client_id", user.id)
      .in("status", ["submitted", "assigned", "in_edit", "in_review", "revision_requested"]),
    supabase
      .from("video_requests")
      .select("id", { count: "exact", head: true })
      .eq("client_id", user.id)
      .eq("status", "in_review"),
    supabase
      .from("video_requests")
      .select("id", { count: "exact", head: true })
      .eq("client_id", user.id)
      .eq("status", "delivered")
      .gte("updated_at", new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString()),
    supabase
      .from("video_requests")
      .select("created_at, completed_at")
      .eq("client_id", user.id)
      .not("completed_at", "is", null),
    supabase
      .from("video_requests")
      .select("id, title, status, updated_at, editor_id")
      .eq("client_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(10),
  ]);

  if (activeProjects.error || waitingReview.error || completedThisMonth.error || completedRows.error || latestRequests.error) {
    throw activeProjects.error ?? waitingReview.error ?? completedThisMonth.error ?? completedRows.error ?? latestRequests.error;
  }

  const durations = (completedRows.data ?? [])
    .map((row) => {
      const createdAt = row.created_at ? new Date(row.created_at).getTime() : NaN;
      const completedAt = row.completed_at ? new Date(row.completed_at).getTime() : NaN;

      if (Number.isNaN(createdAt) || Number.isNaN(completedAt) || completedAt < createdAt) {
        return null;
      }

      return (completedAt - createdAt) / (1000 * 60 * 60 * 24);
    })
    .filter((value): value is number => value !== null);

  const averageTurnaround = durations.length > 0 ? Math.max(1, Math.round(durations.reduce((sum, days) => sum + days, 0) / durations.length)) : 0;

  return {
    metrics: {
      active_projects: activeProjects.count ?? 0,
      waiting_review: waitingReview.count ?? 0,
      completed_this_month: completedThisMonth.count ?? 0,
      avg_turnaround_days: averageTurnaround,
    },
    requests: (latestRequests.data ?? []).map((request) => ({
      id: request.id,
      title: request.title,
      status: request.status,
      updated_at: request.updated_at,
      editor_name: null,
    })),
  };
};

export const loadReviewerDashboardData = async (accessToken: string): Promise<ReviewerDashboardData> => {
  const user = await currentUser(accessToken);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [incomingRequests, assignedToday, qaPending, editorsCount, pendingRows, editorRows] = await Promise.all([
    supabase.from("video_requests").select("id", { count: "exact", head: true }).eq("status", "submitted"),
    supabase.from("video_requests").select("id", { count: "exact", head: true }).eq("reviewer_id", user.id).gte("assigned_at", today.toISOString()),
    supabase.from("video_requests").select("id", { count: "exact", head: true }).eq("status", "in_review"),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "editor"),
    supabase
      .from("video_requests")
      .select("id, title, status, client_id, priority")
      .in("status", ["submitted", "in_review", "revision_requested"])
      .order("created_at", { ascending: true })
      .limit(12),
    supabase.from("profiles").select("id, full_name").eq("role", "editor").limit(20),
  ]);

  if (incomingRequests.error || assignedToday.error || qaPending.error || editorsCount.error || pendingRows.error || editorRows.error) {
    throw incomingRequests.error ?? assignedToday.error ?? qaPending.error ?? editorsCount.error ?? pendingRows.error ?? editorRows.error;
  }

  const pending = pendingRows.data ?? [];
  const editorProfiles = editorRows.data ?? [];
  const clientIds = Array.from(new Set(pending.map((request) => request.client_id).filter(Boolean))) as string[];
  const clientProfiles = clientIds.length ? await fetchProfilesByIds(clientIds) : new Map();

  const editorLoad = await Promise.all(
    editorProfiles.map(async (editor) => {
      const { count } = await supabase
        .from("video_requests")
        .select("id", { count: "exact", head: true })
        .eq("editor_id", editor.id)
        .in("status", ["assigned", "in_edit", "in_review", "revision_requested"]);

      return {
        id: editor.id,
        full_name: editor.full_name ?? "Editor",
        active_tasks: count ?? 0,
      };
    }),
  );

  return {
    metrics: {
      incoming_requests: incomingRequests.count ?? 0,
      assigned_today: assignedToday.count ?? 0,
      qa_pending: qaPending.count ?? 0,
      active_editors: editorsCount.count ?? 0,
    },
    pending: pending.map((request) => ({
      id: request.id,
      title: request.title,
      status: request.status,
      requested_by: request.client_id ? clientProfiles.get(request.client_id)?.full_name ?? "Client" : "Client",
      priority: request.priority ?? "normal",
    })),
    editors: editorLoad,
  };
};

export const loadEditorDashboardData = async (accessToken: string): Promise<EditorDashboardData> => {
  const user = await currentUser(accessToken);
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 7);

  const [assignedJobs, deliveredThisWeek, awaitingFeedback, overdue] = await Promise.all([
    supabase.from("video_requests").select("id", { count: "exact", head: true }).eq("editor_id", user.id).in("status", ["assigned", "in_edit", "in_review", "revision_requested"]),
    supabase.from("video_requests").select("id", { count: "exact", head: true }).eq("editor_id", user.id).eq("status", "delivered").gte("completed_at", weekStart.toISOString()),
    supabase.from("video_requests").select("id", { count: "exact", head: true }).eq("editor_id", user.id).eq("status", "in_review"),
    supabase.from("video_requests").select("id", { count: "exact", head: true }).eq("editor_id", user.id).lt("due_at", new Date().toISOString()).in("status", ["assigned", "in_edit", "in_review", "revision_requested"]),
  ]);

  if (assignedJobs.error || deliveredThisWeek.error || awaitingFeedback.error || overdue.error) {
    throw assignedJobs.error ?? deliveredThisWeek.error ?? awaitingFeedback.error ?? overdue.error;
  }

  const { data: activityRows, error: activityError } = await supabase
    .from("review_comments")
    .select("id, message, created_at")
    .eq("author_id", user.id)
    .order("created_at", { ascending: false })
    .limit(8);

  if (activityError) {
    throw activityError;
  }

  return {
    metrics: {
      assigned_jobs: assignedJobs.count ?? 0,
      delivered_this_week: deliveredThisWeek.count ?? 0,
      awaiting_feedback: awaitingFeedback.count ?? 0,
      overdue: overdue.count ?? 0,
    },
    activity: (activityRows ?? []).map((row) => ({
      id: row.id,
      action: row.message,
      timestamp: row.created_at,
    })),
  };
};

export const getClientRequests = async (accessToken: string): Promise<ClientRequestRecord[]> => {
  const user = await currentUser(accessToken);

  const { data: requests, error } = await supabase
    .from("video_requests")
    .select("id, title, description, target_format, priority, status, due_at, created_at, updated_at, editor_id")
    .eq("client_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) {
    throw error;
  }

  const requestRows = requests ?? [];
  const requestIds = requestRows.map((request) => request.id);
  const editorIds = Array.from(new Set(requestRows.map((request) => request.editor_id).filter(Boolean))) as string[];

  const [messageRows, feedbackRows, uploadRows, paymentRows, editorProfiles] = await Promise.all([
    requestIds.length ? supabase.from("request_messages").select("request_id").in("request_id", requestIds) : Promise.resolve({ data: [] as Array<{ request_id: string }>, error: null }),
    requestIds.length ? supabase.from("request_feedback").select("request_id").in("request_id", requestIds) : Promise.resolve({ data: [] as Array<{ request_id: string }>, error: null }),
    requestIds.length ? supabase.from("request_uploads").select("request_id").in("request_id", requestIds) : Promise.resolve({ data: [] as Array<{ request_id: string }>, error: null }),
    requestIds.length
      ? supabase
          .from("payments")
          .select("request_id, status, amount_cents, created_at")
          .in("request_id", requestIds)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] as Array<{ request_id: string; status: string; amount_cents: number; created_at: string }>, error: null }),
    fetchProfilesByIds(editorIds),
  ]);

  if (messageRows.error || feedbackRows.error || uploadRows.error || paymentRows.error) {
    throw messageRows.error ?? feedbackRows.error ?? uploadRows.error ?? paymentRows.error;
  }

  const messageCountByRequest = countByRequestId(messageRows.data ?? []);
  const feedbackCountByRequest = countByRequestId(feedbackRows.data ?? []);
  const uploadCountByRequest = countByRequestId(uploadRows.data ?? []);
  const latestPaymentByRequest = latestByRequestId(paymentRows.data ?? []);

  return requestRows.map((request) => ({
    ...request,
    editor_name: request.editor_id ? editorProfiles.get(request.editor_id)?.full_name ?? null : null,
    message_count: messageCountByRequest.get(request.id) ?? 0,
    feedback_count: feedbackCountByRequest.get(request.id) ?? 0,
    upload_count: uploadCountByRequest.get(request.id) ?? 0,
    latest_payment: latestPaymentByRequest.has(request.id)
      ? {
          status: latestPaymentByRequest.get(request.id)!.status,
          amount_cents: latestPaymentByRequest.get(request.id)!.amount_cents,
        }
      : null,
  }));
};

export const createVideoRequest = async (
  accessToken: string,
  payload: {
    title: string;
    description?: string;
    target_format?: string;
    due_at?: string;
    priority?: "low" | "normal" | "high";
  },
) => {
  const user = await currentUser(accessToken);

  const { data, error } = await supabase
    .from("video_requests")
    .insert({
      client_id: user.id,
      title: payload.title,
      description: payload.description ?? null,
      target_format: payload.target_format ?? null,
      due_at: payload.due_at ?? null,
      priority: payload.priority ?? "normal",
      status: "submitted",
    })
    .select("id, title, status, created_at")
    .single();

  if (error || !data) {
    throw error ?? new Error("Could not create request");
  }

  return { request: data };
};

export const getReviewerQueue = async (accessToken: string): Promise<ReviewerQueueRecord[]> => {
  const user = await currentUser(accessToken);

  const { data: requests, error } = await supabase
    .from("video_requests")
    .select("id, title, status, priority, due_at, created_at, updated_at, client_id, editor_id")
    .in("status", ["submitted", "assigned", "in_edit", "in_review", "revision_requested"])
    .order("created_at", { ascending: true });

  if (error) {
    throw error;
  }

  const rows = requests ?? [];
  const userIds = Array.from(new Set(rows.flatMap((row) => [row.client_id, row.editor_id]).filter(Boolean))) as string[];
  const profiles = userIds.length ? await fetchProfilesByIds(userIds) : new Map();

  return rows.map((row) => ({
    ...row,
    client_name: row.client_id ? profiles.get(row.client_id)?.full_name ?? "Client" : "Client",
    editor_name: row.editor_id ? profiles.get(row.editor_id)?.full_name ?? "Editor" : null,
  })).filter((row) => row.editor_id === user.id || row.client_id === user.id || row.status === "submitted");
};

export const getReviewerProjects = async (
  accessToken: string,
): Promise<{ projects: ReviewerProjectRecord[]; metrics: ReviewerProjectMetrics }> => {
  await currentUser(accessToken);

  const { data: rows, error } = await supabase
    .from("video_requests")
    .select("id, title, status, priority, due_at, created_at, updated_at, client_id, reviewer_id, editor_id")
    .order("updated_at", { ascending: false })
    .limit(300);

  if (error) {
    throw error;
  }

  const requests = rows ?? [];
  const requestIds = requests.map((row) => row.id);
  const userIds = Array.from(new Set(requests.flatMap((row) => [row.client_id, row.reviewer_id, row.editor_id]).filter(Boolean))) as string[];
  const [profiles, uploads, feedback] = await Promise.all([
    userIds.length ? fetchProfilesByIds(userIds) : new Map(),
    requestIds.length
      ? supabase.from("request_uploads").select("request_id, processing_status, created_at").in("request_id", requestIds).order("created_at", { ascending: false })
      : Promise.resolve({ data: [] as Array<{ request_id: string; processing_status: string; created_at: string }>, error: null }),
    requestIds.length
      ? supabase.from("request_feedback").select("request_id, decision, created_at").in("request_id", requestIds).order("created_at", { ascending: false })
      : Promise.resolve({ data: [] as Array<{ request_id: string; decision: string; created_at: string }>, error: null }),
  ]);

  if (uploads.error || feedback.error) {
    throw uploads.error ?? feedback.error;
  }

  const uploadByRequest = latestByRequestId((uploads.data ?? []).map((row) => ({ ...row, request_id: row.request_id })));
  const feedbackByRequest = latestByRequestId((feedback.data ?? []).map((row) => ({ ...row, request_id: row.request_id })));

  const projects = requests.map((row) => ({
    id: row.id,
    title: row.title,
    status: row.status,
    priority: row.priority,
    due_at: row.due_at,
    created_at: row.created_at,
    updated_at: row.updated_at,
    client_name: row.client_id ? profiles.get(row.client_id)?.full_name ?? "Client" : "Client",
    reviewer_name: row.reviewer_id ? profiles.get(row.reviewer_id)?.full_name ?? "Reviewer" : null,
    editor_name: row.editor_id ? profiles.get(row.editor_id)?.full_name ?? "Editor" : null,
    assignment_state: row.editor_id ? "assigned" : "unassigned",
    uploaded_count: (uploads.data ?? []).filter((upload) => upload.request_id === row.id).length,
    is_uploaded: (uploads.data ?? []).some((upload) => upload.request_id === row.id),
    latest_upload_status: uploadByRequest.get(row.id)?.processing_status ?? null,
    review_count: (feedback.data ?? []).filter((item) => item.request_id === row.id).length,
    is_reviewed: (feedback.data ?? []).some((item) => item.request_id === row.id),
    latest_review_decision: feedbackByRequest.get(row.id)?.decision ?? null,
  }));

  const assigned = projects.filter((project) => project.assignment_state === "assigned").length;

  return {
    projects,
    metrics: {
      total: projects.length,
      assigned,
      unassigned: projects.length - assigned,
      uploaded: projects.filter((project) => project.is_uploaded).length,
      reviewed: projects.filter((project) => project.is_reviewed).length,
    },
  };
};

export const getManagedUsers = async (
  accessToken: string,
): Promise<{ users: ManagedUserRecord[]; role_counts: ManagedUserRoleCounts }> => {
  await currentUser(accessToken);

  const { data, error } = await supabase.from("profiles").select("id, email, full_name, role, is_suspended, created_at").order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  const users = (data ?? []) as ManagedUserRecord[];

  return {
    users,
    role_counts: {
      client: users.filter((user) => user.role === "client").length,
      reviewer: users.filter((user) => user.role === "reviewer").length,
      editor: users.filter((user) => user.role === "editor").length,
      suspended: users.filter((user) => user.is_suspended).length,
      total: users.length,
    },
  };
};

export const createManagedUser = async (
  accessToken: string,
  payload: {
    email: string;
    full_name: string;
    role: "client" | "reviewer" | "editor";
    password: string;
  },
): Promise<{ user: ManagedUserRecord }> => {
  await currentUser(accessToken);

  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const { data: currentSessionData } = await supabase.auth.getSession();
  const previousSession = currentSessionData.session;

  const { data, error } = await supabase.auth.signUp({
    email: payload.email,
    password: payload.password,
    options: {
      data: {
        full_name: payload.full_name,
        role: payload.role,
      },
      emailRedirectTo: window.location.origin,
    },
  });

  if (error || !data.user) {
    throw error ?? new Error("Could not create user");
  }

  // Keep reviewer logged in after creating another user.
  if (previousSession?.access_token && previousSession.refresh_token) {
    const { error: restoreError } = await supabase.auth.setSession({
      access_token: previousSession.access_token,
      refresh_token: previousSession.refresh_token,
    });

    if (restoreError) {
      throw restoreError;
    }
  }

  const { data: createdProfile } = await supabase
    .from("profiles")
    .select("id, email, full_name, role, is_suspended, created_at")
    .eq("id", data.user.id)
    .maybeSingle();

  return {
    user: {
      id: data.user.id,
      email: createdProfile?.email ?? data.user.email ?? payload.email,
      full_name: createdProfile?.full_name ?? payload.full_name,
      role: (createdProfile?.role as ManagedUserRecord["role"]) ?? payload.role,
      is_suspended: Boolean(createdProfile?.is_suspended),
      created_at: createdProfile?.created_at,
    },
  };
};

export const setManagedUserSuspended = async (
  accessToken: string,
  userId: string,
  suspended: boolean,
) => {
  await currentUser(accessToken);

  const { data, error } = await supabase
    .from("profiles")
    .update({ is_suspended: suspended, updated_at: new Date().toISOString() })
    .eq("id", userId)
    .select("id, email, full_name, role, is_suspended, created_at")
    .single();

  if (error || !data) {
    throw error ?? new Error("Could not update suspension state");
  }

  return { user: data as ManagedUserRecord };
};

export const deleteManagedUser = async (accessToken: string, userId: string) => {
  await currentUser(accessToken);

  const { error } = await supabase.from("profiles").delete().eq("id", userId);

  if (error) {
    throw error;
  }
};

export const getEditorAssignments = async (accessToken: string): Promise<EditorAssignmentRecord[]> => {
  const user = await currentUser(accessToken);

  const { data: assignments, error } = await supabase
    .from("video_requests")
    .select("id, title, status, due_at, priority, created_at, updated_at, client_id, reviewer_id, editor_id")
    .eq("editor_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) {
    throw error;
  }

  const rows = assignments ?? [];
  const clientIds = Array.from(new Set(rows.map((row) => row.client_id).filter(Boolean))) as string[];
  const reviewerIds = Array.from(new Set(rows.map((row) => row.reviewer_id).filter(Boolean))) as string[];
  const [clientProfiles, reviewerProfiles] = await Promise.all([fetchProfilesByIds(clientIds), fetchProfilesByIds(reviewerIds)]);

  return rows.map((row) => ({
    ...row,
    client_name: row.client_id ? clientProfiles.get(row.client_id)?.full_name ?? "Client" : "Client",
    reviewer_name: row.reviewer_id ? reviewerProfiles.get(row.reviewer_id)?.full_name ?? "Reviewer" : null,
  }));
};

export const respondToEditorAssignment = async (
  accessToken: string,
  requestId: string,
  payload: { action: "accept" | "reject"; reason?: string },
) => {
  const user = await currentUser(accessToken);

  if (payload.action === "reject") {
    const reason = payload.reason?.trim();

    if (reason) {
      const { error: commentError } = await supabase
        .from("review_comments")
        .insert({ request_id: requestId, author_id: user.id, message: `Editor rejected assignment: ${reason}` });

      if (commentError) {
        throw commentError;
      }
    }
  }

  const updatePayload: Record<string, string | null> =
    payload.action === "accept"
      ? { status: "in_edit" }
      : { status: "submitted", editor_id: null, assigned_at: null };

  const { data, error } = await supabase
    .from("video_requests")
    .update(updatePayload)
    .eq("id", requestId)
    .eq("editor_id", user.id)
    .select("id, status, updated_at")
    .single();

  if (error || !data) {
    throw error ?? new Error("Could not update assignment");
  }

  return { request: data };
};

export const assignRequestToEditor = async (accessToken: string, requestId: string, editorId: string) => {
  await currentUser(accessToken);

  const { data, error } = await supabase
    .from("video_requests")
    .update({ editor_id: editorId, status: "assigned", assigned_at: new Date().toISOString() })
    .eq("id", requestId)
    .select("id, status, editor_id")
    .single();

  if (error || !data) {
    throw error ?? new Error("Could not assign request");
  }

  return { request: data };
};

export const updateRequestStatus = async (accessToken: string, requestId: string, status: string) => {
  await currentUser(accessToken);

  const updatePayload: Record<string, string | null> = { status };

  if (status === "delivered") {
    updatePayload.completed_at = new Date().toISOString();
  }

  const { data, error } = await supabase
    .from("video_requests")
    .update(updatePayload)
    .eq("id", requestId)
    .select("id, status, updated_at")
    .single();

  if (error || !data) {
    throw error ?? new Error("Could not update request status");
  }

  return { request: data };
};

export const getRequestMessages = async (accessToken: string, requestId: string): Promise<RequestMessageRecord[]> => {
  const { data, error } = await supabase.from("request_messages").select("id, request_id, sender_id, body, created_at").eq("request_id", requestId).order("created_at", { ascending: true });

  if (error) {
    throw error;
  }

  return data ?? [];
};

export const createRequestMessage = async (accessToken: string, requestId: string, body: string) => {
  const user = await currentUser(accessToken);

  const { data, error } = await supabase
    .from("request_messages")
    .insert({ request_id: requestId, sender_id: user.id, body })
    .select("id, request_id, sender_id, body, created_at")
    .single();

  if (error || !data) {
    throw error ?? new Error("Could not send message");
  }

  return { message: data };
};

export const getRequestFeedback = async (accessToken: string, requestId: string): Promise<RequestFeedbackRecord[]> => {
  const { data, error } = await supabase.from("request_feedback").select("id, request_id, author_id, decision, note, created_at").eq("request_id", requestId).order("created_at", { ascending: true });

  if (error) {
    throw error;
  }

  return data ?? [];
};

export const createRequestFeedback = async (
  accessToken: string,
  requestId: string,
  payload: { decision: "approved" | "revision_requested" | "comment"; note: string },
) => {
  const user = await currentUser(accessToken);

  const { data, error } = await supabase
    .from("request_feedback")
    .insert({ request_id: requestId, author_id: user.id, decision: payload.decision, note: payload.note })
    .select("id, request_id, author_id, decision, note, created_at")
    .single();

  if (error || !data) {
    throw error ?? new Error("Could not save feedback");
  }

  return { feedback: data };
};

export const getRequestUploads = async (accessToken: string, requestId: string): Promise<RequestUploadRecord[]> => {
  const { data, error } = await supabase.from("request_uploads").select("id, request_id, uploaded_by, file_name, file_url, file_type, file_size_bytes, processing_status, created_at").eq("request_id", requestId).order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data ?? [];
};

export const createRequestUpload = async (
  accessToken: string,
  requestId: string,
  payload: {
    file_name: string;
    file_url?: string;
    file_type?: string;
    file_size_bytes?: number;
    processing_status?: "uploaded" | "processing" | "ready" | "failed";
  },
) => {
  const user = await currentUser(accessToken);

  const { data, error } = await supabase
    .from("request_uploads")
    .insert({
      request_id: requestId,
      uploaded_by: user.id,
      file_name: payload.file_name,
      file_url: payload.file_url ?? null,
      file_type: payload.file_type ?? null,
      file_size_bytes: payload.file_size_bytes ?? null,
      processing_status: payload.processing_status ?? "uploaded",
    })
    .select("id, request_id, uploaded_by, file_name, file_url, file_type, file_size_bytes, processing_status, created_at")
    .single();

  if (error || !data) {
    throw error ?? new Error("Could not save upload");
  }

  return { upload: data };
};

export const getPayments = async (accessToken: string): Promise<PaymentRecord[]> => {
  const user = await currentUser(accessToken);

  const { data: payments, error } = await supabase
    .from("payments")
    .select("id, request_id, client_id, amount_cents, currency, status, provider, provider_reference, note, reviewed_by, paid_at, created_at, updated_at")
    .eq("client_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  const rows = payments ?? [];
  const requestIds = Array.from(new Set(rows.map((row) => row.request_id)));
  const requestProfiles = requestIds.length
    ? await supabase.from("video_requests").select("id, title, status").in("id", requestIds)
    : { data: [] as Array<{ id: string; title: string; status: string }>, error: null };
  const clientProfiles = await fetchProfilesByIds([user.id]);

  if (requestProfiles.error) {
    throw requestProfiles.error;
  }

  const requestById = new Map((requestProfiles.data ?? []).map((request) => [request.id, request]));
  const clientName = clientProfiles.get(user.id)?.full_name ?? "Client";

  return rows.map((payment) => ({
    ...payment,
    request_title: requestById.get(payment.request_id)?.title ?? "Request",
    request_status: requestById.get(payment.request_id)?.status ?? "pending",
    client_name: clientName,
  }));
};

export const createPayment = async (
  accessToken: string,
  payload: {
    request_id: string;
    amount_cents: number;
    currency?: string;
    provider?: string;
    provider_reference?: string;
    note?: string;
  },
) => {
  const user = await currentUser(accessToken);

  const { data, error } = await supabase
    .from("payments")
    .insert({
      request_id: payload.request_id,
      client_id: user.id,
      amount_cents: payload.amount_cents,
      currency: payload.currency ?? "KES",
      provider: payload.provider ?? null,
      provider_reference: payload.provider_reference ?? null,
      note: payload.note ?? null,
    })
    .select("id, request_id, client_id, amount_cents, currency, status, provider, provider_reference, note, reviewed_by, paid_at, created_at, updated_at")
    .single();

  if (error || !data) {
    throw error ?? new Error("Could not create payment");
  }

  return { payment: data };
};

export const updatePaymentStatus = async (
  accessToken: string,
  paymentId: string,
  payload: {
    status: "pending" | "paid" | "failed" | "refunded";
    provider_reference?: string;
    note?: string;
  },
) => {
  const { data, error } = await supabase
    .from("payments")
    .update({
      status: payload.status,
      provider_reference: payload.provider_reference ?? null,
      note: payload.note ?? null,
      paid_at: payload.status === "paid" ? new Date().toISOString() : null,
    })
    .eq("id", paymentId)
    .select("id, request_id, client_id, amount_cents, currency, status, provider, provider_reference, note, reviewed_by, paid_at, created_at, updated_at")
    .single();

  if (error || !data) {
    throw error ?? new Error("Could not update payment");
  }

  return { payment: data };
};

export const updateMyProfile = async (
  accessToken: string,
  payload: { full_name?: string; email?: string },
) => {
  const user = await currentUser(accessToken);

  if (payload.email) {
    const { error } = await supabase.auth.updateUser({ email: payload.email });

    if (error) {
      throw error;
    }
  }

  if (payload.full_name) {
    const { error } = await supabase.auth.updateUser({ data: { full_name: payload.full_name } });

    if (error) {
      throw error;
    }
  }

  const { data, error } = await supabase
    .from("profiles")
    .update({
      ...(payload.full_name ? { full_name: payload.full_name } : {}),
      ...(payload.email ? { email: payload.email } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id)
    .select("id, email, full_name, role")
    .single();

  if (error || !data) {
    throw error ?? new Error("Could not update profile");
  }

  return { profile: data };
};

export const uploadProfileAvatar = async (
  accessToken: string,
  payload: {
    file_name: string;
    content_type: string;
    data_base64: string;
  },
) => {
  const user = await currentUser(accessToken);
  const fileBase = payload.file_name.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
  const extensionByType: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
  };
  const extension = extensionByType[payload.content_type] ?? "jpg";
  const storagePath = `${user.id}/${fileBase || "avatar"}-${Date.now()}.${extension}`;
  const payloadBase64 = payload.data_base64.includes(",") ? payload.data_base64.split(",").pop() ?? "" : payload.data_base64;
  const bytes = Uint8Array.from(atob(payloadBase64), (character) => character.charCodeAt(0));

  const uploadResult = await supabase.storage.from("avatars").upload(storagePath, bytes, {
    upsert: true,
    contentType: payload.content_type,
    cacheControl: "3600",
  });

  if (uploadResult.error) {
    throw uploadResult.error;
  }

  const { data: publicUrlData } = supabase.storage.from("avatars").getPublicUrl(storagePath);
  const avatarUrl = normalizeAvatarUrl(publicUrlData.publicUrl);

  const { error } = await supabase.auth.updateUser({
    data: {
      avatar_url: avatarUrl,
    },
  });

  if (error) {
    throw error;
  }

  return { avatar_url: avatarUrl };
};

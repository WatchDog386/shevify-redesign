import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import { supabaseAdmin } from "../lib/supabase.js";

const dashboardRoutes = Router();

dashboardRoutes.get("/client", authenticate, requireRole("client"), async (req, res) => {
  const userId = req.user!.id;

  const [activeProjects, waitingReview, completedThisMonth, completedRows, latestRequests] = await Promise.all([
    supabaseAdmin
      .from("video_requests")
      .select("id", { count: "exact", head: true })
      .eq("client_id", userId)
      .in("status", ["submitted", "assigned", "in_edit", "in_review", "revision_requested"]),
    supabaseAdmin
      .from("video_requests")
      .select("id", { count: "exact", head: true })
      .eq("client_id", userId)
      .eq("status", "in_review"),
    supabaseAdmin
      .from("video_requests")
      .select("id", { count: "exact", head: true })
      .eq("client_id", userId)
      .eq("status", "delivered")
      .gte("updated_at", new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString()),
    supabaseAdmin
      .from("video_requests")
      .select("created_at, completed_at")
      .eq("client_id", userId)
      .not("completed_at", "is", null),
    supabaseAdmin
      .from("video_requests")
      .select("id, title, status, updated_at, editor_id")
      .eq("client_id", userId)
      .order("updated_at", { ascending: false })
      .limit(10),
  ]);

  if (activeProjects.error || waitingReview.error || completedThisMonth.error || completedRows.error || latestRequests.error) {
    res.status(500).json({ message: "Could not load client dashboard data" });
    return;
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

  const averageTurnaround =
    durations.length > 0
      ? Math.max(1, Math.round(durations.reduce((sum, days) => sum + days, 0) / durations.length))
      : 0;

  res.json({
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
  });
});

dashboardRoutes.get("/reviewer", authenticate, requireRole("reviewer"), async (req, res) => {
  const reviewerId = req.user!.id;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [incomingRequests, assignedToday, qaPending, editorsCount, pendingRows, editorRows] = await Promise.all([
    supabaseAdmin
      .from("video_requests")
      .select("id", { count: "exact", head: true })
      .eq("status", "submitted"),
    supabaseAdmin
      .from("video_requests")
      .select("id", { count: "exact", head: true })
      .eq("reviewer_id", reviewerId)
      .gte("assigned_at", today.toISOString()),
    supabaseAdmin
      .from("video_requests")
      .select("id", { count: "exact", head: true })
      .eq("status", "in_review"),
    supabaseAdmin
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "editor"),
    supabaseAdmin
      .from("video_requests")
      .select("id, title, status, client_id, priority")
      .in("status", ["submitted", "in_review", "revision_requested"])
      .order("created_at", { ascending: true })
      .limit(12),
    supabaseAdmin.from("profiles").select("id, full_name").eq("role", "editor").limit(20),
  ]);

  if (incomingRequests.error || assignedToday.error || qaPending.error || editorsCount.error || pendingRows.error || editorRows.error) {
    res.status(500).json({ message: "Could not load reviewer dashboard data" });
    return;
  }

  const pending = pendingRows.data ?? [];
  const editorProfiles = editorRows.data ?? [];

  const clientIds = Array.from(new Set(pending.map((request) => request.client_id).filter(Boolean)));
  const { data: clientProfiles } = clientIds.length
    ? await supabaseAdmin.from("profiles").select("id, full_name").in("id", clientIds)
    : { data: [] as Array<{ id: string; full_name: string | null }> };

  const clientNameById = new Map((clientProfiles ?? []).map((profile) => [profile.id, profile.full_name ?? "Client"]));

  const editorLoad = await Promise.all(
    editorProfiles.map(async (editor) => {
      const { count } = await supabaseAdmin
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

  res.json({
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
      requested_by: request.client_id ? clientNameById.get(request.client_id) ?? "Client" : "Client",
      priority: request.priority ?? "normal",
    })),
    editors: editorLoad,
  });
});

dashboardRoutes.get("/editor", authenticate, requireRole("editor"), async (req, res) => {
  const editorId = req.user!.id;
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 7);

  const [assignedJobs, deliveredThisWeek, awaitingFeedback, overdue, assignmentsRows, activityRows] = await Promise.all([
    supabaseAdmin
      .from("video_requests")
      .select("id", { count: "exact", head: true })
      .eq("editor_id", editorId)
      .in("status", ["assigned", "in_edit", "in_review", "revision_requested"]),
    supabaseAdmin
      .from("video_requests")
      .select("id", { count: "exact", head: true })
      .eq("editor_id", editorId)
      .eq("status", "delivered")
      .gte("completed_at", weekStart.toISOString()),
    supabaseAdmin
      .from("video_requests")
      .select("id", { count: "exact", head: true })
      .eq("editor_id", editorId)
      .eq("status", "in_review"),
    supabaseAdmin
      .from("video_requests")
      .select("id", { count: "exact", head: true })
      .eq("editor_id", editorId)
      .lt("due_at", new Date().toISOString())
      .in("status", ["assigned", "in_edit", "in_review", "revision_requested"]),
    supabaseAdmin
      .from("video_requests")
      .select("id, title, status, due_at, reviewer_id")
      .eq("editor_id", editorId)
      .order("updated_at", { ascending: false })
      .limit(10),
    supabaseAdmin
      .from("review_comments")
      .select("id, message, created_at")
      .eq("author_id", editorId)
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  if (assignedJobs.error || deliveredThisWeek.error || awaitingFeedback.error || overdue.error || assignmentsRows.error || activityRows.error) {
    res.status(500).json({ message: "Could not load editor dashboard data" });
    return;
  }

  const assignments = assignmentsRows.data ?? [];
  const reviewerIds = Array.from(new Set(assignments.map((row) => row.reviewer_id).filter(Boolean)));
  const { data: reviewerProfiles } = reviewerIds.length
    ? await supabaseAdmin.from("profiles").select("id, full_name").in("id", reviewerIds)
    : { data: [] as Array<{ id: string; full_name: string | null }> };

  const reviewerNameById = new Map((reviewerProfiles ?? []).map((profile) => [profile.id, profile.full_name ?? "Reviewer"]));

  res.json({
    metrics: {
      assigned_jobs: assignedJobs.count ?? 0,
      delivered_this_week: deliveredThisWeek.count ?? 0,
      awaiting_feedback: awaitingFeedback.count ?? 0,
      overdue: overdue.count ?? 0,
    },
    assignments: assignments.map((assignment) => ({
      id: assignment.id,
      title: assignment.title,
      status: assignment.status,
      due_at: assignment.due_at,
      reviewer_name: assignment.reviewer_id ? reviewerNameById.get(assignment.reviewer_id) ?? "Reviewer" : "Reviewer",
    })),
    activity: (activityRows.data ?? []).map((item) => ({
      id: item.id,
      action: item.message,
      timestamp: item.created_at,
    })),
  });
});

export default dashboardRoutes;

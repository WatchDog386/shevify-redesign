import { Router } from "express";
import { z } from "zod";
import { supabaseAdmin } from "../lib/supabase.js";
import { authenticate } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import { requireActiveSubscription } from "../middleware/requireActiveSubscription.js";
import { hasActiveSubscriptionAccess } from "../shared/types.js";

const requestRoutes = Router();

interface RequestMemberRow {
  id: string;
  client_id: string;
  reviewer_id: string | null;
  editor_id: string | null;
}

const isRequestMember = (request: RequestMemberRow, userId: string): boolean => {
  return request.client_id === userId || request.reviewer_id === userId || request.editor_id === userId;
};

const loadRequestMembership = async (requestId: string): Promise<RequestMemberRow | null> => {
  const { data, error } = await supabaseAdmin
    .from("video_requests")
    .select("id, client_id, reviewer_id, editor_id")
    .eq("id", requestId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return data;
};

const createRequestSchema = z.object({
  title: z.string().min(3).max(120),
  description: z.string().max(5000).optional(),
  target_format: z.string().max(80).optional(),
  due_at: z.string().datetime().optional(),
  priority: z.enum(["low", "normal", "high"]).default("normal"),
});

const assignSchema = z.object({
  editor_id: z.string().uuid(),
});

const statusSchema = z.object({
  status: z.enum(["submitted", "assigned", "in_edit", "in_review", "revision_requested", "delivered"]),
});

const editorAssignmentResponseSchema = z.object({
  action: z.enum(["accept", "reject"]),
  reason: z.string().trim().max(2000).optional(),
});

const commentSchema = z.object({
  message: z.string().min(1).max(2000),
});

const messageSchema = z.object({
  body: z.string().min(1).max(4000),
});

const feedbackSchema = z.object({
  decision: z.enum(["approved", "revision_requested", "comment"]),
  note: z.string().min(1).max(3000),
});

const uploadSchema = z.object({
  file_name: z.string().min(1).max(220),
  file_url: z.string().max(2000).optional(),
  file_type: z.string().max(120).optional(),
  file_size_bytes: z.number().int().positive().optional(),
  processing_status: z.enum(["uploaded", "processing", "ready", "failed"]).default("uploaded"),
});

requestRoutes.get("/client", authenticate, requireRole("client"), requireActiveSubscription, async (req, res) => {
  const userId = req.user!.id;

  const { data: requests, error } = await supabaseAdmin
    .from("video_requests")
    .select("id, title, description, target_format, priority, status, due_at, created_at, updated_at, editor_id")
    .eq("client_id", userId)
    .order("updated_at", { ascending: false });

  if (error) {
    res.status(500).json({ message: "Could not load client requests" });
    return;
  }

  const requestRows = requests ?? [];
  const requestIds = requestRows.map((item) => item.id);
  const editorIds = Array.from(new Set(requestRows.map((item) => item.editor_id).filter(Boolean))) as string[];

  const [{ data: editors }, { data: messageRows }, { data: feedbackRows }, { data: uploadRows }, { data: paymentRows }] = await Promise.all([
    editorIds.length
      ? supabaseAdmin.from("profiles").select("id, full_name").in("id", editorIds)
      : Promise.resolve({ data: [] as Array<{ id: string; full_name: string | null }> }),
    requestIds.length
      ? supabaseAdmin.from("request_messages").select("request_id").in("request_id", requestIds)
      : Promise.resolve({ data: [] as Array<{ request_id: string }> }),
    requestIds.length
      ? supabaseAdmin.from("request_feedback").select("request_id").in("request_id", requestIds)
      : Promise.resolve({ data: [] as Array<{ request_id: string }> }),
    requestIds.length
      ? supabaseAdmin.from("request_uploads").select("request_id").in("request_id", requestIds)
      : Promise.resolve({ data: [] as Array<{ request_id: string }> }),
    requestIds.length
      ? supabaseAdmin
          .from("payments")
          .select("request_id, status, amount_cents, created_at")
          .in("request_id", requestIds)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] as Array<{ request_id: string; status: string; amount_cents: number; created_at: string }> }),
  ]);

  const editorNameById = new Map((editors ?? []).map((editor) => [editor.id, editor.full_name ?? "Editor"]));

  const countByRequest = (rows: Array<{ request_id: string }>) => {
    const map = new Map<string, number>();

    for (const row of rows) {
      map.set(row.request_id, (map.get(row.request_id) ?? 0) + 1);
    }

    return map;
  };

  const messageCountByRequest = countByRequest(messageRows ?? []);
  const feedbackCountByRequest = countByRequest(feedbackRows ?? []);
  const uploadCountByRequest = countByRequest(uploadRows ?? []);
  const latestPaymentByRequest = new Map<string, { status: string; amount_cents: number }>();

  for (const payment of paymentRows ?? []) {
    if (!latestPaymentByRequest.has(payment.request_id)) {
      latestPaymentByRequest.set(payment.request_id, {
        status: payment.status,
        amount_cents: payment.amount_cents,
      });
    }
  }

  res.json({
    requests: requestRows.map((request) => ({
      ...request,
      editor_name: request.editor_id ? editorNameById.get(request.editor_id) ?? "Editor" : null,
      message_count: messageCountByRequest.get(request.id) ?? 0,
      feedback_count: feedbackCountByRequest.get(request.id) ?? 0,
      upload_count: uploadCountByRequest.get(request.id) ?? 0,
      latest_payment: latestPaymentByRequest.get(request.id) ?? null,
    })),
  });
});

requestRoutes.get("/reviewer/queue", authenticate, requireRole("reviewer"), async (req, res) => {
  const { data: requests, error } = await supabaseAdmin
    .from("video_requests")
    .select("id, title, status, priority, due_at, created_at, updated_at, client_id, editor_id")
    .in("status", ["submitted", "assigned", "in_edit", "in_review", "revision_requested"])
    .order("created_at", { ascending: true });

  if (error) {
    res.status(500).json({ message: "Could not load reviewer queue" });
    return;
  }

  const rows = requests ?? [];
  const userIds = Array.from(new Set(rows.flatMap((row) => [row.client_id, row.editor_id]).filter(Boolean))) as string[];

  const { data: profiles } = userIds.length
    ? await supabaseAdmin.from("profiles").select("id, full_name").in("id", userIds)
    : { data: [] as Array<{ id: string; full_name: string | null }> };

  const nameById = new Map((profiles ?? []).map((profile) => [profile.id, profile.full_name ?? "User"]));

  res.json({
    requests: rows.map((row) => ({
      ...row,
      client_name: nameById.get(row.client_id) ?? "Client",
      editor_name: row.editor_id ? nameById.get(row.editor_id) ?? "Editor" : null,
    })),
  });
});

requestRoutes.get("/reviewer/projects", authenticate, requireRole("reviewer"), async (_req, res) => {
  const { data: requests, error } = await supabaseAdmin
    .from("video_requests")
    .select("id, title, status, priority, due_at, created_at, updated_at, client_id, reviewer_id, editor_id")
    .order("updated_at", { ascending: false })
    .limit(300);

  if (error) {
    res.status(500).json({ message: "Could not load reviewer projects" });
    return;
  }

  const rows = requests ?? [];
  const requestIds = rows.map((row) => row.id);
  const userIds = Array.from(
    new Set(rows.flatMap((row) => [row.client_id, row.reviewer_id, row.editor_id]).filter(Boolean)),
  ) as string[];

  const [{ data: profiles }, { data: uploads, error: uploadsError }, { data: feedback, error: feedbackError }] = await Promise.all([
    userIds.length
      ? supabaseAdmin.from("profiles").select("id, full_name").in("id", userIds)
      : Promise.resolve({ data: [] as Array<{ id: string; full_name: string | null }> }),
    requestIds.length
      ? supabaseAdmin
          .from("request_uploads")
          .select("request_id, processing_status, created_at")
          .in("request_id", requestIds)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] as Array<{ request_id: string; processing_status: string; created_at: string }>, error: null }),
    requestIds.length
      ? supabaseAdmin
          .from("request_feedback")
          .select("request_id, decision, created_at")
          .in("request_id", requestIds)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] as Array<{ request_id: string; decision: string; created_at: string }>, error: null }),
  ]);

  if (uploadsError || feedbackError) {
    res.status(500).json({ message: "Could not load reviewer project metadata" });
    return;
  }

  const nameById = new Map((profiles ?? []).map((profile) => [profile.id, profile.full_name ?? "User"]));

  const uploadCountByRequest = new Map<string, number>();
  const latestUploadStatusByRequest = new Map<string, string>();

  for (const upload of uploads ?? []) {
    uploadCountByRequest.set(upload.request_id, (uploadCountByRequest.get(upload.request_id) ?? 0) + 1);

    if (!latestUploadStatusByRequest.has(upload.request_id)) {
      latestUploadStatusByRequest.set(upload.request_id, upload.processing_status);
    }
  }

  const feedbackCountByRequest = new Map<string, number>();
  const latestFeedbackDecisionByRequest = new Map<string, string>();

  for (const item of feedback ?? []) {
    feedbackCountByRequest.set(item.request_id, (feedbackCountByRequest.get(item.request_id) ?? 0) + 1);

    if (!latestFeedbackDecisionByRequest.has(item.request_id)) {
      latestFeedbackDecisionByRequest.set(item.request_id, item.decision);
    }
  }

  const projects = rows.map((row) => {
    const uploadedCount = uploadCountByRequest.get(row.id) ?? 0;
    const reviewCount = feedbackCountByRequest.get(row.id) ?? 0;
    const assigned = Boolean(row.editor_id);
    const reviewedBySignal = row.status === "in_review" || row.status === "revision_requested" || row.status === "delivered";

    return {
      id: row.id,
      title: row.title,
      status: row.status,
      priority: row.priority,
      due_at: row.due_at,
      created_at: row.created_at,
      updated_at: row.updated_at,
      client_name: nameById.get(row.client_id) ?? "Client",
      reviewer_name: row.reviewer_id ? nameById.get(row.reviewer_id) ?? "Reviewer" : null,
      editor_name: row.editor_id ? nameById.get(row.editor_id) ?? "Editor" : null,
      assignment_state: assigned ? "assigned" : "unassigned",
      uploaded_count: uploadedCount,
      is_uploaded: uploadedCount > 0,
      latest_upload_status: latestUploadStatusByRequest.get(row.id) ?? null,
      review_count: reviewCount,
      is_reviewed: reviewCount > 0 || reviewedBySignal,
      latest_review_decision: latestFeedbackDecisionByRequest.get(row.id) ?? null,
    };
  });

  const metrics = {
    total: projects.length,
    assigned: projects.filter((project) => project.assignment_state === "assigned").length,
    unassigned: projects.filter((project) => project.assignment_state === "unassigned").length,
    uploaded: projects.filter((project) => project.is_uploaded).length,
    reviewed: projects.filter((project) => project.is_reviewed).length,
  };

  res.json({ projects, metrics });
});

requestRoutes.get("/editor/assignments", authenticate, requireRole("editor"), async (req, res) => {
  const userId = req.user!.id;

  const { data: assignments, error } = await supabaseAdmin
    .from("video_requests")
    .select("id, title, status, due_at, priority, created_at, updated_at, reviewer_id, client_id")
    .eq("editor_id", userId)
    .order("updated_at", { ascending: false });

  if (error) {
    res.status(500).json({ message: "Could not load editor assignments" });
    return;
  }

  const profileIds = Array.from(
    new Set((assignments ?? []).flatMap((item) => [item.reviewer_id, item.client_id]).filter(Boolean)),
  ) as string[];

  const { data: profiles } = profileIds.length
    ? await supabaseAdmin.from("profiles").select("id, full_name").in("id", profileIds)
    : { data: [] as Array<{ id: string; full_name: string | null }> };

  const profileNameById = new Map((profiles ?? []).map((profile) => [profile.id, profile.full_name ?? "User"]));

  res.json({
    assignments: (assignments ?? []).map((assignment) => ({
      ...assignment,
      reviewer_name: assignment.reviewer_id ? profileNameById.get(assignment.reviewer_id) ?? "Reviewer" : null,
      client_name: profileNameById.get(assignment.client_id) ?? "Client",
    })),
  });
});

requestRoutes.post("/", authenticate, requireRole("client"), requireActiveSubscription, async (req, res) => {
  const parsed = createRequestSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: "Invalid request payload", details: parsed.error.flatten().fieldErrors });
    return;
  }

  const payload = parsed.data;

  const { data, error } = await supabaseAdmin
    .from("video_requests")
    .insert({
      title: payload.title,
      description: payload.description ?? null,
      target_format: payload.target_format ?? null,
      due_at: payload.due_at ?? null,
      priority: payload.priority,
      status: "submitted",
      client_id: req.user!.id,
    })
    .select("id, title, status, created_at")
    .single();

  if (error) {
    res.status(500).json({ message: "Could not create request" });
    return;
  }

  res.status(201).json({ request: data });
});

requestRoutes.patch("/:requestId/assign", authenticate, requireRole("reviewer"), async (req, res) => {
  const parsed = assignSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: "Invalid assignment payload", details: parsed.error.flatten().fieldErrors });
    return;
  }

  const { requestId } = req.params;

  const { data, error } = await supabaseAdmin
    .from("video_requests")
    .update({
      editor_id: parsed.data.editor_id,
      reviewer_id: req.user!.id,
      status: "assigned",
      assigned_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", requestId)
    .select("id, title, status, editor_id, reviewer_id")
    .single();

  if (error || !data) {
    res.status(404).json({ message: "Request not found or assignment failed" });
    return;
  }

  res.json({ request: data });
});

requestRoutes.patch("/:requestId/editor-response", authenticate, requireRole("editor"), async (req, res) => {
  const parsed = editorAssignmentResponseSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: "Invalid editor response payload", details: parsed.error.flatten().fieldErrors });
    return;
  }

  const { requestId } = req.params;
  const editorId = req.user!.id;
  const nowIso = new Date().toISOString();

  const { data: assignment, error: assignmentError } = await supabaseAdmin
    .from("video_requests")
    .select("id, title, status, editor_id")
    .eq("id", requestId)
    .eq("editor_id", editorId)
    .maybeSingle();

  if (assignmentError || !assignment) {
    res.status(404).json({ message: "Assigned request not found" });
    return;
  }

  if (parsed.data.action === "accept") {
    if (!["assigned", "revision_requested"].includes(assignment.status)) {
      res.status(400).json({ message: "Only assigned or revision requests can be accepted" });
      return;
    }

    const { data: updated, error: updateError } = await supabaseAdmin
      .from("video_requests")
      .update({
        status: "in_edit",
        updated_at: nowIso,
        completed_at: null,
      })
      .eq("id", requestId)
      .eq("editor_id", editorId)
      .select("id, title, status, updated_at")
      .single();

    if (updateError || !updated) {
      res.status(500).json({ message: "Could not accept assignment" });
      return;
    }

    res.json({ request: updated });
    return;
  }

  const reason = parsed.data.reason?.trim();

  if (!reason) {
    res.status(400).json({ message: "A rejection reason is required" });
    return;
  }

  const { data: updated, error: updateError } = await supabaseAdmin
    .from("video_requests")
    .update({
      editor_id: null,
      status: "submitted",
      updated_at: nowIso,
      completed_at: null,
    })
    .eq("id", requestId)
    .eq("editor_id", editorId)
    .select("id, title, status, updated_at")
    .single();

  if (updateError || !updated) {
    res.status(500).json({ message: "Could not reject assignment" });
    return;
  }

  await supabaseAdmin.from("request_feedback").insert({
    request_id: requestId,
    author_id: editorId,
    decision: "comment",
    note: `Editor rejected assignment: ${reason}`,
  });

  res.json({ request: updated });
});

requestRoutes.patch("/:requestId/status", authenticate, requireRole("reviewer", "editor", "client"), async (req, res) => {
  const parsed = statusSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: "Invalid status payload", details: parsed.error.flatten().fieldErrors });
    return;
  }

  const { requestId } = req.params;
  const actorRole = req.profile?.role;

  if (actorRole === "editor" && !["in_edit", "in_review"].includes(parsed.data.status)) {
    res.status(403).json({ message: "Editors can only move work to in_edit or in_review" });
    return;
  }

  if (actorRole === "client" && !["revision_requested", "delivered"].includes(parsed.data.status)) {
    res.status(403).json({ message: "Clients can only request revision or mark a request delivered" });
    return;
  }

  let query = supabaseAdmin
    .from("video_requests")
    .update({
      status: parsed.data.status,
      updated_at: new Date().toISOString(),
      completed_at: parsed.data.status === "delivered" ? new Date().toISOString() : null,
    })
    .eq("id", requestId);

  if (actorRole === "editor") {
    query = query.eq("editor_id", req.user!.id);
  } else if (actorRole === "client") {
    query = query.eq("client_id", req.user!.id);
  }

  const { data, error } = await query.select("id, title, status, updated_at").single();

  if (error || !data) {
    res.status(404).json({ message: "Request not found or not allowed" });
    return;
  }

  res.json({ request: data });
});

requestRoutes.post("/:requestId/comments", authenticate, async (req, res) => {
  const parsed = commentSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: "Invalid comment payload", details: parsed.error.flatten().fieldErrors });
    return;
  }

  const { requestId } = req.params;

  const requestMembership = await loadRequestMembership(requestId);

  if (!requestMembership || !isRequestMember(requestMembership, req.user!.id)) {
    res.status(403).json({ message: "Not allowed to comment on this request" });
    return;
  }

  if (req.profile?.role === "client" && !hasActiveSubscriptionAccess(req.profile)) {
    res.status(403).json({
      message: "An active subscription is required to comment. Please complete your subscription checkout.",
      code: "subscription_required",
    });
    return;
  }

  const { data, error } = await supabaseAdmin
    .from("review_comments")
    .insert({
      request_id: requestId,
      author_id: req.user!.id,
      message: parsed.data.message,
    })
    .select("id, request_id, author_id, message, created_at")
    .single();

  if (error || !data) {
    res.status(500).json({ message: "Could not create comment" });
    return;
  }

  res.status(201).json({ comment: data });
});

requestRoutes.get("/:requestId/comments", authenticate, async (req, res) => {
  const { requestId } = req.params;
  const requestMembership = await loadRequestMembership(requestId);

  if (!requestMembership || !isRequestMember(requestMembership, req.user!.id)) {
    res.status(403).json({ message: "Not allowed to view comments for this request" });
    return;
  }

  const { data, error } = await supabaseAdmin
    .from("review_comments")
    .select("id, request_id, author_id, message, created_at")
    .eq("request_id", requestId)
    .order("created_at", { ascending: false });

  if (error) {
    res.status(500).json({ message: "Could not load comments" });
    return;
  }

  res.json({ comments: data ?? [] });
});

requestRoutes.get("/:requestId/messages", authenticate, async (req, res) => {
  const { requestId } = req.params;
  const requestMembership = await loadRequestMembership(requestId);

  if (!requestMembership || !isRequestMember(requestMembership, req.user!.id)) {
    res.status(403).json({ message: "Not allowed to view messages for this request" });
    return;
  }

  const { data, error } = await supabaseAdmin
    .from("request_messages")
    .select("id, request_id, sender_id, body, created_at")
    .eq("request_id", requestId)
    .order("created_at", { ascending: false });

  if (error) {
    res.status(500).json({ message: "Could not load messages" });
    return;
  }

  res.json({ messages: data ?? [] });
});

requestRoutes.post("/:requestId/messages", authenticate, async (req, res) => {
  const parsed = messageSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: "Invalid message payload", details: parsed.error.flatten().fieldErrors });
    return;
  }

  const { requestId } = req.params;
  const requestMembership = await loadRequestMembership(requestId);

  if (!requestMembership || !isRequestMember(requestMembership, req.user!.id)) {
    res.status(403).json({ message: "Not allowed to send messages for this request" });
    return;
  }

  if (req.profile?.role === "client" && !hasActiveSubscriptionAccess(req.profile)) {
    res.status(403).json({
      message: "An active subscription is required to send messages. Please complete your subscription checkout.",
      code: "subscription_required",
    });
    return;
  }

  const { data, error } = await supabaseAdmin
    .from("request_messages")
    .insert({
      request_id: requestId,
      sender_id: req.user!.id,
      body: parsed.data.body,
    })
    .select("id, request_id, sender_id, body, created_at")
    .single();

  if (error || !data) {
    res.status(500).json({ message: "Could not create message" });
    return;
  }

  res.status(201).json({ message: data });
});

requestRoutes.get("/:requestId/feedback", authenticate, async (req, res) => {
  const { requestId } = req.params;
  const requestMembership = await loadRequestMembership(requestId);

  if (!requestMembership || !isRequestMember(requestMembership, req.user!.id)) {
    res.status(403).json({ message: "Not allowed to view feedback for this request" });
    return;
  }

  const { data, error } = await supabaseAdmin
    .from("request_feedback")
    .select("id, request_id, author_id, decision, note, created_at")
    .eq("request_id", requestId)
    .order("created_at", { ascending: false });

  if (error) {
    res.status(500).json({ message: "Could not load feedback" });
    return;
  }

  res.json({ feedback: data ?? [] });
});

requestRoutes.post("/:requestId/feedback", authenticate, async (req, res) => {
  const parsed = feedbackSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: "Invalid feedback payload", details: parsed.error.flatten().fieldErrors });
    return;
  }

  const { requestId } = req.params;
  const requestMembership = await loadRequestMembership(requestId);

  if (!requestMembership || !isRequestMember(requestMembership, req.user!.id)) {
    res.status(403).json({ message: "Not allowed to submit feedback for this request" });
    return;
  }

  if (req.profile?.role === "client" && !hasActiveSubscriptionAccess(req.profile)) {
    res.status(403).json({
      message: "An active subscription is required to submit feedback. Please complete your subscription checkout.",
      code: "subscription_required",
    });
    return;
  }

  const { data, error } = await supabaseAdmin
    .from("request_feedback")
    .insert({
      request_id: requestId,
      author_id: req.user!.id,
      decision: parsed.data.decision,
      note: parsed.data.note,
    })
    .select("id, request_id, author_id, decision, note, created_at")
    .single();

  if (error || !data) {
    res.status(500).json({ message: "Could not create feedback" });
    return;
  }

  if (parsed.data.decision === "revision_requested") {
    await supabaseAdmin
      .from("video_requests")
      .update({
        status: "revision_requested",
        completed_at: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", requestId);
  }

  res.status(201).json({ feedback: data });
});

requestRoutes.get("/:requestId/uploads", authenticate, async (req, res) => {
  const { requestId } = req.params;
  const requestMembership = await loadRequestMembership(requestId);

  if (!requestMembership || !isRequestMember(requestMembership, req.user!.id)) {
    res.status(403).json({ message: "Not allowed to view uploads for this request" });
    return;
  }

  const { data, error } = await supabaseAdmin
    .from("request_uploads")
    .select("id, request_id, uploaded_by, file_name, file_url, file_type, file_size_bytes, processing_status, created_at")
    .eq("request_id", requestId)
    .order("created_at", { ascending: false });

  if (error) {
    res.status(500).json({ message: "Could not load uploads" });
    return;
  }

  res.json({ uploads: data ?? [] });
});

requestRoutes.post("/:requestId/uploads", authenticate, async (req, res) => {
  const parsed = uploadSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: "Invalid upload payload", details: parsed.error.flatten().fieldErrors });
    return;
  }

  const { requestId } = req.params;
  const requestMembership = await loadRequestMembership(requestId);

  if (!requestMembership || !isRequestMember(requestMembership, req.user!.id)) {
    res.status(403).json({ message: "Not allowed to add uploads for this request" });
    return;
  }

  if (req.profile?.role === "client" && !hasActiveSubscriptionAccess(req.profile)) {
    res.status(403).json({
      message: "An active subscription is required to upload footage. Please complete your subscription checkout.",
      code: "subscription_required",
    });
    return;
  }

  const { data, error } = await supabaseAdmin
    .from("request_uploads")
    .insert({
      request_id: requestId,
      uploaded_by: req.user!.id,
      file_name: parsed.data.file_name,
      file_url: parsed.data.file_url ?? null,
      file_type: parsed.data.file_type ?? null,
      file_size_bytes: parsed.data.file_size_bytes ?? null,
      processing_status: parsed.data.processing_status,
    })
    .select("id, request_id, uploaded_by, file_name, file_url, file_type, file_size_bytes, processing_status, created_at")
    .single();

  if (error || !data) {
    res.status(500).json({ message: "Could not save upload metadata" });
    return;
  }

  res.status(201).json({ upload: data });
});

export default requestRoutes;

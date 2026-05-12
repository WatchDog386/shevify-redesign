import { deleteAuthorizedJson, fetchAuthorizedJson, patchAuthorizedJson, postAuthorizedJson } from "@/lib/api";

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

export const getClientRequests = async (accessToken: string): Promise<ClientRequestRecord[]> => {
  const response = await fetchAuthorizedJson<{ requests: ClientRequestRecord[] }>("/api/requests/client", accessToken);
  return response.requests ?? [];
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
  return postAuthorizedJson<{ request: { id: string; title: string; status: string; created_at: string } }>(
    "/api/requests",
    accessToken,
    payload,
  );
};

export const getReviewerQueue = async (accessToken: string): Promise<ReviewerQueueRecord[]> => {
  const response = await fetchAuthorizedJson<{ requests: ReviewerQueueRecord[] }>("/api/requests/reviewer/queue", accessToken);
  return response.requests ?? [];
};

export const getReviewerProjects = async (
  accessToken: string,
): Promise<{ projects: ReviewerProjectRecord[]; metrics: ReviewerProjectMetrics }> => {
  const response = await fetchAuthorizedJson<{ projects: ReviewerProjectRecord[]; metrics: ReviewerProjectMetrics }>(
    "/api/requests/reviewer/projects",
    accessToken,
  );

  return {
    projects: response.projects ?? [],
    metrics: response.metrics ?? {
      total: 0,
      assigned: 0,
      unassigned: 0,
      uploaded: 0,
      reviewed: 0,
    },
  };
};

export const getManagedUsers = async (
  accessToken: string,
): Promise<{ users: ManagedUserRecord[]; role_counts: ManagedUserRoleCounts }> => {
  const response = await fetchAuthorizedJson<{ users: ManagedUserRecord[]; role_counts: ManagedUserRoleCounts }>(
    "/api/users",
    accessToken,
  );

  return {
    users: response.users ?? [],
    role_counts: response.role_counts ?? {
      client: 0,
      reviewer: 0,
      editor: 0,
      suspended: 0,
      total: 0,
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
) => {
  return postAuthorizedJson<{ user: ManagedUserRecord }>("/api/users", accessToken, payload);
};

export const setManagedUserSuspended = async (
  accessToken: string,
  userId: string,
  suspended: boolean,
) => {
  return patchAuthorizedJson<{ user: ManagedUserRecord }>(`/api/users/${userId}/suspend`, accessToken, { suspended });
};

export const deleteManagedUser = async (accessToken: string, userId: string) => {
  return deleteAuthorizedJson<void>(`/api/users/${userId}`, accessToken);
};

export const getEditorAssignments = async (accessToken: string): Promise<EditorAssignmentRecord[]> => {
  const response = await fetchAuthorizedJson<{ assignments: EditorAssignmentRecord[] }>("/api/requests/editor/assignments", accessToken);
  return response.assignments ?? [];
};

export const respondToEditorAssignment = async (
  accessToken: string,
  requestId: string,
  payload: { action: "accept" | "reject"; reason?: string },
) => {
  return patchAuthorizedJson<{ request: { id: string; status: string; updated_at: string } }>(
    `/api/requests/${requestId}/editor-response`,
    accessToken,
    payload,
  );
};

export const assignRequestToEditor = async (accessToken: string, requestId: string, editorId: string) => {
  return patchAuthorizedJson<{ request: { id: string; status: string; editor_id: string } }>(
    `/api/requests/${requestId}/assign`,
    accessToken,
    { editor_id: editorId },
  );
};

export const updateRequestStatus = async (accessToken: string, requestId: string, status: string) => {
  return patchAuthorizedJson<{ request: { id: string; status: string; updated_at: string } }>(
    `/api/requests/${requestId}/status`,
    accessToken,
    { status },
  );
};

export const getRequestMessages = async (accessToken: string, requestId: string): Promise<RequestMessageRecord[]> => {
  const response = await fetchAuthorizedJson<{ messages: RequestMessageRecord[] }>(`/api/requests/${requestId}/messages`, accessToken);
  return response.messages ?? [];
};

export const createRequestMessage = async (accessToken: string, requestId: string, body: string) => {
  return postAuthorizedJson<{ message: RequestMessageRecord }>(`/api/requests/${requestId}/messages`, accessToken, { body });
};

export const getRequestFeedback = async (accessToken: string, requestId: string): Promise<RequestFeedbackRecord[]> => {
  const response = await fetchAuthorizedJson<{ feedback: RequestFeedbackRecord[] }>(`/api/requests/${requestId}/feedback`, accessToken);
  return response.feedback ?? [];
};

export const createRequestFeedback = async (
  accessToken: string,
  requestId: string,
  payload: { decision: "approved" | "revision_requested" | "comment"; note: string },
) => {
  return postAuthorizedJson<{ feedback: RequestFeedbackRecord }>(`/api/requests/${requestId}/feedback`, accessToken, payload);
};

export const getRequestUploads = async (accessToken: string, requestId: string): Promise<RequestUploadRecord[]> => {
  const response = await fetchAuthorizedJson<{ uploads: RequestUploadRecord[] }>(`/api/requests/${requestId}/uploads`, accessToken);
  return response.uploads ?? [];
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
  return postAuthorizedJson<{ upload: RequestUploadRecord }>(`/api/requests/${requestId}/uploads`, accessToken, payload);
};

export const getPayments = async (accessToken: string): Promise<PaymentRecord[]> => {
  const response = await fetchAuthorizedJson<{ payments: PaymentRecord[] }>("/api/payments", accessToken);
  return response.payments ?? [];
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
  return postAuthorizedJson<{ payment: PaymentRecord }>("/api/payments", accessToken, payload);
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
  return patchAuthorizedJson<{ payment: PaymentRecord }>(`/api/payments/${paymentId}/status`, accessToken, payload);
};

export const updateMyProfile = async (
  accessToken: string,
  payload: { full_name?: string; email?: string },
) => {
  return patchAuthorizedJson<{ profile: { id: string; email: string | null; full_name: string | null; role: string } }>(
    "/api/auth/me",
    accessToken,
    payload,
  );
};

export const uploadProfileAvatar = async (
  accessToken: string,
  payload: {
    file_name: string;
    content_type: string;
    data_base64: string;
  },
) => {
  return postAuthorizedJson<{ avatar_url: string }>("/api/auth/avatar", accessToken, payload);
};

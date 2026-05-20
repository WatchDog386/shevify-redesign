import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  CalendarClock,
  CheckCircle2,
  CircleAlert,
  Clock3,
  MessageSquareMore,
  Send,
  TimerReset,
  XCircle,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import { fetchAuthorizedJson } from "@/lib/api";
import {
  createRequestMessage,
  getEditorAssignments,
  getRequestFeedback,
  getRequestMessages,
  respondToEditorAssignment,
  updateRequestStatus,
  type EditorAssignmentRecord,
  type RequestFeedbackRecord,
  type RequestMessageRecord,
} from "@/lib/dashboardApi";

interface EditorDashboardData {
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

type EditorTab = "overview" | "assignments" | "communication" | "timeline" | "feedback";

const fallbackActivity: NonNullable<EditorDashboardData["activity"]> = [
  {
    id: "act-1",
    action: "No production notes yet. Updates will appear once work starts.",
    timestamp: new Date().toISOString(),
  },
];

const tabConfig: Array<{ id: EditorTab; label: string; path: string }> = [
  { id: "overview", label: "Dashboard", path: "/dashboard/editor/overview" },
  { id: "assignments", label: "Assignments", path: "/dashboard/editor/assignments" },
  { id: "communication", label: "Communication", path: "/dashboard/editor/communication" },
  { id: "timeline", label: "Timeline", path: "/dashboard/editor/timeline" },
  { id: "feedback", label: "Feedback", path: "/dashboard/editor/feedback" },
];

const statusToneMap: Record<string, string> = {
  submitted: "bg-[#edf3f8] text-[#4f6b81]",
  assigned: "bg-[#eaf6ff] text-[#1d5f97]",
  in_edit: "bg-[#dff6ff] text-[#116a82]",
  in_review: "bg-[#eef7ea] text-[#2d6d2d]",
  revision_requested: "bg-[#fff0f1] text-[#9c2f3b]",
  delivered: "bg-[#e9f8f0] text-[#1f7a52]",
};

const getEditorTab = (pathname: string): EditorTab => {
  if (pathname.endsWith("/assignments")) {
    return "assignments";
  }

  if (pathname.endsWith("/communication")) {
    return "communication";
  }

  if (pathname.endsWith("/timeline")) {
    return "timeline";
  }

  if (pathname.endsWith("/feedback")) {
    return "feedback";
  }

  return "overview";
};

const formatDate = (value?: string | null): string => {
  if (!value) {
    return "No due date";
  }

  return new Date(value).toLocaleDateString();
};

const formatDateTime = (value: string): string => {
  return new Date(value).toLocaleString();
};

const getDaysUntilDue = (value?: string | null): number | null => {
  if (!value) {
    return null;
  }

  const dueAt = new Date(value).getTime();
  const now = Date.now();
  return Math.ceil((dueAt - now) / (1000 * 60 * 60 * 24));
};

const panelClassName = "rounded-none border border-[#b8bcc1] bg-[#e8ebee] shadow-[0_8px_14px_rgba(0,0,0,0.07)]";
const panelHeaderClassName = "flex items-center justify-between border-b border-[#c5cad0] bg-[#dfe3e7] px-5 py-4";

const tabToneMap: Record<EditorTab, { active: string; inactive: string }> = {
  overview: {
    active: "border-[#2f6f91] bg-[linear-gradient(135deg,#3c8dbc_0%,#2f6f91_100%)] text-white",
    inactive: "border-[#9fa4aa] bg-[#e8eaed] text-[#2b3138] hover:bg-[#dde2e7]",
  },
  assignments: {
    active: "border-[#16a375] bg-[linear-gradient(135deg,#22C55E_0%,#10B981_100%)] text-white",
    inactive: "border-[#9fa4aa] bg-[#e8eaed] text-[#2b3138] hover:bg-[#dde2e7]",
  },
  communication: {
    active: "border-[#1f638f] bg-[linear-gradient(135deg,#2f6f91_0%,#1f638f_100%)] text-white",
    inactive: "border-[#9fa4aa] bg-[#e8eaed] text-[#2b3138] hover:bg-[#dde2e7]",
  },
  timeline: {
    active: "border-[#2f6f91] bg-[#3c8dbc] text-white",
    inactive: "border-[#9fa4aa] bg-[#e8eaed] text-[#2b3138] hover:bg-[#dde2e7]",
  },
  feedback: {
    active: "border-[#6D28D9] bg-[linear-gradient(135deg,#7E3AF2_0%,#6D28D9_100%)] text-white",
    inactive: "border-[#9fa4aa] bg-[#e8eaed] text-[#2b3138] hover:bg-[#dde2e7]",
  },
};

const EditorDashboard = () => {
  const { session, profile } = useAuth();
  const location = useLocation();
  const [data, setData] = useState<EditorDashboardData>({});
  const [assignmentRows, setAssignmentRows] = useState<EditorAssignmentRecord[]>([]);
  const [activeFeedbackRequestId, setActiveFeedbackRequestId] = useState<string>("");
  const [feedbackNotes, setFeedbackNotes] = useState<RequestFeedbackRecord[]>([]);
  const [feedbackReply, setFeedbackReply] = useState("");
  const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [activeConversationRequestId, setActiveConversationRequestId] = useState<string>("");
  const [conversationMessages, setConversationMessages] = useState<RequestMessageRecord[]>([]);
  const [conversationDraft, setConversationDraft] = useState("");
  const [isLoadingConversation, setIsLoadingConversation] = useState(false);
  const [isSendingConversation, setIsSendingConversation] = useState(false);
  const [rejectionReasonById, setRejectionReasonById] = useState<Record<string, string>>({});
  const [isActingRequestId, setIsActingRequestId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async (accessToken: string) => {
    const [dashboardResponse, assignmentResponse] = await Promise.all([
      fetchAuthorizedJson<EditorDashboardData>("/api/dashboard/editor", accessToken),
      getEditorAssignments(accessToken),
    ]);

    setData(dashboardResponse);
    setAssignmentRows(assignmentResponse);
  };

  useEffect(() => {
    const bootstrap = async () => {
      if (!session?.access_token) {
        return;
      }

      try {
        await load(session.access_token);
        setError(null);
      } catch (caughtError) {
        const message = caughtError instanceof Error ? caughtError.message : "Unable to load editor dashboard";
        setError(message);
      }
    };

    void bootstrap();
  }, [session?.access_token]);

  const activeTab = getEditorTab(location.pathname);

  const stats = useMemo(
    () => [
      { label: "Assigned Jobs", value: `${data.metrics?.assigned_jobs ?? 0}`, change: "Current active queue" },
      { label: "Delivered This Week", value: `${data.metrics?.delivered_this_week ?? 0}`, change: "Recent completions" },
      { label: "Awaiting Feedback", value: `${data.metrics?.awaiting_feedback ?? 0}`, change: "Client response pending" },
      { label: "Overdue", value: `${data.metrics?.overdue ?? 0}`, change: "Needs attention" },
    ],
    [data.metrics],
  );

  const assignments = useMemo(() => assignmentRows, [assignmentRows]);
  const activity = useMemo(() => ((data.activity ?? []).length > 0 ? data.activity! : fallbackActivity), [data.activity]);

  const feedbackQueue = useMemo(
    () => assignments.filter((assignment) => ["in_review", "revision_requested"].includes(assignment.status)),
    [assignments],
  );

  const activeAssignment = useMemo(
    () => assignments.find((assignment) => assignment.id === activeConversationRequestId) ?? null,
    [activeConversationRequestId, assignments],
  );

  const awaitingAcceptanceCount = useMemo(
    () => assignments.filter((assignment) => assignment.status === "assigned").length,
    [assignments],
  );

  const activeWorkCount = useMemo(
    () => assignments.filter((assignment) => ["in_edit", "revision_requested"].includes(assignment.status)).length,
    [assignments],
  );

  const needsClientReviewCount = useMemo(
    () => assignments.filter((assignment) => assignment.status === "in_review").length,
    [assignments],
  );

  useEffect(() => {
    if (assignments.length === 0) {
      setActiveConversationRequestId("");
      setActiveFeedbackRequestId("");
      return;
    }

    if (!activeConversationRequestId || !assignments.some((assignment) => assignment.id === activeConversationRequestId)) {
      setActiveConversationRequestId(assignments[0].id);
    }

    if (!activeFeedbackRequestId || !feedbackQueue.some((assignment) => assignment.id === activeFeedbackRequestId)) {
      setActiveFeedbackRequestId(feedbackQueue[0]?.id ?? "");
    }
  }, [activeConversationRequestId, activeFeedbackRequestId, assignments, feedbackQueue]);

  useEffect(() => {
    const loadFeedback = async () => {
      if (!session?.access_token || !activeFeedbackRequestId) {
        setFeedbackNotes([]);
        return;
      }

      setIsLoadingFeedback(true);

      try {
        const response = await getRequestFeedback(session.access_token, activeFeedbackRequestId);
        setFeedbackNotes(response);
      } catch (caughtError) {
        const message = caughtError instanceof Error ? caughtError.message : "Unable to load feedback notes";
        setError(message);
      } finally {
        setIsLoadingFeedback(false);
      }
    };

    void loadFeedback();
  }, [activeFeedbackRequestId, session?.access_token]);

  useEffect(() => {
    const loadConversation = async () => {
      if (!session?.access_token || !activeConversationRequestId) {
        setConversationMessages([]);
        return;
      }

      setIsLoadingConversation(true);

      try {
        const response = await getRequestMessages(session.access_token, activeConversationRequestId);
        setConversationMessages(response);
        setError(null);
      } catch (caughtError) {
        const message = caughtError instanceof Error ? caughtError.message : "Unable to load conversation";
        setError(message);
      } finally {
        setIsLoadingConversation(false);
      }
    };

    void loadConversation();
  }, [activeConversationRequestId, session?.access_token]);

  const refreshAssignments = async () => {
    if (!session?.access_token) {
      return;
    }

    await load(session.access_token);
  };

  const handleAcceptAssignment = async (requestId: string) => {
    if (!session?.access_token) {
      return;
    }

    setIsActingRequestId(requestId);

    try {
      await respondToEditorAssignment(session.access_token, requestId, { action: "accept" });
      await refreshAssignments();
      setActionMessage("Assignment accepted. You can start editing now.");
      setError(null);
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Could not accept assignment";
      setError(message);
    } finally {
      setIsActingRequestId(null);
    }
  };

  const handleRejectAssignment = async (requestId: string) => {
    if (!session?.access_token) {
      return;
    }

    const reason = rejectionReasonById[requestId]?.trim();

    if (!reason) {
      setError("Please provide a rejection reason before submitting.");
      return;
    }

    setIsActingRequestId(requestId);

    try {
      await respondToEditorAssignment(session.access_token, requestId, { action: "reject", reason });
      setRejectionReasonById((previous) => ({ ...previous, [requestId]: "" }));
      await refreshAssignments();
      setActionMessage("Assignment rejected and returned to reviewer queue.");
      setError(null);
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Could not reject assignment";
      setError(message);
    } finally {
      setIsActingRequestId(null);
    }
  };

  const handleMoveToEdit = async (requestId: string) => {
    if (!session?.access_token) {
      return;
    }

    setIsActingRequestId(requestId);

    try {
      await updateRequestStatus(session.access_token, requestId, "in_edit");
      await refreshAssignments();
      setActionMessage("Project moved to editing.");
      setError(null);
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Could not move project to editing";
      setError(message);
    } finally {
      setIsActingRequestId(null);
    }
  };

  const handleSubmitToClient = async (requestId: string) => {
    if (!session?.access_token) {
      return;
    }

    setIsActingRequestId(requestId);

    try {
      await updateRequestStatus(session.access_token, requestId, "in_review");
      await refreshAssignments();
      setActionMessage("Work submitted to client for review.");
      setError(null);
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Could not submit work to client";
      setError(message);
    } finally {
      setIsActingRequestId(null);
    }
  };

  const handleFeedbackReply = async () => {
    if (!session?.access_token || !activeFeedbackRequestId || !feedbackReply.trim()) {
      return;
    }

    setIsSubmittingFeedback(true);

    try {
      await createRequestMessage(session.access_token, activeFeedbackRequestId, feedbackReply.trim());
      const [nextFeedbackNotes, nextMessages] = await Promise.all([
        getRequestFeedback(session.access_token, activeFeedbackRequestId),
        getRequestMessages(session.access_token, activeFeedbackRequestId),
      ]);
      setFeedbackNotes(nextFeedbackNotes);
      if (activeConversationRequestId === activeFeedbackRequestId) {
        setConversationMessages(nextMessages);
      }
      setFeedbackReply("");
      setActionMessage("Feedback response posted.");
      setError(null);
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Could not post feedback response";
      setError(message);
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  const handleSendConversationMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!session?.access_token || !activeConversationRequestId || !conversationDraft.trim()) {
      return;
    }

    setIsSendingConversation(true);

    try {
      await createRequestMessage(session.access_token, activeConversationRequestId, conversationDraft.trim());
      const nextMessages = await getRequestMessages(session.access_token, activeConversationRequestId);
      setConversationMessages(nextMessages);
      setConversationDraft("");
      setActionMessage("Message sent to client.");
      setError(null);
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Could not send message";
      setError(message);
    } finally {
      setIsSendingConversation(false);
    }
  };

  const renderAssignmentActions = (assignment: EditorAssignmentRecord) => {
    const isBusy = isActingRequestId === assignment.id;

    if (assignment.status === "assigned") {
      return (
        <div className="grid gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleAcceptAssignment(assignment.id)}
              disabled={isBusy}
              className="header-support-font inline-flex items-center gap-1 border border-[#16a375] bg-[linear-gradient(135deg,#22C55E_0%,#10B981_100%)] px-2 py-1 text-[0.66rem] font-bold uppercase tracking-[0.08em] text-white disabled:opacity-60"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {isBusy ? "Working" : "Accept"}
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={rejectionReasonById[assignment.id] ?? ""}
              onChange={(event) =>
                setRejectionReasonById((previous) => ({
                  ...previous,
                  [assignment.id]: event.target.value,
                }))
              }
              placeholder="Reason for reject"
              className="header-support-font min-w-[170px] border border-[#b8bcc1] bg-white px-2 py-1 text-xs font-semibold text-[#1f2f3d]"
            />
            <button
              type="button"
              onClick={() => void handleRejectAssignment(assignment.id)}
              disabled={isBusy}
              className="header-support-font inline-flex items-center gap-1 border border-[#c53a48] bg-[#d24a58] px-2 py-1 text-[0.66rem] font-bold uppercase tracking-[0.08em] text-white disabled:opacity-60"
            >
              <XCircle className="h-3.5 w-3.5" />
              Reject
            </button>
          </div>
        </div>
      );
    }

    if (assignment.status === "revision_requested") {
      return (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleMoveToEdit(assignment.id)}
            disabled={isBusy}
            className="header-support-font border border-[#2f6f91] bg-[#3c8dbc] px-2 py-1 text-[0.66rem] font-bold uppercase tracking-[0.08em] text-white disabled:opacity-60"
          >
            {isBusy ? "Working" : "Start Redo"}
          </button>
        </div>
      );
    }

    if (assignment.status === "in_edit") {
      return (
        <button
          type="button"
          onClick={() => void handleSubmitToClient(assignment.id)}
          disabled={isBusy}
          className="header-support-font border border-[#2f6f91] bg-[#3c8dbc] px-2 py-1 text-[0.66rem] font-bold uppercase tracking-[0.08em] text-white disabled:opacity-60"
        >
          {isBusy ? "Submitting" : "Submit to Client"}
        </button>
      );
    }

    if (assignment.status === "in_review") {
      return <span className="header-support-font text-xs font-semibold text-[#4f5864]">Waiting for client decision</span>;
    }

    if (assignment.status === "delivered") {
      return <span className="header-support-font text-xs font-semibold text-[#1f7a52]">Completed</span>;
    }

    return <span className="header-support-font text-xs font-semibold text-[#4f5864]">No action</span>;
  };

  return (
    <DashboardShell
      role="editor"
      title="Editor Dashboard"
      subtitle="Accept assignments, communicate with clients, submit work, and close projects"
      stats={stats}
    >
      {error && (
        <div className="header-support-font border border-[#d6b4b4] bg-[#e7d6d6] px-4 py-3 text-sm font-semibold text-[#8d3131]">
          {error}
        </div>
      )}
      {actionMessage && (
        <div className="header-support-font border border-[#9cc8b7] bg-[#e5f4ee] px-4 py-3 text-sm font-semibold text-[#1f7a5f]">
          {actionMessage}
        </div>
      )}

      <section className="border border-[#b8bcc1] bg-[#dfe3e7] p-3 shadow-[0_8px_14px_rgba(0,0,0,0.07)] sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {tabConfig.map((tab) => {
              const isActive = activeTab === tab.id;

              return (
                <Link
                  key={tab.id}
                  to={tab.path}
                  className={`header-support-font rounded-none border px-3 py-2 text-xs font-bold uppercase tracking-[0.09em] transition-colors ${
                    isActive ? tabToneMap[tab.id].active : tabToneMap[tab.id].inactive
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </div>

          <p className="header-support-font text-xs font-semibold uppercase tracking-[0.09em] text-[#4f5864]">
            {assignments.length} active project(s)
          </p>
        </div>
      </section>

      {activeTab === "overview" && (
        <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
          <article className={panelClassName}>
            <header className={panelHeaderClassName}>
              <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f2f3d]">Main Dashboard</h3>
              <span className="header-support-font border border-[#9fa4aa] bg-[#d6d6d6] px-2.5 py-1 text-[0.67rem] font-bold uppercase tracking-wide text-[#2f6f91]">
                First View
              </span>
            </header>

            <div className="hidden gap-3 p-4 md:grid md:grid-cols-3">
              <div className="border border-[#c4cad1] bg-[#eef2f6] p-3">
                <p className="header-support-font text-[0.65rem] font-bold uppercase tracking-[0.1em] text-[#60798c]">Awaiting Acceptance</p>
                <p className="header-display-font mt-1 text-[1.25rem] font-extrabold text-[#1f2f3d]">{awaitingAcceptanceCount}</p>
              </div>
              <div className="border border-[#c4cad1] bg-[#eef2f6] p-3">
                <p className="header-support-font text-[0.65rem] font-bold uppercase tracking-[0.1em] text-[#60798c]">In Editing / Redo</p>
                <p className="header-display-font mt-1 text-[1.25rem] font-extrabold text-[#1f2f3d]">{activeWorkCount}</p>
              </div>
              <div className="border border-[#c4cad1] bg-[#eef2f6] p-3">
                <p className="header-support-font text-[0.65rem] font-bold uppercase tracking-[0.1em] text-[#60798c]">Waiting Client Review</p>
                <p className="header-display-font mt-1 text-[1.25rem] font-extrabold text-[#1f2f3d]">{needsClientReviewCount}</p>
              </div>
            </div>

            <div className="grid gap-3 px-4 pb-4">
              {assignments.slice(0, 5).map((assignment) => (
                <div key={assignment.id} className="border border-[#c4cad1] bg-[#eef2f6] px-4 py-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="header-support-font text-sm font-semibold text-[#223748]">{assignment.title}</p>
                      <p className="header-support-font mt-1 text-xs font-semibold uppercase tracking-[0.08em] text-[#60798c]">
                        {assignment.id} | Client: {assignment.client_name ?? "Client"}
                      </p>
                    </div>
                    <span
                      className={`header-support-font inline-flex border px-2.5 py-1 text-xs font-bold uppercase tracking-[0.08em] ${
                        statusToneMap[assignment.status] ?? "bg-[#edf3f8] text-[#4f6b81]"
                      }`}
                    >
                      {assignment.status.replace(/_/g, " ")}
                    </span>
                  </div>
                  <div className="mt-3">{renderAssignmentActions(assignment)}</div>
                </div>
              ))}

              {assignments.length === 0 && (
                <p className="header-support-font border border-[#c4cad1] bg-[#eef2f6] px-4 py-3 text-sm font-semibold text-[#4f5864]">
                  No assignments yet. New projects will appear here as soon as they are assigned.
                </p>
              )}
            </div>
          </article>

          <article className={`${panelClassName} p-5`}>
            <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f2f3d]">Workflow Steps</h3>
            <div className="mt-4 grid gap-3">
              <div className="border border-[#c4cad1] bg-[#eef2f6] p-4">
                <p className="header-support-font text-xs font-bold uppercase tracking-[0.09em] text-[#2f6f91]">1. Assigned</p>
                <p className="header-support-font mt-1 text-sm font-semibold text-[#2b4358]">Accept assignment or reject with reason.</p>
              </div>
              <div className="border border-[#c4cad1] bg-[#eef2f6] p-4">
                <p className="header-support-font text-xs font-bold uppercase tracking-[0.09em] text-[#2f6f91]">2. Communicate</p>
                <p className="header-support-font mt-1 text-sm font-semibold text-[#2b4358]">Use Communication tab to coordinate directly with the client.</p>
              </div>
              <div className="border border-[#c4cad1] bg-[#eef2f6] p-4">
                <p className="header-support-font text-xs font-bold uppercase tracking-[0.09em] text-[#2f6f91]">3. Submit</p>
                <p className="header-support-font mt-1 text-sm font-semibold text-[#2b4358]">Submit finished work to client for review.</p>
              </div>
              <div className="border border-[#c4cad1] bg-[#eef2f6] p-4">
                <p className="header-support-font text-xs font-bold uppercase tracking-[0.09em] text-[#2f6f91]">4. Redo or Complete</p>
                <p className="header-support-font mt-1 text-sm font-semibold text-[#2b4358]">If client asks redo, start redo and resubmit; otherwise project closes as complete.</p>
              </div>
            </div>
          </article>
        </div>
      )}

      {activeTab === "assignments" && (
        <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
          <article className={panelClassName}>
            <header className={panelHeaderClassName}>
              <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f2f3d]">Assignment Lifecycle</h3>
              <span className="header-support-font border border-[#9fa4aa] bg-[#d6d6d6] px-2.5 py-1 text-[0.67rem] font-bold uppercase tracking-wide text-[#2f6f91]">
                Actions
              </span>
            </header>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse">
                <thead className="bg-[#dde2e7]">
                  <tr>
                    <th className="header-support-font px-5 py-3 text-left text-[0.69rem] uppercase tracking-[0.14em] text-[#4f5864]">Project</th>
                    <th className="header-support-font px-5 py-3 text-left text-[0.69rem] uppercase tracking-[0.14em] text-[#4f5864]">Client</th>
                    <th className="header-support-font px-5 py-3 text-left text-[0.69rem] uppercase tracking-[0.14em] text-[#4f5864]">Reviewer</th>
                    <th className="header-support-font px-5 py-3 text-left text-[0.69rem] uppercase tracking-[0.14em] text-[#4f5864]">Status</th>
                    <th className="header-support-font px-5 py-3 text-left text-[0.69rem] uppercase tracking-[0.14em] text-[#4f5864]">Due</th>
                    <th className="header-support-font px-5 py-3 text-left text-[0.69rem] uppercase tracking-[0.14em] text-[#4f5864]">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.map((assignment) => (
                    <tr key={assignment.id} className="border-t border-[#cfd5db] even:bg-[#edf0f3]">
                      <td className="px-5 py-3">
                        <p className="header-support-font text-sm font-semibold text-[#243847]">{assignment.title}</p>
                        <p className="header-support-font mt-1 text-xs font-semibold uppercase tracking-[0.08em] text-[#4f5864]">{assignment.id}</p>
                      </td>
                      <td className="header-support-font px-5 py-3 text-sm text-[#466075]">{assignment.client_name ?? "Client"}</td>
                      <td className="header-support-font px-5 py-3 text-sm text-[#466075]">{assignment.reviewer_name ?? "Reviewer"}</td>
                      <td className="px-5 py-3">
                        <span
                          className={`header-support-font inline-flex border px-2.5 py-1 text-xs font-bold uppercase tracking-[0.08em] ${
                            statusToneMap[assignment.status] ?? "bg-[#edf3f8] text-[#4f6b81]"
                          }`}
                        >
                          {assignment.status.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="header-support-font px-5 py-3 text-sm text-[#60798c]">{formatDate(assignment.due_at)}</td>
                      <td className="px-5 py-3">{renderAssignmentActions(assignment)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {assignments.length === 0 && (
              <p className="header-support-font border-t border-[#cfd5db] px-5 py-4 text-sm font-semibold text-[#4f5864]">
                No assignments in your queue.
              </p>
            )}
          </article>

          <article className={`${panelClassName} p-5`}>
            <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f2f3d]">Deadline Radar</h3>
            <div className="mt-4 grid gap-3">
              {assignments.slice(0, 6).map((assignment) => {
                const daysUntilDue = getDaysUntilDue(assignment.due_at);
                const dueLabel =
                  daysUntilDue === null
                    ? "No due date"
                    : daysUntilDue < 0
                      ? `${Math.abs(daysUntilDue)} day(s) overdue`
                      : daysUntilDue === 0
                        ? "Due today"
                        : `${daysUntilDue} day(s) left`;

                return (
                  <div key={assignment.id} className="border border-[#c4cad1] bg-[#eef2f6] px-4 py-3">
                    <p className="header-support-font text-sm font-semibold text-[#223748]">{assignment.title}</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <p className="header-support-font text-xs font-semibold uppercase tracking-[0.09em] text-[#4f5864]">{assignment.id}</p>
                      <p
                        className={`header-support-font text-xs font-bold ${
                          daysUntilDue !== null && daysUntilDue < 0 ? "text-[#b23645]" : "text-[#44657f]"
                        }`}
                      >
                        {dueLabel}
                      </p>
                    </div>
                  </div>
                );
              })}

              {assignments.length === 0 && (
                <p className="header-support-font border border-[#c4cad1] bg-[#eef2f6] px-4 py-3 text-sm font-semibold text-[#4f5864]">
                  Deadlines will appear here after your first assignment.
                </p>
              )}
            </div>
          </article>
        </div>
      )}

      {activeTab === "communication" && (
        <section className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
          <article className={panelClassName}>
            <header className={panelHeaderClassName}>
              <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f2f3d]">Client Communication</h3>
              <select
                value={activeConversationRequestId}
                onChange={(event) => setActiveConversationRequestId(event.target.value)}
                className="header-support-font border border-[#b8bcc1] bg-[#eef2f6] px-2.5 py-1.5 text-xs font-semibold text-[#243847]"
              >
                {assignments.length === 0 && <option value="">No assignments</option>}
                {assignments.map((assignment) => (
                  <option key={assignment.id} value={assignment.id}>
                    {assignment.title}
                  </option>
                ))}
              </select>
            </header>

            <div className="grid gap-3 p-4">
              {activeAssignment && (
                <div className="border border-[#c4cad1] bg-[#eef2f6] px-4 py-3">
                  <p className="header-support-font text-xs font-bold uppercase tracking-[0.08em] text-[#60798c]">Active project</p>
                  <p className="header-support-font mt-1 text-sm font-semibold text-[#223748]">{activeAssignment.title}</p>
                  <p className="header-support-font mt-1 text-xs font-semibold text-[#4f5864]">
                    Client: {activeAssignment.client_name ?? "Client"} | Status: {activeAssignment.status.replace(/_/g, " ")}
                  </p>
                </div>
              )}

              {isLoadingConversation && (
                <p className="header-support-font border border-[#c4cad1] bg-[#eef2f6] px-4 py-3 text-sm font-semibold text-[#4f5864]">
                  Loading conversation...
                </p>
              )}

              {!isLoadingConversation && conversationMessages.length === 0 && (
                <p className="header-support-font border border-[#c4cad1] bg-[#eef2f6] px-4 py-3 text-sm font-semibold text-[#4f5864]">
                  No messages yet for this project.
                </p>
              )}

              {conversationMessages.map((message) => (
                <div key={message.id} className="border border-[#c4cad1] bg-[#eef2f6] px-4 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="header-support-font text-sm font-semibold text-[#243847]">
                      {message.sender_id === profile?.id ? "You" : "Client / Team"}
                    </p>
                    <span className="header-support-font bg-[#eaf6ff] px-2 py-1 text-[0.64rem] font-bold uppercase tracking-[0.08em] text-[#2f6f91]">
                      {new Date(message.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="header-support-font mt-2 text-sm font-semibold text-[#2b4358]">{message.body}</p>
                  <p className="header-support-font mt-2 text-xs font-semibold text-[#4f5864]">{new Date(message.created_at).toLocaleString()}</p>
                </div>
              ))}

              <form className="border border-[#c4cad1] bg-[#eef2f6] p-4" onSubmit={handleSendConversationMessage}>
                <label htmlFor="editorCommunicationMessage" className="header-support-font text-xs font-bold uppercase tracking-[0.09em] text-[#4f5864]">
                  New message
                </label>
                <textarea
                  id="editorCommunicationMessage"
                  rows={3}
                  value={conversationDraft}
                  onChange={(event) => setConversationDraft(event.target.value)}
                  placeholder="Update the client on edits, delivery, or blockers"
                  className="header-support-font mt-2 w-full border border-[#b8bcc1] bg-white px-3 py-2 text-sm font-semibold text-[#1f2f3d] outline-none placeholder:text-[#728493]"
                />
                <button
                  type="submit"
                  disabled={!activeConversationRequestId || !conversationDraft.trim() || isSendingConversation}
                  className="header-support-font mt-3 inline-flex items-center gap-2 border border-[#2f6f91] bg-[#3c8dbc] px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" />
                  {isSendingConversation ? "Sending..." : "Send Message"}
                </button>
              </form>
            </div>
          </article>

          <article className={`${panelClassName} p-5`}>
            <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f2f3d]">Communication Rules</h3>
            <div className="mt-4 grid gap-3">
              <div className="border border-[#c4cad1] bg-[#eef2f6] p-4">
                <div className="mb-2 flex items-center gap-2 text-[#2f6f91]">
                  <MessageSquareMore className="h-4 w-4" />
                  <p className="header-support-font text-xs font-bold uppercase tracking-[0.09em]">Status updates</p>
                </div>
                <p className="header-support-font text-sm font-semibold text-[#2b4358]">
                  Send a short message when you begin edits, submit delivery, or hit blockers.
                </p>
              </div>
              <div className="border border-[#c4cad1] bg-[#eef2f6] p-4">
                <div className="mb-2 flex items-center gap-2 text-[#1f638f]">
                  <Clock3 className="h-4 w-4" />
                  <p className="header-support-font text-xs font-bold uppercase tracking-[0.09em]">Response window</p>
                </div>
                <p className="header-support-font text-sm font-semibold text-[#2b4358]">
                  Keep response latency under 4 hours during active project windows.
                </p>
              </div>
            </div>
          </article>
        </section>
      )}

      {activeTab === "timeline" && (
        <div className="grid gap-5 xl:grid-cols-[1.35fr_1fr]">
          <article className={`${panelClassName} p-5`}>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f2f3d]">Production Timeline</h3>
              <span className="header-support-font border border-[#9fa4aa] bg-[#d6d6d6] px-2.5 py-1 text-[0.67rem] font-bold uppercase tracking-wide text-[#2f6f91]">
                Last 24h
              </span>
            </div>

            <div className="grid gap-3">
              {activity.map((entry, index) => (
                <div key={entry.id} className="relative border border-[#c4cad1] bg-[#eef2f6] px-4 py-3 pl-11">
                  <span className={`absolute left-4 top-4 h-2.5 w-2.5 ${index % 2 === 0 ? "bg-[#1dc79b]" : "bg-[#3c8dbc]"}`} />
                  <p className="header-support-font text-sm font-semibold text-[#223748]">{entry.action}</p>
                  <p className="header-support-font mt-1 text-xs font-semibold text-[#4f5864]">{formatDateTime(entry.timestamp)}</p>
                </div>
              ))}
            </div>
          </article>

          <article className={`${panelClassName} p-5`}>
            <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f2f3d]">Delivery Pace</h3>

            <div className="mt-4 grid gap-3">
              <div className="border border-[#c4cad1] bg-[#eef2f6] p-4">
                <div className="mb-2 flex items-center gap-2 text-[#1f638f]">
                  <CalendarClock className="h-4 w-4" />
                  <p className="header-support-font text-xs font-bold uppercase tracking-[0.09em]">Timeline health</p>
                </div>
                <p className="header-support-font text-sm font-semibold text-[#2b4358]">
                  {Number(data.metrics?.overdue ?? 0) > 0
                    ? "One or more items are overdue. Prioritize delivery and client communication."
                    : "Queue is on track. Keep update cadence every 2-4 hours for visibility."}
                </p>
              </div>

              <div className="border border-[#c4cad1] bg-[#eef2f6] p-4">
                <div className="mb-2 flex items-center gap-2 text-[#1f638f]">
                  <TimerReset className="h-4 w-4" />
                  <p className="header-support-font text-xs font-bold uppercase tracking-[0.09em]">Recommended next step</p>
                </div>
                <p className="header-support-font text-sm font-semibold text-[#2b4358]">
                  Prepare a concise delivery note before moving projects to client review.
                </p>
              </div>
            </div>
          </article>
        </div>
      )}

      {activeTab === "feedback" && (
        <div className="grid gap-5 xl:grid-cols-[1.45fr_1fr]">
          <article className={`${panelClassName} p-5`}>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f2f3d]">Feedback Queue</h3>
              <span className="header-support-font border border-[#6D28D9] bg-[#ede8ff] px-2.5 py-1 text-[0.67rem] font-bold uppercase tracking-wide text-[#6D28D9]">
                Action Needed
              </span>
            </div>

            <div className="mb-4">
              <select
                value={activeFeedbackRequestId}
                onChange={(event) => setActiveFeedbackRequestId(event.target.value)}
                className="header-support-font w-full border border-[#b8bcc1] bg-white px-3 py-2 text-sm font-semibold text-[#1f2f3d]"
              >
                {feedbackQueue.length === 0 && <option value="">No feedback requests</option>}
                {feedbackQueue.map((assignment) => (
                  <option key={assignment.id} value={assignment.id}>
                    {assignment.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-3">
              {feedbackQueue.map((assignment) => (
                <div key={assignment.id} className="border border-[#c4cad1] bg-[#eef2f6] px-4 py-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="header-support-font text-sm font-semibold text-[#223748]">{assignment.title}</p>
                      <p className="header-support-font mt-1 text-xs font-semibold uppercase tracking-[0.08em] text-[#60798c]">
                        {assignment.id} | {assignment.client_name ?? "Client"}
                      </p>
                    </div>
                    <span className="header-support-font border border-[#9fa4aa] bg-[#d6d6d6] px-2 py-1 text-xs font-bold uppercase tracking-[0.08em] text-[#2f6f91]">
                      {assignment.status.replace(/_/g, " ")}
                    </span>
                  </div>

                  <p className="header-support-font mt-3 text-xs font-semibold text-[#4a667c]">Due {formatDate(assignment.due_at)}</p>
                </div>
              ))}

              {feedbackQueue.length === 0 && (
                <p className="header-support-font border border-[#c4cad1] bg-[#eef2f6] px-4 py-3 text-xs font-semibold text-[#4f5864]">
                  No feedback items right now.
                </p>
              )}

              {isLoadingFeedback && (
                <p className="header-support-font border border-[#c4cad1] bg-[#eef2f6] px-4 py-3 text-xs font-semibold text-[#4f5864]">
                  Loading feedback thread...
                </p>
              )}

              {!isLoadingFeedback && feedbackNotes.map((entry) => (
                <div key={entry.id} className="border border-[#c4cad1] bg-[#eef2f6] px-4 py-3">
                  <p className="header-support-font text-xs font-bold uppercase tracking-[0.08em] text-[#60798c]">
                    {entry.decision.replace(/_/g, " ")}
                  </p>
                  <p className="header-support-font mt-1 text-sm font-semibold text-[#2b4358]">{entry.note}</p>
                  <p className="header-support-font mt-2 text-xs font-semibold text-[#4f5864]">{new Date(entry.created_at).toLocaleString()}</p>
                </div>
              ))}

              <div className="border border-[#c4cad1] bg-[#eef2f6] p-4">
                <p className="header-support-font text-xs font-bold uppercase tracking-[0.09em] text-[#4f5864]">Reply to feedback</p>
                <textarea
                  rows={3}
                  value={feedbackReply}
                  onChange={(event) => setFeedbackReply(event.target.value)}
                  placeholder="Share your response and next delivery step"
                  className="header-support-font mt-2 w-full border border-[#b8bcc1] bg-white px-3 py-2 text-sm font-semibold text-[#1f2f3d]"
                />
                <button
                  type="button"
                  onClick={() => void handleFeedbackReply()}
                  disabled={!activeFeedbackRequestId || !feedbackReply.trim() || isSubmittingFeedback}
                  className="header-support-font mt-3 border border-[#6D28D9] bg-[linear-gradient(135deg,#7E3AF2_0%,#6D28D9_100%)] px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-white disabled:opacity-60"
                >
                  {isSubmittingFeedback ? "Posting..." : "Post Response"}
                </button>
              </div>
            </div>
          </article>

          <article className={`${panelClassName} p-5`}>
            <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f2f3d]">Response Checklist</h3>

            <div className="mt-4 grid gap-3">
              <div className="border border-[#c4cad1] bg-[#eef2f6] p-4">
                <div className="mb-2 flex items-center gap-2 text-[#1f638f]">
                  <MessageSquareMore className="h-4 w-4" />
                  <p className="header-support-font text-xs font-bold uppercase tracking-[0.09em]">Client Notes</p>
                </div>
                <p className="header-support-font text-sm font-semibold text-[#2b4358]">
                  Reply with timecoded updates so client approvals are faster.
                </p>
              </div>

              <div className="border border-[#c4cad1] bg-[#eef2f6] p-4">
                <div className="mb-2 flex items-center gap-2 text-[#1f638f]">
                  <Clock3 className="h-4 w-4" />
                  <p className="header-support-font text-xs font-bold uppercase tracking-[0.09em]">SLA Window</p>
                </div>
                <p className="header-support-font text-sm font-semibold text-[#2b4358]">Target first response within 4 hours of new feedback.</p>
              </div>

              <div className="border border-[#c4cad1] bg-[#eef2f6] p-4">
                <div className="mb-2 flex items-center gap-2 text-[#a24452]">
                  <CircleAlert className="h-4 w-4" />
                  <p className="header-support-font text-xs font-bold uppercase tracking-[0.09em]">Escalation Trigger</p>
                </div>
                <p className="header-support-font text-sm font-semibold text-[#7d3742]">
                  Flag blockers immediately when a request becomes overdue or feedback is unclear.
                </p>
              </div>
            </div>
          </article>
        </div>
      )}
    </DashboardShell>
  );
};

export default EditorDashboard;

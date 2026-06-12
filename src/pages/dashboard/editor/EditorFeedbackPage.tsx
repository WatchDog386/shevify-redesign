import { FormEvent, useEffect, useMemo, useState } from "react";
import { BarChart3, MessageSquareMore, Send } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { createRequestMessage, getRequestFeedback, getRequestMessages, updateRequestStatus, type RequestFeedbackRecord } from "@/lib/dashboardApi";
import { formatDateTime, toRelativeHours } from "./editorShared";
import { useEditorWorkspaceData } from "./useEditorWorkspaceData";

const feedbackDecisionTone: Record<string, string> = {
  approved: "bg-emerald-500/10 text-emerald-200 border-emerald-500/20",
  revision_requested: "bg-amber-500/10 text-amber-200 border-amber-500/25",
  comment: "bg-blue-500/10 text-blue-200 border-blue-500/20",
};

const EditorFeedbackPage = () => {
  const { assignments, stats, error: loadError, accessToken } = useEditorWorkspaceData();
  const surfaceClassName = "rounded-2xl border border-white/8 bg-[#12161d] shadow-[0_10px_22px_rgba(0,0,0,0.2)]";
  const surfaceSoftClassName = "rounded-xl border border-white/10 bg-[#10151c]";
  const inputClassName = "rounded-xl border border-white/10 bg-[#10151c] px-3 py-2 text-sm text-white/85 outline-none placeholder:text-white/35";
  const [activeRequestId, setActiveRequestId] = useState<string>("");
  const [feedbackItems, setFeedbackItems] = useState<RequestFeedbackRecord[]>([]);
  const [reply, setReply] = useState("");
  const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [isStartingRedo, setIsStartingRedo] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formMessage, setFormMessage] = useState<string | null>(null);

  const feedbackQueue = useMemo(
    () => assignments.filter((assignment) => ["in_review", "revision_requested", "delivered"].includes(assignment.status)),
    [assignments],
  );

  useEffect(() => {
    if (!activeRequestId && feedbackQueue[0]?.id) {
      setActiveRequestId(feedbackQueue[0].id);
    }
  }, [activeRequestId, feedbackQueue]);

  useEffect(() => {
    const loadFeedback = async () => {
      if (!accessToken || !activeRequestId) {
        setFeedbackItems([]);
        return;
      }

      setIsLoadingFeedback(true);

      try {
        const response = await getRequestFeedback(accessToken, activeRequestId);
        setFeedbackItems(response);
        setFormError(null);
      } catch (caughtError) {
        const message = caughtError instanceof Error ? caughtError.message : "Unable to load feedback";
        setFormError(message);
      } finally {
        setIsLoadingFeedback(false);
      }
    };

    void loadFeedback();
  }, [accessToken, activeRequestId]);

  const summary = useMemo(() => {
    const approved = feedbackItems.filter((item) => item.decision === "approved").length;
    const revisionRequested = feedbackItems.filter((item) => item.decision === "revision_requested").length;
    const comments = feedbackItems.filter((item) => item.decision === "comment").length;

    const total = Math.max(feedbackItems.length, 1);

    return {
      approved,
      revisionRequested,
      comments,
      approvedRate: Math.round((approved / total) * 100),
      revisionRate: Math.round((revisionRequested / total) * 100),
      commentRate: Math.round((comments / total) * 100),
    };
  }, [feedbackItems]);

  const trendRows = [
    { label: "Clarity", value: Math.max(52, 74 - summary.revisionRate / 2) },
    { label: "Turnaround", value: Math.max(45, 78 - summary.commentRate / 3) },
    { label: "Satisfaction", value: Math.max(40, 58 + summary.approvedRate / 3) },
  ];

  const handleSendReply = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!accessToken || !activeRequestId || !reply.trim()) {
      return;
    }

    setIsSendingReply(true);
    setFormError(null);
    setFormMessage(null);

    try {
      await createRequestMessage(accessToken, activeRequestId, reply.trim());
      await getRequestMessages(accessToken, activeRequestId);
      setReply("");
      setFormMessage("Reply sent to client thread.");
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Could not send reply";
      setFormError(message);
    } finally {
      setIsSendingReply(false);
    }
  };

  const handleStartRedo = async () => {
    if (!accessToken || !activeRequestId) {
      return;
    }

    setIsStartingRedo(true);

    try {
      await updateRequestStatus(accessToken, activeRequestId, "in_edit");
      setFormMessage("Redo started. Project moved back to in edit.");
      setFormError(null);
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Could not start redo";
      setFormError(message);
    } finally {
      setIsStartingRedo(false);
    }
  };

  return (
    <DashboardShell
      role="editor"
      title="Feedback"
      subtitle="Analytics-driven review of client responses and revision signals"
      stats={stats}
    >
      {(loadError || formError) && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-200">
          {formError ?? loadError}
        </div>
      )}
      {formMessage && (
        <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-200">
          {formMessage}
        </div>
      )}

      <section className="grid gap-4 xl:grid-cols-[1.1fr_1fr_1fr]">
        <article className={`${surfaceClassName} p-5`}>
          <h3 className="text-[16px] font-semibold text-white">Feedback Analysis</h3>
          <div className="mt-4 grid gap-2">
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0f141b] px-3 py-2">
              <span className="text-sm font-medium text-white/70">Approved</span>
              <span className="text-sm font-semibold text-white">{summary.approved}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0f141b] px-3 py-2">
              <span className="text-sm font-medium text-white/70">Revisions</span>
              <span className="text-sm font-semibold text-white">{summary.revisionRequested}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0f141b] px-3 py-2">
              <span className="text-sm font-medium text-white/70">Comments</span>
              <span className="text-sm font-semibold text-white">{summary.comments}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleStartRedo()}
            disabled={!activeRequestId || isStartingRedo}
            className="mt-4 inline-flex items-center rounded-xl bg-[#b7ff4a] px-4 py-2 text-[13px] font-medium text-black shadow-[0_8px_18px_rgba(183,255,74,0.2)] hover:bg-[#c4ff67] disabled:opacity-60"
          >
            {isStartingRedo ? "Saving" : "Start Redo For Selected"}
          </button>
        </article>

        <article className={`${surfaceClassName} p-5`}>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-[16px] font-semibold text-white">Quality Trend</h3>
            <BarChart3 className="h-5 w-5 text-white/55" />
          </div>
          <div className="grid gap-3">
            {trendRows.map((row) => (
              <div key={row.label}>
                <div className="mb-1 flex items-center justify-between">
                  <p className="text-xs font-semibold text-white/65">{row.label}</p>
                  <p className="text-xs font-semibold text-white/65">{row.value}%</p>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-black/20">
                  <div className="h-full rounded-full bg-[#b7ff4a]" style={{ width: `${row.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className={`${surfaceClassName} p-5`}>
          <h3 className="text-[16px] font-semibold text-white">Queue Selector</h3>
          <select
            value={activeRequestId}
            onChange={(event) => setActiveRequestId(event.target.value)}
            className={`${inputClassName} mt-4 w-full`}
          >
            {feedbackQueue.length === 0 && <option value="">No feedback queue</option>}
            {feedbackQueue.map((assignment) => (
              <option key={assignment.id} value={assignment.id}>
                {assignment.title}
              </option>
            ))}
          </select>

          <div className={`mt-4 ${surfaceSoftClassName} p-3`}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Guidance</p>
            <p className="mt-2 text-sm text-[#7f8a97]">
              Use feedback decisions as structured signals: revision requests should move immediately into focused redo execution.
            </p>
          </div>
        </article>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
        <article className={`${surfaceClassName} overflow-hidden`}>
          <header className="flex items-center justify-between border-b border-white/8 px-5 py-4">
            <h3 className="text-[16px] font-semibold text-white">Feedback Inbox</h3>
            <MessageSquareMore className="h-4 w-4 text-white/55" />
          </header>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse">
              <thead className="bg-[#0f141b]">
                <tr>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Decision</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Note</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Time</th>
                </tr>
              </thead>
              <tbody>
                {isLoadingFeedback && (
                  <tr>
                    <td colSpan={3} className="px-4 py-5 text-center text-sm text-white/55">Loading feedback...</td>
                  </tr>
                )}

                {!isLoadingFeedback && feedbackItems.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-4 py-5 text-center text-sm text-white/55">No feedback items for this project.</td>
                  </tr>
                )}

                {!isLoadingFeedback &&
                  feedbackItems.map((item) => (
                    <tr key={item.id} className="border-t border-white/8 even:bg-[#10151c]">
                      <td className="px-4 py-3">
                        <span className={`header-support-font inline-flex border px-2 py-1 text-[0.65rem] font-bold uppercase tracking-wide ${feedbackDecisionTone[item.decision] ?? "bg-[#eef6ff] text-[#1f5b8f]"}`}>
                          {item.decision.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-white/75">{item.note}</td>
                      <td className="px-4 py-3 text-sm text-white/55">{toRelativeHours(item.created_at)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </article>

        <form className={`${surfaceClassName} p-5`} onSubmit={handleSendReply}>
          <h3 className="text-[16px] font-semibold text-white">Reply Panel</h3>
          <p className="mt-2 text-xs text-white/45">
            Last update: {feedbackItems[0] ? formatDateTime(feedbackItems[0].created_at) : "No recent feedback"}
          </p>

          <textarea
            rows={7}
            value={reply}
            onChange={(event) => setReply(event.target.value)}
            placeholder="Write your response and delivery plan"
            className={`${inputClassName} mt-4 w-full`}
          />

          <button
            type="submit"
            disabled={!activeRequestId || !reply.trim() || isSendingReply}
            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#b7ff4a] px-4 py-2 text-[13px] font-medium text-black shadow-[0_8px_18px_rgba(183,255,74,0.2)] hover:bg-[#c4ff67] disabled:opacity-60"
          >
            <Send className="h-3.5 w-3.5" />
            {isSendingReply ? "Sending" : "Send Reply"}
          </button>
        </form>
      </section>
    </DashboardShell>
  );
};

export default EditorFeedbackPage;

import { FormEvent, useEffect, useMemo, useState } from "react";
import { BarChart3, MessageSquareMore, Send } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { createRequestMessage, getRequestFeedback, getRequestMessages, updateRequestStatus, type RequestFeedbackRecord } from "@/lib/dashboardApi";
import { formatDateTime, toRelativeHours } from "./editorShared";
import { useEditorWorkspaceData } from "./useEditorWorkspaceData";

const feedbackDecisionTone: Record<string, string> = {
  approved: "bg-[#e9f8f0] text-[#1f7a52]",
  revision_requested: "bg-[#fff2e8] text-[#b45309]",
  comment: "bg-[#eef6ff] text-[#1f5b8f]",
};

const EditorFeedbackPage = () => {
  const { assignments, stats, error: loadError, accessToken } = useEditorWorkspaceData();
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
        <div className="header-support-font border border-[#d6b4b4] bg-[#e7d6d6] px-4 py-3 text-sm font-semibold text-[#8d3131]">
          {formError ?? loadError}
        </div>
      )}
      {formMessage && (
        <div className="header-support-font border border-[#9cc8b7] bg-[#e5f4ee] px-4 py-3 text-sm font-semibold text-[#1f7a5f]">
          {formMessage}
        </div>
      )}

      <section className="grid gap-4 xl:grid-cols-[1.1fr_1fr_1fr]">
        <article className="border border-[#cfd6de] bg-white p-5 shadow-[0_8px_14px_rgba(30,64,99,0.08)]">
          <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f3446]">Feedback Analysis</h3>
          <div className="mt-4 grid gap-2">
            <div className="flex items-center justify-between border border-[#dde4ec] bg-[#f6f9fc] px-3 py-2">
              <span className="header-support-font text-sm font-semibold text-[#3b586f]">Approved</span>
              <span className="header-display-font text-sm font-extrabold text-[#1f3446]">{summary.approved}</span>
            </div>
            <div className="flex items-center justify-between border border-[#dde4ec] bg-[#f6f9fc] px-3 py-2">
              <span className="header-support-font text-sm font-semibold text-[#3b586f]">Revisions</span>
              <span className="header-display-font text-sm font-extrabold text-[#1f3446]">{summary.revisionRequested}</span>
            </div>
            <div className="flex items-center justify-between border border-[#dde4ec] bg-[#f6f9fc] px-3 py-2">
              <span className="header-support-font text-sm font-semibold text-[#3b586f]">Comments</span>
              <span className="header-display-font text-sm font-extrabold text-[#1f3446]">{summary.comments}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleStartRedo()}
            disabled={!activeRequestId || isStartingRedo}
            className="header-support-font mt-4 border border-[#1f88e5] bg-[#1f88e5] px-3 py-2 text-xs font-bold uppercase tracking-[0.09em] text-white disabled:opacity-60"
          >
            {isStartingRedo ? "Saving" : "Start Redo For Selected"}
          </button>
        </article>

        <article className="border border-[#cfd6de] bg-white p-5 shadow-[0_8px_14px_rgba(30,64,99,0.08)]">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f3446]">Quality Trend</h3>
            <BarChart3 className="h-5 w-5 text-[#1f88e5]" />
          </div>
          <div className="grid gap-3">
            {trendRows.map((row) => (
              <div key={row.label}>
                <div className="mb-1 flex items-center justify-between">
                  <p className="header-support-font text-xs font-semibold text-[#3f5b71]">{row.label}</p>
                  <p className="header-support-font text-xs font-bold text-[#3f5b71]">{row.value}%</p>
                </div>
                <div className="h-2.5 overflow-hidden bg-[#e3e9ef]">
                  <div className="h-full bg-[#1f88e5]" style={{ width: `${row.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="border border-[#cfd6de] bg-white p-5 shadow-[0_8px_14px_rgba(30,64,99,0.08)]">
          <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f3446]">Queue Selector</h3>
          <select
            value={activeRequestId}
            onChange={(event) => setActiveRequestId(event.target.value)}
            className="header-support-font mt-4 w-full border border-[#c9d4de] bg-white px-3 py-2 text-sm font-semibold text-[#2d4a62]"
          >
            {feedbackQueue.length === 0 && <option value="">No feedback queue</option>}
            {feedbackQueue.map((assignment) => (
              <option key={assignment.id} value={assignment.id}>
                {assignment.title}
              </option>
            ))}
          </select>

          <div className="mt-4 border border-[#dde4ec] bg-[#f6f9fc] p-3">
            <p className="header-support-font text-xs font-bold uppercase tracking-[0.1em] text-[#4c6680]">Guidance</p>
            <p className="header-support-font mt-2 text-sm font-semibold text-[#456179]">
              Use feedback decisions as structured signals: revision requests should move immediately into focused redo execution.
            </p>
          </div>
        </article>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
        <article className="border border-[#cfd6de] bg-white shadow-[0_8px_14px_rgba(30,64,99,0.08)]">
          <header className="flex items-center justify-between border-b border-[#dde4ec] bg-[#f4f8fc] px-5 py-3">
            <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f3446]">Feedback Inbox</h3>
            <MessageSquareMore className="h-4 w-4 text-[#1f88e5]" />
          </header>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse">
              <thead className="bg-[#f8fafc]">
                <tr>
                  <th className="header-support-font px-4 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Decision</th>
                  <th className="header-support-font px-4 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Note</th>
                  <th className="header-support-font px-4 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Time</th>
                </tr>
              </thead>
              <tbody>
                {isLoadingFeedback && (
                  <tr>
                    <td colSpan={3} className="header-support-font px-4 py-5 text-center text-sm font-semibold text-[#5d7388]">Loading feedback...</td>
                  </tr>
                )}

                {!isLoadingFeedback && feedbackItems.length === 0 && (
                  <tr>
                    <td colSpan={3} className="header-support-font px-4 py-5 text-center text-sm font-semibold text-[#5d7388]">No feedback items for this project.</td>
                  </tr>
                )}

                {!isLoadingFeedback &&
                  feedbackItems.map((item) => (
                    <tr key={item.id} className="border-t border-[#e3e9ef] even:bg-[#fbfdff]">
                      <td className="px-4 py-3">
                        <span className={`header-support-font inline-flex border px-2 py-1 text-[0.65rem] font-bold uppercase tracking-wide ${feedbackDecisionTone[item.decision] ?? "bg-[#eef6ff] text-[#1f5b8f]"}`}>
                          {item.decision.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="header-support-font px-4 py-3 text-sm font-semibold text-[#35516a]">{item.note}</td>
                      <td className="header-support-font px-4 py-3 text-sm font-semibold text-[#5c758a]">{toRelativeHours(item.created_at)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </article>

        <form className="border border-[#cfd6de] bg-white p-5 shadow-[0_8px_14px_rgba(30,64,99,0.08)]" onSubmit={handleSendReply}>
          <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f3446]">Reply Panel</h3>
          <p className="header-support-font mt-2 text-xs font-semibold text-[#688095]">
            Last update: {feedbackItems[0] ? formatDateTime(feedbackItems[0].created_at) : "No recent feedback"}
          </p>

          <textarea
            rows={7}
            value={reply}
            onChange={(event) => setReply(event.target.value)}
            placeholder="Write your response and delivery plan"
            className="header-support-font mt-4 w-full border border-[#c9d4de] bg-white px-3 py-2 text-sm font-semibold text-[#2f4b64] outline-none placeholder:text-[#90a3b5]"
          />

          <button
            type="submit"
            disabled={!activeRequestId || !reply.trim() || isSendingReply}
            className="header-support-font mt-3 inline-flex items-center gap-2 border border-[#1f88e5] bg-[#1f88e5] px-3 py-2 text-xs font-bold uppercase tracking-[0.09em] text-white disabled:opacity-60"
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

import { useMemo, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { respondToEditorAssignment, updateRequestStatus, type EditorAssignmentRecord } from "@/lib/dashboardApi";
import { editorStatusToneMap, formatDate } from "./editorShared";
import { useEditorWorkspaceData } from "./useEditorWorkspaceData";

const EditorAssignmentsPage = () => {
  const { assignments, stats, error: loadError, accessToken, refresh } = useEditorWorkspaceData();
  const surfaceClassName = "rounded-2xl border border-white/8 bg-[#12161d] shadow-[0_10px_22px_rgba(0,0,0,0.2)]";
  const surfaceSoftClassName = "rounded-xl border border-white/10 bg-[#10151c]";
  const [rejectionReasonById, setRejectionReasonById] = useState<Record<string, string>>({});
  const [isActingRequestId, setIsActingRequestId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  const handleAcceptAssignment = async (requestId: string) => {
    if (!accessToken) {
      return;
    }

    setIsActingRequestId(requestId);

    try {
      await respondToEditorAssignment(accessToken, requestId, { action: "accept" });
      await refresh();
      setActionMessage("Assignment accepted.");
      setError(null);
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Could not accept assignment";
      setError(message);
    } finally {
      setIsActingRequestId(null);
    }
  };

  const handleRejectAssignment = async (requestId: string) => {
    if (!accessToken) {
      return;
    }

    const reason = rejectionReasonById[requestId]?.trim();

    if (!reason) {
      setError("Please provide a rejection reason before submitting.");
      return;
    }

    setIsActingRequestId(requestId);

    try {
      await respondToEditorAssignment(accessToken, requestId, { action: "reject", reason });
      await refresh();
      setRejectionReasonById((previous) => ({ ...previous, [requestId]: "" }));
      setActionMessage("Assignment rejected and returned to queue.");
      setError(null);
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Could not reject assignment";
      setError(message);
    } finally {
      setIsActingRequestId(null);
    }
  };

  const handleMoveToEdit = async (requestId: string) => {
    if (!accessToken) {
      return;
    }

    setIsActingRequestId(requestId);

    try {
      await updateRequestStatus(accessToken, requestId, "in_edit");
      await refresh();
      setActionMessage("Project moved to editing.");
      setError(null);
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Could not update status";
      setError(message);
    } finally {
      setIsActingRequestId(null);
    }
  };

  const handleSubmitToClient = async (requestId: string) => {
    if (!accessToken) {
      return;
    }

    setIsActingRequestId(requestId);

    try {
      await updateRequestStatus(accessToken, requestId, "in_review");
      await refresh();
      setActionMessage("Submitted to client review.");
      setError(null);
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Could not submit to client";
      setError(message);
    } finally {
      setIsActingRequestId(null);
    }
  };

  const renderActions = (assignment: EditorAssignmentRecord) => {
    const isBusy = isActingRequestId === assignment.id;

    if (assignment.status === "assigned") {
      return (
        <div className="grid gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleAcceptAssignment(assignment.id)}
              disabled={isBusy}
              className="inline-flex items-center gap-1 rounded-xl bg-[#b7ff4a] px-3 py-1.5 text-[11px] font-semibold text-black hover:bg-[#c4ff67] disabled:opacity-60"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {isBusy ? "Working" : "Accept"}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <input
              value={rejectionReasonById[assignment.id] ?? ""}
              onChange={(event) =>
                setRejectionReasonById((previous) => ({
                  ...previous,
                  [assignment.id]: event.target.value,
                }))
              }
              placeholder="Reason for reject"
              className={`min-w-[170px] ${surfaceSoftClassName} px-3 py-1.5 text-xs text-white/85 outline-none placeholder:text-white/35`}
            />
            <button
              type="button"
              onClick={() => void handleRejectAssignment(assignment.id)}
              disabled={isBusy}
              className="inline-flex items-center gap-1 rounded-xl bg-[#ff4b54] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#ff5d65] disabled:opacity-60"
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
        <button
          type="button"
          onClick={() => void handleMoveToEdit(assignment.id)}
          disabled={isBusy}
          className="rounded-xl bg-[#b7ff4a] px-3 py-1.5 text-[11px] font-semibold text-black hover:bg-[#c4ff67] disabled:opacity-60"
        >
          {isBusy ? "Saving" : "Start Redo"}
        </button>
      );
    }

    if (assignment.status === "in_edit") {
      return (
        <button
          type="button"
          onClick={() => void handleSubmitToClient(assignment.id)}
          disabled={isBusy}
          className="rounded-xl bg-[#b7ff4a] px-3 py-1.5 text-[11px] font-semibold text-black hover:bg-[#c4ff67] disabled:opacity-60"
        >
          {isBusy ? "Saving" : "Submit to Client"}
        </button>
      );
    }

    if (assignment.status === "in_review") {
      return <span className="text-xs text-white/55">Waiting for client decision</span>;
    }

    if (assignment.status === "delivered") {
      return <span className="text-xs text-emerald-200">Completed</span>;
    }

    return <span className="text-xs text-white/55">No action</span>;
  };

  return (
    <DashboardShell
      role="editor"
      title="Assignments"
      subtitle="Accept or reject work, handle redo, and submit projects to clients"
      stats={stats}
    >
      {(loadError || error) && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-200">
          {error ?? loadError}
        </div>
      )}
      {actionMessage && (
        <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-200">
          {actionMessage}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-3">
        <article className={`${surfaceClassName} p-4`}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Awaiting Acceptance</p>
          <p className="mt-1 text-[20px] font-semibold text-white">{awaitingAcceptanceCount}</p>
        </article>
        <article className={`${surfaceClassName} p-4`}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">In Editing / Redo</p>
          <p className="mt-1 text-[20px] font-semibold text-white">{activeWorkCount}</p>
        </article>
        <article className={`${surfaceClassName} p-4`}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Waiting Review</p>
          <p className="mt-1 text-[20px] font-semibold text-white">{needsClientReviewCount}</p>
        </article>
      </section>

      <article className={`overflow-hidden ${surfaceClassName}`}>
        <header className="flex items-center justify-between border-b border-white/8 px-5 py-4">
          <h3 className="text-[16px] font-semibold text-white">Assignment Board</h3>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] border-collapse">
            <thead className="bg-[#0f141b]">
              <tr>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Project</th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Client</th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Reviewer</th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Status</th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Due</th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Actions</th>
              </tr>
            </thead>
            <tbody>
              {assignments.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-5 text-center text-sm text-white/55">
                    No assignments in your queue.
                  </td>
                </tr>
              )}
              {assignments.map((assignment) => (
                <tr key={assignment.id} className="border-t border-white/8 even:bg-[#10151c]">
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium text-white">{assignment.title}</p>
                    <p className="mt-1 text-xs text-white/45">{assignment.id}</p>
                  </td>
                  <td className="px-4 py-3 text-sm text-white/55">{assignment.client_name ?? "Client"}</td>
                  <td className="px-4 py-3 text-sm text-white/55">{assignment.reviewer_name ?? "Reviewer"}</td>
                  <td className="px-4 py-3">
                    <span className={`header-support-font inline-flex border px-2 py-1 text-[0.65rem] font-bold uppercase tracking-wide ${editorStatusToneMap[assignment.status] ?? "bg-[#edf3f8] text-[#4f6b81]"}`}>
                      {assignment.status.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-white/55">{formatDate(assignment.due_at)}</td>
                  <td className="px-4 py-3">{renderActions(assignment)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </DashboardShell>
  );
};

export default EditorAssignmentsPage;

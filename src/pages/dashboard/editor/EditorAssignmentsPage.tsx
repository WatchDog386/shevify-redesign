import { useMemo, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { respondToEditorAssignment, updateRequestStatus, type EditorAssignmentRecord } from "@/lib/dashboardApi";
import { editorStatusToneMap, formatDate } from "./editorShared";
import { useEditorWorkspaceData } from "./useEditorWorkspaceData";

const EditorAssignmentsPage = () => {
  const { assignments, stats, error: loadError, accessToken, refresh } = useEditorWorkspaceData();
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
              className="header-support-font inline-flex items-center gap-1 border border-[#16a375] bg-[linear-gradient(135deg,#22C55E_0%,#10B981_100%)] px-2 py-1 text-[0.66rem] font-bold uppercase tracking-[0.08em] text-white disabled:opacity-60"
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
              className="header-support-font min-w-[170px] border border-[#c4ced8] bg-white px-2 py-1 text-xs font-semibold text-[#1f2f3d]"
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
        <button
          type="button"
          onClick={() => void handleMoveToEdit(assignment.id)}
          disabled={isBusy}
          className="header-support-font border border-[#1f6fb3] bg-[#2d88db] px-2 py-1 text-[0.66rem] font-bold uppercase tracking-[0.08em] text-white disabled:opacity-60"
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
          className="header-support-font border border-[#1f6fb3] bg-[#2d88db] px-2 py-1 text-[0.66rem] font-bold uppercase tracking-[0.08em] text-white disabled:opacity-60"
        >
          {isBusy ? "Saving" : "Submit to Client"}
        </button>
      );
    }

    if (assignment.status === "in_review") {
      return <span className="header-support-font text-xs font-semibold text-[#4f5864]">Waiting for client decision</span>;
    }

    if (assignment.status === "delivered") {
      return <span className="header-support-font text-xs font-semibold text-[#0d8b5b]">Completed</span>;
    }

    return <span className="header-support-font text-xs font-semibold text-[#4f5864]">No action</span>;
  };

  return (
    <DashboardShell
      role="editor"
      title="Assignments"
      subtitle="Accept or reject work, handle redo, and submit projects to clients"
      stats={stats}
    >
      {(loadError || error) && (
        <div className="header-support-font border border-[#d6b4b4] bg-[#e7d6d6] px-4 py-3 text-sm font-semibold text-[#8d3131]">
          {error ?? loadError}
        </div>
      )}
      {actionMessage && (
        <div className="header-support-font border border-[#9cc8b7] bg-[#e5f4ee] px-4 py-3 text-sm font-semibold text-[#1f7a5f]">
          {actionMessage}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-3">
        <article className="border border-[#cfd6de] bg-white p-4 shadow-[0_8px_14px_rgba(30,64,99,0.08)]">
          <p className="header-support-font text-xs font-bold uppercase tracking-[0.1em] text-[#5a7287]">Awaiting Acceptance</p>
          <p className="header-display-font mt-1 text-[1.35rem] font-extrabold text-[#1d3447]">{awaitingAcceptanceCount}</p>
        </article>
        <article className="border border-[#cfd6de] bg-white p-4 shadow-[0_8px_14px_rgba(30,64,99,0.08)]">
          <p className="header-support-font text-xs font-bold uppercase tracking-[0.1em] text-[#5a7287]">In Editing / Redo</p>
          <p className="header-display-font mt-1 text-[1.35rem] font-extrabold text-[#1d3447]">{activeWorkCount}</p>
        </article>
        <article className="border border-[#cfd6de] bg-white p-4 shadow-[0_8px_14px_rgba(30,64,99,0.08)]">
          <p className="header-support-font text-xs font-bold uppercase tracking-[0.1em] text-[#5a7287]">Waiting Review</p>
          <p className="header-display-font mt-1 text-[1.35rem] font-extrabold text-[#1d3447]">{needsClientReviewCount}</p>
        </article>
      </section>

      <article className="border border-[#cfd6de] bg-white shadow-[0_8px_14px_rgba(30,64,99,0.08)]">
        <header className="flex items-center justify-between border-b border-[#dde4ec] bg-[#f4f8fc] px-5 py-3">
          <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f3446]">Assignment Board</h3>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] border-collapse">
            <thead className="bg-[#f8fafc]">
              <tr>
                <th className="header-support-font px-4 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Project</th>
                <th className="header-support-font px-4 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Client</th>
                <th className="header-support-font px-4 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Reviewer</th>
                <th className="header-support-font px-4 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Status</th>
                <th className="header-support-font px-4 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Due</th>
                <th className="header-support-font px-4 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {assignments.length === 0 && (
                <tr>
                  <td colSpan={6} className="header-support-font px-4 py-5 text-center text-sm font-semibold text-[#5d7388]">
                    No assignments in your queue.
                  </td>
                </tr>
              )}
              {assignments.map((assignment) => (
                <tr key={assignment.id} className="border-t border-[#e3e9ef] even:bg-[#fbfdff]">
                  <td className="px-4 py-3">
                    <p className="header-support-font text-sm font-semibold text-[#234058]">{assignment.title}</p>
                    <p className="header-support-font mt-1 text-xs font-semibold text-[#6c8194]">{assignment.id}</p>
                  </td>
                  <td className="header-support-font px-4 py-3 text-sm font-semibold text-[#37546d]">{assignment.client_name ?? "Client"}</td>
                  <td className="header-support-font px-4 py-3 text-sm font-semibold text-[#37546d]">{assignment.reviewer_name ?? "Reviewer"}</td>
                  <td className="px-4 py-3">
                    <span className={`header-support-font inline-flex border px-2 py-1 text-[0.65rem] font-bold uppercase tracking-wide ${editorStatusToneMap[assignment.status] ?? "bg-[#edf3f8] text-[#4f6b81]"}`}>
                      {assignment.status.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="header-support-font px-4 py-3 text-sm font-semibold text-[#5a7389]">{formatDate(assignment.due_at)}</td>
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

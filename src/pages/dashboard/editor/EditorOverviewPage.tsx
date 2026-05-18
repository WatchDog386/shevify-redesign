import { BarChart3, MessageSquare, PieChart, UserRound, UsersRound } from "lucide-react";
import { Link } from "react-router-dom";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { editorStatusToneMap, formatDateTime } from "./editorShared";
import { useEditorWorkspaceData } from "./useEditorWorkspaceData";

const monthSeries = ["JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

const EditorOverviewPage = () => {
  const { assignments, activity, stats, error } = useEditorWorkspaceData();

  const deliveredCount = assignments.filter((assignment) => assignment.status === "delivered").length;
  const reviewCount = assignments.filter((assignment) => assignment.status === "in_review").length;
  const revisionCount = assignments.filter((assignment) => assignment.status === "revision_requested").length;
  const editingCount = assignments.filter((assignment) => assignment.status === "in_edit").length;

  const baseLoad = Math.max(assignments.length, 1);
  const workflowBreakdown = [
    { label: "Editing", value: Math.round((editingCount / baseLoad) * 100), color: "#0ea5e9" },
    { label: "In Review", value: Math.round((reviewCount / baseLoad) * 100), color: "#22c55e" },
    { label: "Revision", value: Math.round((revisionCount / baseLoad) * 100), color: "#f59e0b" },
    { label: "Delivered", value: Math.round((deliveredCount / baseLoad) * 100), color: "#2563eb" },
  ];

  const conic = `conic-gradient(${workflowBreakdown
    .map((segment, index) => {
      const previous = workflowBreakdown.slice(0, index).reduce((sum, item) => sum + item.value, 0);
      const next = previous + segment.value;
      return `${segment.color} ${previous}% ${next}%`;
    })
    .join(",")})`;

  const chartRows = monthSeries.map((month, index) => {
    const thisYear = Math.max(18, 42 + index * 8 + (editingCount + deliveredCount) * 2 - (index % 2 === 0 ? 6 : 0));
    const lastYear = Math.max(12, thisYear - (10 + (index % 3) * 5));

    return {
      month,
      thisYear,
      lastYear,
    };
  });

  const topClients = Array.from(new Set(assignments.map((assignment) => assignment.client_name ?? "Client"))).slice(0, 8);
  const surfaceClassName = "rounded-2xl border border-white/8 bg-[#12161d] shadow-[0_10px_22px_rgba(0,0,0,0.2)]";
  const surfaceSoftClassName = "rounded-xl border border-white/10 bg-[#10151c]";

  return (
    <DashboardShell
      role="editor"
      title="Dashboard"
      subtitle="Your clean command center for assignments, communication, and outcomes"
      stats={stats}
    >
      {error && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-200">
          {error}
        </div>
      )}

      <section className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <article className={`overflow-hidden ${surfaceClassName}`}>
          <div className="grid gap-5 px-6 py-6 md:grid-cols-[1.35fr_1fr] md:items-center">
            <div>
              <p className="text-[12px] tracking-[0.08em] text-[#98a3b0] uppercase">Editor Workspace</p>
              <h2 className="mt-2 text-[22px] font-semibold tracking-tight text-white">Editor Overview</h2>
              <p className="mt-2 text-sm text-[#7f8a97]">
                Quick pulse on workload, timeline, and client outcomes. No mixed pages, this screen is purely your dashboard summary.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  to="/dashboard/editor/assignments"
                  className="rounded-xl bg-[#b7ff4a] px-4 py-2 text-[13px] font-medium text-black shadow-[0_8px_18px_rgba(183,255,74,0.2)] hover:bg-[#c4ff67]"
                >
                  Open Assignments
                </Link>
                <Link
                  to="/dashboard/editor/messages"
                  className="rounded-xl border border-white/10 bg-[#10151c] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#111821]"
                >
                  Open Messages
                </Link>
                <Link
                  to="/dashboard/editor/feedback"
                  className="rounded-xl border border-white/10 bg-[#10151c] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#111821]"
                >
                  Open Feedback
                </Link>
              </div>
            </div>

            <div className={`${surfaceSoftClassName} p-4`}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Live Snapshot</p>
              <div className="mt-3 grid gap-2">
                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0f141b] px-3 py-2">
                  <span className="text-xs font-semibold text-white/65">Active Queue</span>
                  <span className="text-base font-semibold text-white">{assignments.length}</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0f141b] px-3 py-2">
                  <span className="text-xs font-semibold text-white/65">Delivered</span>
                  <span className="text-base font-semibold text-white">{deliveredCount}</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0f141b] px-3 py-2">
                  <span className="text-xs font-semibold text-white/65">Needs Review</span>
                  <span className="text-base font-semibold text-white">{reviewCount}</span>
                </div>
              </div>
            </div>
          </div>
        </article>

        <article className={`${surfaceClassName} p-5`}>
          <h3 className="text-[16px] font-semibold text-white">Direct Chat Highlights</h3>
          <div className="mt-4 grid gap-2">
            {activity.slice(0, 4).map((entry) => (
              <div key={entry.id} className="rounded-xl border border-white/10 bg-[#10151c] px-3 py-2">
                <p className="text-sm font-medium text-white">{entry.action}</p>
                <p className="mt-1 text-xs text-white/45">{formatDateTime(entry.timestamp)}</p>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.4fr_1fr_1fr]">
        <article className={`${surfaceClassName} p-5`}>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Signals</p>
              <h3 className="mt-1 text-[16px] font-semibold text-white">Delivery Output Over Time</h3>
            </div>
            <BarChart3 className="h-5 w-5 text-white/55" />
          </div>

          <div className="grid gap-2">
            {chartRows.map((row) => (
              <div key={row.month} className="grid grid-cols-[40px_1fr] items-center gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/45">{row.month}</p>
                <div className="grid grid-cols-2 gap-2">
                  <div className="h-2.5 overflow-hidden rounded-full bg-black/20">
                    <div className="h-2.5 rounded-full bg-[#b7ff4a]" style={{ width: `${Math.min(row.thisYear, 100)}%` }} />
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-black/20">
                    <div className="h-2.5 rounded-full bg-white/25" style={{ width: `${Math.min(row.lastYear, 100)}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 flex gap-4">
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-white/55"><span className="h-2.5 w-2.5 rounded-sm bg-[#b7ff4a]" />This year</p>
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-white/55"><span className="h-2.5 w-2.5 rounded-sm bg-white/25" />Last year</p>
          </div>
        </article>

        <article className={`${surfaceClassName} p-5`}>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-[16px] font-semibold text-white">Latest Members</h3>
            <UsersRound className="h-5 w-5 text-white/55" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {topClients.length === 0 && (
              <p className="col-span-2 rounded-xl border border-white/10 bg-[#10151c] px-3 py-4 text-center text-sm text-white/55">
                Clients will appear here after your first assignment.
              </p>
            )}
            {topClients.map((client) => {
              const initials = client
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();

              return (
                <div key={client} className="rounded-xl border border-white/10 bg-[#10151c] p-3 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#b7ff4a] text-sm font-semibold text-black">{initials}</div>
                  <p className="mt-2 text-xs font-semibold text-white/85">{client}</p>
                </div>
              );
            })}
          </div>
        </article>

        <article className={`${surfaceClassName} p-5`}>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-[16px] font-semibold text-white">Workflow Usage</h3>
            <PieChart className="h-5 w-5 text-white/55" />
          </div>

          <div className="mx-auto h-40 w-40 rounded-full" style={{ background: conic }}>
            <div className="mx-auto mt-7 h-26 w-26 translate-y-7 rounded-full bg-[#090c11]" />
          </div>

          <div className="mt-4 grid gap-2">
            {workflowBreakdown.map((segment) => (
              <p key={segment.label} className="flex items-center justify-between text-xs font-semibold text-white/55">
                <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: segment.color }} />{segment.label}</span>
                <span>{segment.value}%</span>
              </p>
            ))}
          </div>
        </article>
      </section>

      <article className={`${surfaceClassName} overflow-hidden`}>
        <header className="flex items-center justify-between border-b border-white/8 px-5 py-4">
          <h3 className="text-[16px] font-semibold text-white">Latest Projects</h3>
          <UserRound className="h-4 w-4 text-white/55" />
        </header>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse">
            <thead className="bg-[#0f141b]">
              <tr>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Project</th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Client</th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Status</th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Updated</th>
              </tr>
            </thead>
            <tbody>
              {assignments.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-5 text-center text-sm text-white/55">
                    No projects yet.
                  </td>
                </tr>
              )}

              {assignments.slice(0, 8).map((assignment) => (
                <tr key={assignment.id} className="border-t border-white/8 even:bg-[#10151c]">
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium text-white">{assignment.title}</p>
                    <p className="mt-1 text-xs text-white/45">{assignment.id}</p>
                  </td>
                  <td className="px-4 py-3 text-sm text-white/55">{assignment.client_name ?? "Client"}</td>
                  <td className="px-4 py-3">
                    <span className={`header-support-font inline-flex border px-2 py-1 text-[0.65rem] font-bold uppercase tracking-wide ${editorStatusToneMap[assignment.status] ?? "bg-[#edf3f8] text-[#4f6b81]"}`}>
                      {assignment.status.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-white/55">{formatDateTime(assignment.updated_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </DashboardShell>
  );
};

export default EditorOverviewPage;

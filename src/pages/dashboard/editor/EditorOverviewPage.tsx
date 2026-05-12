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

  return (
    <DashboardShell
      role="editor"
      title="Dashboard"
      subtitle="Your clean command center for assignments, communication, and outcomes"
      stats={stats}
    >
      {error && (
        <div className="header-support-font border border-[#d6b4b4] bg-[#e7d6d6] px-4 py-3 text-sm font-semibold text-[#8d3131]">
          {error}
        </div>
      )}

      <section className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <article className="overflow-hidden border border-[#cfd6de] bg-[linear-gradient(130deg,#ffffff_0%,#edf4fb_52%,#e4eef8_100%)] shadow-[0_10px_20px_rgba(30,64,99,0.08)]">
          <div className="grid gap-5 px-6 py-6 md:grid-cols-[1.35fr_1fr] md:items-center">
            <div>
              <p className="header-support-font text-[0.66rem] font-bold uppercase tracking-[0.15em] text-[#3e6c95]">Editor Workspace</p>
              <h2 className="header-display-font mt-2 text-[1.55rem] font-bold text-[#1d3447]">Better First Impression Dashboard</h2>
              <p className="header-support-font mt-2 text-sm font-semibold leading-relaxed text-[#4e6a80]">
                Quick pulse on workload, timeline, and client outcomes. No mixed pages, this screen is purely your dashboard summary.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  to="/dashboard/editor/assignments"
                  className="header-support-font border border-[#1d70b8] bg-[#1f88e5] px-3 py-2 text-xs font-bold uppercase tracking-[0.09em] text-white"
                >
                  Open Assignments
                </Link>
                <Link
                  to="/dashboard/editor/messages"
                  className="header-support-font border border-[#1d70b8] bg-white px-3 py-2 text-xs font-bold uppercase tracking-[0.09em] text-[#1d70b8]"
                >
                  Open Messages
                </Link>
                <Link
                  to="/dashboard/editor/feedback"
                  className="header-support-font border border-[#1d70b8] bg-white px-3 py-2 text-xs font-bold uppercase tracking-[0.09em] text-[#1d70b8]"
                >
                  Open Feedback
                </Link>
              </div>
            </div>

            <div className="border border-[#cfd6de] bg-white p-4">
              <p className="header-support-font text-xs font-bold uppercase tracking-[0.1em] text-[#5a7287]">Live Snapshot</p>
              <div className="mt-3 grid gap-2">
                <div className="flex items-center justify-between border border-[#dde4ec] bg-[#f5f8fb] px-3 py-2">
                  <span className="header-support-font text-xs font-semibold text-[#35506b]">Active Queue</span>
                  <span className="header-display-font text-base font-extrabold text-[#1c3950]">{assignments.length}</span>
                </div>
                <div className="flex items-center justify-between border border-[#dde4ec] bg-[#f5f8fb] px-3 py-2">
                  <span className="header-support-font text-xs font-semibold text-[#35506b]">Delivered</span>
                  <span className="header-display-font text-base font-extrabold text-[#1c3950]">{deliveredCount}</span>
                </div>
                <div className="flex items-center justify-between border border-[#dde4ec] bg-[#f5f8fb] px-3 py-2">
                  <span className="header-support-font text-xs font-semibold text-[#35506b]">Needs Review</span>
                  <span className="header-display-font text-base font-extrabold text-[#1c3950]">{reviewCount}</span>
                </div>
              </div>
            </div>
          </div>
        </article>

        <article className="border border-[#cfd6de] bg-white p-5 shadow-[0_8px_14px_rgba(30,64,99,0.08)]">
          <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f3446]">Direct Chat Highlights</h3>
          <div className="mt-4 grid gap-2">
            {activity.slice(0, 4).map((entry) => (
              <div key={entry.id} className="border border-[#dde4ec] bg-[#f6f9fc] px-3 py-2">
                <p className="header-support-font text-sm font-semibold text-[#2f4b64]">{entry.action}</p>
                <p className="header-support-font mt-1 text-xs font-semibold text-[#688095]">{formatDateTime(entry.timestamp)}</p>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.4fr_1fr_1fr]">
        <article className="border border-[#cfd6de] bg-white p-5 shadow-[0_8px_14px_rgba(30,64,99,0.08)]">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="header-support-font text-xs font-bold uppercase tracking-[0.1em] text-[#4c6680]">Sales Style Analysis</p>
              <h3 className="header-display-font mt-1 text-[1.05rem] font-semibold text-[#1f3446]">Delivery Output Over Time</h3>
            </div>
            <BarChart3 className="h-5 w-5 text-[#1f88e5]" />
          </div>

          <div className="grid gap-2">
            {chartRows.map((row) => (
              <div key={row.month} className="grid grid-cols-[40px_1fr] items-center gap-2">
                <p className="header-support-font text-[0.67rem] font-bold uppercase text-[#5d7388]">{row.month}</p>
                <div className="grid grid-cols-2 gap-2">
                  <div className="h-5 bg-[#dce6f2]">
                    <div className="h-5 bg-[#1f88e5]" style={{ width: `${Math.min(row.thisYear, 100)}%` }} />
                  </div>
                  <div className="h-5 bg-[#e8ecf0]">
                    <div className="h-5 bg-[#b7c0c9]" style={{ width: `${Math.min(row.lastYear, 100)}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 flex gap-4">
            <p className="header-support-font inline-flex items-center gap-1 text-xs font-semibold text-[#4f6579]"><span className="h-3 w-3 bg-[#1f88e5]" />This year</p>
            <p className="header-support-font inline-flex items-center gap-1 text-xs font-semibold text-[#4f6579]"><span className="h-3 w-3 bg-[#b7c0c9]" />Last year</p>
          </div>
        </article>

        <article className="border border-[#cfd6de] bg-white p-5 shadow-[0_8px_14px_rgba(30,64,99,0.08)]">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f3446]">Latest Members</h3>
            <UsersRound className="h-5 w-5 text-[#1f88e5]" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {topClients.length === 0 && (
              <p className="header-support-font col-span-2 border border-[#dde4ec] bg-[#f6f9fc] px-3 py-4 text-center text-sm font-semibold text-[#5d7388]">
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
                <div key={client} className="border border-[#dde4ec] bg-[#f6f9fc] p-3 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#e2edf9] text-sm font-bold text-[#1f4f7a]">{initials}</div>
                  <p className="header-support-font mt-2 text-xs font-bold text-[#2f4b64]">{client}</p>
                </div>
              );
            })}
          </div>
        </article>

        <article className="border border-[#cfd6de] bg-white p-5 shadow-[0_8px_14px_rgba(30,64,99,0.08)]">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f3446]">Workflow Usage</h3>
            <PieChart className="h-5 w-5 text-[#1f88e5]" />
          </div>

          <div className="mx-auto h-40 w-40 rounded-full" style={{ background: conic }}>
            <div className="mx-auto mt-7 h-26 w-26 translate-y-7 rounded-full bg-white" />
          </div>

          <div className="mt-4 grid gap-2">
            {workflowBreakdown.map((segment) => (
              <p key={segment.label} className="header-support-font flex items-center justify-between text-xs font-semibold text-[#3d556a]">
                <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: segment.color }} />{segment.label}</span>
                <span>{segment.value}%</span>
              </p>
            ))}
          </div>
        </article>
      </section>

      <article className="border border-[#cfd6de] bg-white shadow-[0_8px_14px_rgba(30,64,99,0.08)]">
        <header className="flex items-center justify-between border-b border-[#dde4ec] bg-[#f4f8fc] px-5 py-3">
          <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f3446]">Latest Projects</h3>
          <UserRound className="h-4 w-4 text-[#1f88e5]" />
        </header>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse">
            <thead className="bg-[#f8fafc]">
              <tr>
                <th className="header-support-font px-4 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Project</th>
                <th className="header-support-font px-4 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Client</th>
                <th className="header-support-font px-4 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Status</th>
                <th className="header-support-font px-4 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Updated</th>
              </tr>
            </thead>
            <tbody>
              {assignments.length === 0 && (
                <tr>
                  <td colSpan={4} className="header-support-font px-4 py-5 text-center text-sm font-semibold text-[#5d7388]">
                    No projects yet.
                  </td>
                </tr>
              )}

              {assignments.slice(0, 8).map((assignment) => (
                <tr key={assignment.id} className="border-t border-[#e3e9ef] even:bg-[#fbfdff]">
                  <td className="px-4 py-3">
                    <p className="header-support-font text-sm font-semibold text-[#234058]">{assignment.title}</p>
                    <p className="header-support-font mt-1 text-xs font-semibold text-[#6c8194]">{assignment.id}</p>
                  </td>
                  <td className="header-support-font px-4 py-3 text-sm font-semibold text-[#37546d]">{assignment.client_name ?? "Client"}</td>
                  <td className="px-4 py-3">
                    <span className={`header-support-font inline-flex border px-2 py-1 text-[0.65rem] font-bold uppercase tracking-wide ${editorStatusToneMap[assignment.status] ?? "bg-[#edf3f8] text-[#4f6b81]"}`}>
                      {assignment.status.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="header-support-font px-4 py-3 text-sm font-semibold text-[#5a7389]">{formatDateTime(assignment.updated_at)}</td>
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

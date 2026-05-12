import { Activity, BarChart3, CalendarClock, CheckCircle2, Gauge, TimerReset } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { useClientDashboardData } from "./useClientDashboardData";

const ClientProgressPage = () => {
  const { error, stats, requests } = useClientDashboardData();

  const categorizeStatus = (status: string) => {
    const normalizedStatus = status.toLowerCase();

    if (normalizedStatus.includes("review")) {
      return "Awaiting Review";
    }

    if (normalizedStatus.includes("submit") || normalizedStatus.includes("deliver") || normalizedStatus.includes("complete")) {
      return "Delivered";
    }

    if (normalizedStatus.includes("edit") || normalizedStatus.includes("progress")) {
      return "In Production";
    }

    return "Queued";
  };

  const progressRows = requests.slice(0, 6).map((request, index) => {
    const statusCategory = categorizeStatus(request.status);
    const basePercent =
      statusCategory === "Delivered" ? 100 : statusCategory === "Awaiting Review" ? 84 : statusCategory === "In Production" ? 62 : 35;
    const percent = Math.max(18, Math.min(100, basePercent - index * 4));
    const updatedAt = new Date(request.updated_at);
    const hoursSinceUpdate = Math.max(1, Math.round((Date.now() - updatedAt.getTime()) / (1000 * 60 * 60)));

    return {
      ...request,
      percent,
      statusCategory,
      phase: percent >= 90 ? "Final QA" : percent >= 60 ? "Edit in progress" : "Intake & prep",
      hoursSinceUpdate,
    };
  });

  const averageCompletion = Math.round(progressRows.reduce((sum, row) => sum + row.percent, 0) / Math.max(progressRows.length, 1));
  const onTrackItems = progressRows.filter((row) => row.percent >= 60).length;
  const deliveredItems = progressRows.filter((row) => row.statusCategory === "Delivered").length;
  const averageUpdateInterval = Math.round(
    progressRows.reduce((sum, row) => sum + row.hoursSinceUpdate, 0) / Math.max(progressRows.length, 1),
  );

  const statusBreakdown = ["Queued", "In Production", "Awaiting Review", "Delivered"].map((statusCategory) => {
    const count = progressRows.filter((row) => row.statusCategory === statusCategory).length;
    const percent = Math.round((count / Math.max(progressRows.length, 1)) * 100);

    return {
      statusCategory,
      count,
      percent,
    };
  });

  return (
    <DashboardShell
      role="client"
      title="View Reports"
      subtitle="Full project reports with stats, delivery signals, and analytics"
      stats={stats}
    >
      {error && (
        <div className="header-support-font border border-[#d6b4b4] bg-[#e7d6d6] px-4 py-3 text-sm font-semibold text-[#8d3131]">
          {error}
        </div>
      )}

      <article className="border border-[#b8bcc1] bg-[linear-gradient(135deg,#dce5ec_0%,#eef2f6_100%)] p-5 shadow-[0_8px_14px_rgba(0,0,0,0.07)]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="header-support-font text-[0.67rem] font-bold uppercase tracking-[0.13em] text-[#44657f]">Reports Overview</p>
            <h3 className="header-display-font mt-2 text-[1.3rem] font-bold text-[#1f2f3d]">Client Performance Snapshot</h3>
            <p className="header-support-font mt-2 max-w-2xl text-sm font-semibold text-[#3f5569]">
              This page gives you a full view for every project opened from the sidebar, with timeline details at the top and live dashboard analytics below.
            </p>
          </div>
          <div className="header-support-font border border-[#9fa4aa] bg-[#e8ebee] px-3 py-2 text-xs font-bold uppercase tracking-[0.09em] text-[#2f6f91]">
            Last sync {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="border border-[#c4cad1] bg-[#eef2f6] p-3">
            <p className="header-support-font text-[0.64rem] font-bold uppercase tracking-[0.1em] text-[#60798c]">Reporting Window</p>
            <p className="header-support-font mt-1 text-sm font-semibold text-[#223748]">Current month</p>
          </div>
          <div className="border border-[#c4cad1] bg-[#eef2f6] p-3">
            <p className="header-support-font text-[0.64rem] font-bold uppercase tracking-[0.1em] text-[#60798c]">Tracked Requests</p>
            <p className="header-display-font mt-1 text-[1.15rem] font-extrabold text-[#1f2f3d]">{progressRows.length}</p>
          </div>
          <div className="border border-[#c4cad1] bg-[#eef2f6] p-3">
            <p className="header-support-font text-[0.64rem] font-bold uppercase tracking-[0.1em] text-[#60798c]">Delivered This Cycle</p>
            <p className="header-display-font mt-1 text-[1.15rem] font-extrabold text-[#1f2f3d]">{deliveredItems}</p>
          </div>
        </div>
      </article>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="border border-[#b8bcc1] bg-[#e8ebee] p-4 shadow-[0_8px_14px_rgba(0,0,0,0.07)]">
          <div className="mb-2 flex items-center gap-2 text-[#2f6f91]">
            <Gauge className="h-4 w-4" />
            <p className="header-support-font text-[0.66rem] font-bold uppercase tracking-[0.1em]">Average Completion</p>
          </div>
          <p className="header-display-font text-[1.35rem] font-extrabold text-[#1f2f3d]">{averageCompletion}%</p>
        </article>
        <article className="border border-[#b8bcc1] bg-[#e8ebee] p-4 shadow-[0_8px_14px_rgba(0,0,0,0.07)]">
          <div className="mb-2 flex items-center gap-2 text-[#2f6f91]">
            <CheckCircle2 className="h-4 w-4" />
            <p className="header-support-font text-[0.66rem] font-bold uppercase tracking-[0.1em]">On-track Items</p>
          </div>
          <p className="header-display-font text-[1.35rem] font-extrabold text-[#1f2f3d]">{onTrackItems}</p>
        </article>
        <article className="border border-[#b8bcc1] bg-[#e8ebee] p-4 shadow-[0_8px_14px_rgba(0,0,0,0.07)]">
          <div className="mb-2 flex items-center gap-2 text-[#2f6f91]">
            <CalendarClock className="h-4 w-4" />
            <p className="header-support-font text-[0.66rem] font-bold uppercase tracking-[0.1em]">Avg Update Interval</p>
          </div>
          <p className="header-display-font text-[1.35rem] font-extrabold text-[#1f2f3d]">{averageUpdateInterval}h</p>
        </article>
        <article className="border border-[#b8bcc1] bg-[#e8ebee] p-4 shadow-[0_8px_14px_rgba(0,0,0,0.07)]">
          <div className="mb-2 flex items-center gap-2 text-[#2f6f91]">
            <Activity className="h-4 w-4" />
            <p className="header-support-font text-[0.66rem] font-bold uppercase tracking-[0.1em]">Delivery Confidence</p>
          </div>
          <p className="header-display-font text-[1.35rem] font-extrabold text-[#1f2f3d]">
            {averageCompletion >= 80 ? "High" : averageCompletion >= 60 ? "Medium" : "Watch"}
          </p>
        </article>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <article className="border border-[#b8bcc1] bg-[#e8ebee] shadow-[0_8px_14px_rgba(0,0,0,0.07)]">
          <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c5cad0] bg-[#dfe3e7] px-5 py-4">
            <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f2f3d]">Project Progress Board</h3>
            <p className="header-support-font text-xs font-semibold uppercase tracking-[0.08em] text-[#4f5864]">Detailed timeline + status</p>
          </header>

          <div className="grid gap-3 p-4">
            {progressRows.map((row) => (
              <div key={row.id} className="border border-[#c4cad1] bg-[#eef2f6] px-4 py-3">
                <div className="mb-2 flex items-center justify-between">
                  <p className="header-support-font text-sm font-semibold text-[#223748]">{row.title}</p>
                  <span className="header-support-font bg-[#eaf6ff] px-2 py-1 text-[0.64rem] font-bold uppercase tracking-[0.08em] text-[#2f6f91]">
                    {row.statusCategory}
                  </span>
                </div>

                <div className="mb-1 flex items-center justify-between">
                  <p className="header-support-font text-xs font-semibold text-[#4f5864]">{row.phase}</p>
                  <p className="header-support-font text-xs font-bold text-[#3d6788]">{row.percent}%</p>
                </div>
                <div className="h-2.5 overflow-hidden bg-[#cfd5db]">
                  <div className="h-full bg-[#1dc79b]" style={{ width: `${row.percent}%` }} />
                </div>
                <p className="header-support-font mt-2 text-xs font-semibold text-[#60798c]">Updated {row.hoursSinceUpdate}h ago</p>
              </div>
            ))}
          </div>
        </article>

        <article className="border border-[#b8bcc1] bg-[#e8ebee] p-5 shadow-[0_8px_14px_rgba(0,0,0,0.07)]">
          <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f2f3d]">Analytics</h3>

          <div className="mt-4 grid gap-3">
            <div className="border border-[#c4cad1] bg-[#eef2f6] p-4">
              <div className="mb-3 flex items-center gap-2 text-[#2f6f91]">
                <BarChart3 className="h-4 w-4" />
                <p className="header-support-font text-xs font-bold uppercase tracking-[0.09em]">Status distribution</p>
              </div>

              <div className="grid gap-2">
                {statusBreakdown.map((segment) => (
                  <div key={segment.statusCategory}>
                    <div className="mb-1 flex items-center justify-between">
                      <p className="header-support-font text-[0.67rem] font-semibold uppercase tracking-[0.08em] text-[#4f5864]">
                        {segment.statusCategory}
                      </p>
                      <p className="header-support-font text-[0.67rem] font-bold text-[#2f6f91]">
                        {segment.count} ({segment.percent}%)
                      </p>
                    </div>
                    <div className="h-2 overflow-hidden bg-[#cfd5db]">
                      <div className="h-full bg-[#2f6f91]" style={{ width: `${segment.percent}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-[#c4cad1] bg-[#eef2f6] p-4">
              <div className="mb-2 flex items-center gap-2 text-[#2f6f91]">
                <TimerReset className="h-4 w-4" />
                <p className="header-support-font text-xs font-bold uppercase tracking-[0.09em]">Delivery recommendation</p>
              </div>
              <p className="header-support-font text-sm font-semibold text-[#2b4358]">
                {deliveredItems >= Math.ceil(progressRows.length / 2)
                  ? "Delivery pace is strong. Keep approvals tight to maintain this cadence."
                  : "Prioritize items waiting for review to improve delivery speed this week."}
              </p>
            </div>
          </div>
        </article>
      </section>
    </DashboardShell>
  );
};

export default ClientProgressPage;

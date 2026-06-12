import { Activity, BarChart3, CalendarClock, CheckCircle2, Gauge, TimerReset } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { useClientDashboardData } from "./useClientDashboardData";

const ClientProgressPage = () => {
  const { error, stats, requests } = useClientDashboardData();
  const surfaceClassName = "rounded-2xl border border-white/8 bg-[#12161d] shadow-[0_10px_22px_rgba(0,0,0,0.2)]";
  const surfaceSoftClassName = "rounded-xl border border-white/10 bg-[#10151c]";

  const categorizeStatus = (status: string) => {
    switch (status) {
      case "delivered":
        return "Delivered";
      case "in_review":
        return "Awaiting Review";
      case "revision_requested":
      case "in_edit":
        return "In Production";
      case "assigned":
      case "submitted":
        return "Queued";
      default: {
        const normalizedStatus = status.toLowerCase();
        if (normalizedStatus.includes("review")) return "Awaiting Review";
        if (normalizedStatus.includes("deliver")) return "Delivered";
        if (normalizedStatus.includes("edit")) return "In Production";
        return "Queued";
      }
    }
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
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-200">
          {error}
        </div>
      )}

      <article className={`${surfaceClassName} p-5`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[12px] tracking-[0.08em] text-[#98a3b0] uppercase">Reports Overview</p>
            <h3 className="mt-2 text-[20px] sm:text-[22px] font-semibold tracking-tight text-white">Client Performance Snapshot</h3>
            <p className="mt-2 max-w-2xl text-sm text-[#7f8a97]">
              This page gives you a full view for every project opened from the sidebar, with timeline details at the top and live dashboard analytics below.
            </p>
          </div>
          <div className="rounded-full border border-white/10 bg-white/3 px-3 py-1 text-[12px] text-white/55">
            Last sync {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className={`${surfaceSoftClassName} p-3`}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/45">Reporting Window</p>
            <p className="mt-1 text-sm font-medium text-white">Current month</p>
          </div>
          <div className={`${surfaceSoftClassName} p-3`}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/45">Tracked Requests</p>
            <p className="mt-1 text-[18px] font-semibold text-white">{progressRows.length}</p>
          </div>
          <div className={`${surfaceSoftClassName} p-3`}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/45">Delivered This Cycle</p>
            <p className="mt-1 text-[18px] font-semibold text-white">{deliveredItems}</p>
          </div>
        </div>
      </article>

      <section className="hidden gap-4 md:grid md:grid-cols-2 xl:grid-cols-4">
        <article className={`${surfaceClassName} p-4`}>
          <div className="mb-2 flex items-center gap-2 text-[#b7ff4a]">
            <Gauge className="h-4 w-4" />
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/75">Average Completion</p>
          </div>
          <p className="text-[20px] font-semibold text-white">{averageCompletion}%</p>
        </article>
        <article className={`${surfaceClassName} p-4`}>
          <div className="mb-2 flex items-center gap-2 text-[#b7ff4a]">
            <CheckCircle2 className="h-4 w-4" />
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/75">On-track Items</p>
          </div>
          <p className="text-[20px] font-semibold text-white">{onTrackItems}</p>
        </article>
        <article className={`${surfaceClassName} p-4`}>
          <div className="mb-2 flex items-center gap-2 text-[#b7ff4a]">
            <CalendarClock className="h-4 w-4" />
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/75">Avg Update Interval</p>
          </div>
          <p className="text-[20px] font-semibold text-white">{averageUpdateInterval}h</p>
        </article>
        <article className={`${surfaceClassName} p-4`}>
          <div className="mb-2 flex items-center gap-2 text-[#b7ff4a]">
            <Activity className="h-4 w-4" />
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/75">Delivery Confidence</p>
          </div>
          <p className="text-[20px] font-semibold text-white">
            {averageCompletion >= 80 ? "High" : averageCompletion >= 60 ? "Medium" : "Watch"}
          </p>
        </article>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <article className={surfaceClassName}>
          <header className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 px-5 py-4">
            <h3 className="text-[16px] font-semibold text-white">Project Progress Board</h3>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/45">Detailed timeline + status</p>
          </header>

          <div className="grid gap-3 p-4">
            {progressRows.map((row) => (
              <div key={row.id} className={`${surfaceSoftClassName} px-4 py-3`}>
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-sm font-medium text-white">{row.title}</p>
                  <span className="rounded-full border border-white/10 bg-black/20 px-2 py-0.5 text-[11px] font-semibold text-white/75">
                    {row.statusCategory}
                  </span>
                </div>

                <div className="mb-1 flex items-center justify-between">
                  <p className="text-xs text-white/55">{row.phase}</p>
                  <p className="text-xs font-semibold text-white/75">{row.percent}%</p>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-black/20">
                  <div className="h-full rounded-full bg-[#b7ff4a]" style={{ width: `${row.percent}%` }} />
                </div>
                <p className="mt-2 text-xs text-white/45">Updated {row.hoursSinceUpdate}h ago</p>
              </div>
            ))}
          </div>
        </article>

        <article className={`${surfaceClassName} p-5`}>
          <h3 className="text-[16px] font-semibold text-white">Analytics</h3>

          <div className="mt-4 grid gap-3">
            <div className={`${surfaceSoftClassName} p-4`}>
              <div className="mb-3 flex items-center gap-2 text-[#b7ff4a]">
                <BarChart3 className="h-4 w-4" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/85">Status distribution</p>
              </div>

              <div className="grid gap-2">
                {statusBreakdown.map((segment) => (
                  <div key={segment.statusCategory}>
                    <div className="mb-1 flex items-center justify-between">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">
                        {segment.statusCategory}
                      </p>
                      <p className="text-[11px] font-semibold text-white/75">
                        {segment.count} ({segment.percent}%)
                      </p>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-black/20">
                      <div className="h-full rounded-full bg-[#b7ff4a]" style={{ width: `${segment.percent}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className={`${surfaceSoftClassName} p-4`}>
              <div className="mb-2 flex items-center gap-2 text-[#b7ff4a]">
                <TimerReset className="h-4 w-4" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/85">Delivery recommendation</p>
              </div>
              <p className="text-sm text-[#7f8a97]">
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

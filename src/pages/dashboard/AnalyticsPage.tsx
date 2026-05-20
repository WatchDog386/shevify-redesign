import DashboardShell from "@/components/dashboard/DashboardShell";
import { useEffect, useState } from "react";
import { Activity, ClipboardList, AlertTriangle, Users } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { loadClientDashboardData, loadReviewerDashboardData, loadEditorDashboardData } from "@/lib/dashboardSupabase";

const AnalyticsPage = () => {
  const { session, profile } = useAuth();
  const [metrics, setMetrics] = useState<Record<string, any> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!session?.access_token) return;
      setIsLoading(true);
      try {
        let data: any;
        if (profile?.role === "client") {
          data = await loadClientDashboardData(session.access_token);
        } else if (profile?.role === "reviewer") {
          data = await loadReviewerDashboardData(session.access_token);
        } else {
          data = await loadEditorDashboardData(session.access_token);
        }

        setMetrics(data.metrics ?? null);
        setError(null);
      } catch (err) {
        setError((err as Error)?.message ?? String(err));
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, [session, profile]);

  return (
    <DashboardShell role="reviewer" title="Analytics" subtitle="Workspace analytics and signals">
      <div className="w-full p-2 md:p-3 text-white bg-transparent min-h-[calc(100vh-4rem)] overflow-visible">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-white">Analytics</h2>
            <p className="text-[11px] text-[#7f8a97] mt-0.5">Overview of key workspace metrics</p>
          </div>
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <button className="rounded-xl bg-[#b7ff4a] px-4 py-2 text-[13px] font-medium text-black shadow-[0_8px_18px_rgba(183,255,74,0.14)] hover:bg-[#c4ff67]">Refresh</button>
          </div>
        </div>

        {/* Top stat cards to match reviewer UI */}
        <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Active Projects", value: `${metrics?.active_projects ?? 0}`, icon: Activity, tone: "bg-cyan-600 text-white" },
            { label: "Waiting Review", value: `${metrics?.waiting_review ?? 0}`, icon: ClipboardList, tone: "bg-emerald-600 text-white" },
            { label: "Completed MTD", value: `${metrics?.completed_this_month ?? 0}`, icon: AlertTriangle, tone: "bg-amber-500 text-slate-900" },
            { label: "Active Editors", value: `${metrics?.active_editors ?? 0}`, icon: Users, tone: "bg-rose-600 text-white" },
          ].map((card) => {
            const Icon = card.icon as any;
            return (
              <article key={card.label} className={`relative overflow-hidden rounded-lg shadow-sm transition-shadow hover:shadow-md ${card.tone}`}>
                <div className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs opacity-80">{card.label}</div>
                      <div className="text-2xl font-semibold mt-1">{card.value}</div>
                    </div>
                    <div className="opacity-80">
                      <Icon className="h-6 w-6" />
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-6">
          <div className="rounded-2xl border border-white/8 bg-[#12161d] text-white p-6 shadow-[0_10px_22px_rgba(0,0,0,0.2)]">
            {isLoading && <div className="text-[#7f8a97]">Loading metrics...</div>}
            {error && <div className="text-rose-400">{error}</div>}
            {!isLoading && !metrics && !error && <div className="text-sm text-[#7f8a97]">No analytics data yet. Metrics will appear once there is activity.</div>}

            {metrics && (
              <div className="grid gap-4 sm:grid-cols-2">
                {Object.entries(metrics).map(([key, value]) => (
                  <div key={key} className="rounded-xl border border-white/8 bg-[#0f141b] p-4">
                    <div className="text-sm text-[#98a3b0]">{key.replace(/_/g, " ")}</div>
                    <div className="text-2xl font-semibold text-white">{String(value)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
};

export default AnalyticsPage;

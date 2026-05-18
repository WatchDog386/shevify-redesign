import DashboardShell from "@/components/dashboard/DashboardShell";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getClientRequests, getReviewerQueue, getEditorAssignments } from "@/lib/dashboardSupabase";
import { Activity, ClipboardList, AlertTriangle, Users } from "lucide-react";

const RequestsPage = () => {
  const { session, profile } = useAuth();
  const [rows, setRows] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!session?.access_token) return;
      setIsLoading(true);
      try {
        if (profile?.role === "client") {
          const data = await getClientRequests(session.access_token);
          setRows(data);
        } else if (profile?.role === "reviewer") {
          const q = await getReviewerQueue(session.access_token);
          setRows(q);
        } else {
          const a = await getEditorAssignments(session.access_token);
          setRows(a);
        }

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
    <DashboardShell role="reviewer" title="Requests" subtitle="All project requests">
      <div className="w-full p-2 md:p-3 text-white bg-transparent h-[calc(100vh-4rem)] overflow-hidden">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-white">Requests</h2>
            <p className="text-[11px] text-[#7f8a97] mt-0.5">Manage incoming project requests and assignments</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="rounded-xl bg-[#b7ff4a] px-4 py-2 text-[13px] font-medium text-black shadow-[0_8px_18px_rgba(183,255,74,0.14)] hover:bg-[#c4ff67]">New request</button>
          </div>
        </div>

        <div className="mt-6">
          <div className="rounded-2xl border border-white/8 bg-[#12161d] text-white overflow-hidden shadow-[0_10px_22px_rgba(0,0,0,0.2)]">
            {isLoading && <div className="px-6 py-4 text-white/55">Loading requests...</div>}
            {error && <div className="px-6 py-4 text-rose-400">{error}</div>}
            {!isLoading && rows.length === 0 && !error && (
              <div className="p-6 text-sm text-white/55">No requests yet. New project requests will appear here.</div>
            )}
            {/* Top stat cards to match reviewer UI */}
            <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Requests", value: `${rows.length}`, icon: Activity, tone: "bg-cyan-600 text-white" },
                { label: "High Priority", value: `${rows.filter(r => r.priority === 'high').length}`, icon: ClipboardList, tone: "bg-emerald-600 text-white" },
                { label: "In Review", value: `${rows.filter(r => r.status === 'in_review').length}`, icon: AlertTriangle, tone: "bg-amber-500 text-slate-900" },
                { label: "Editors", value: `${new Set(rows.map(r => r.editor_id)).size}`, icon: Users, tone: "bg-rose-600 text-white" },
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

            <div>
              {isLoading && <div className="px-6 py-4 text-white/55">Loading requests...</div>}
              {error && <div className="px-6 py-4 text-rose-300">{error}</div>}
              {!isLoading && rows.length === 0 && !error && (
                <div className="p-6 text-sm text-white/55">No requests yet. New project requests will appear here.</div>
              )}

              {rows.map((r) => (
                <div key={r.id} className="grid grid-cols-6 gap-4 px-6 py-4 items-center border-b border-white/8 hover:bg-white/5">
                  <div className="col-span-2">
                    <div className="font-medium text-white">{r.title}</div>
                    <div className="text-xs text-white/55">{r.description ?? r.request_title ?? ""}</div>
                  </div>
                  <div className="text-sm text-white/55">{r.priority ?? "—"}</div>
                  <div className="text-sm text-white/55">{r.status}</div>
                  <div className="text-sm text-white/55">{r.editor_name ?? r.client_name ?? "—"}</div>
                  <div className="text-right text-sm text-white/55">{new Date(r.updated_at ?? r.created_at).toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
};

export default RequestsPage;

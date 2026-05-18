import DashboardShell from "@/components/dashboard/DashboardShell";
import { useEffect, useState } from "react";
import { Activity, ClipboardList, AlertTriangle, Users } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getPayments, updatePaymentStatus } from "@/lib/dashboardSupabase";

const BillingPage = () => {
  const { session } = useAuth();
  const [payments, setPayments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!session?.access_token) return;
      setIsLoading(true);
      try {
        const rows = await getPayments(session.access_token);
        setPayments(rows);
        setError(null);
      } catch (err) {
        setError((err as Error)?.message ?? String(err));
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, [session]);

  return (
    <DashboardShell role="reviewer" title="Billing" subtitle="Billing and invoices">
      <div className="w-full p-2 md:p-3 text-white bg-transparent h-[calc(100vh-4rem)] overflow-hidden">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-white">Billing</h2>
            <p className="text-[11px] text-[#7f8a97] mt-0.5">Invoices, plans and payment methods</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="rounded-xl bg-[#b7ff4a] px-4 py-2 text-[13px] font-medium text-black shadow-[0_8px_18px_rgba(183,255,74,0.14)] hover:bg-[#c4ff67]">New invoice</button>
          </div>
        </div>

        {/* Top stat cards to match reviewer UI */}
        <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Payments", value: `${payments.length}`, icon: Activity, tone: "bg-cyan-600 text-white" },
            { label: "Paid", value: `${payments.filter(p => p.status === 'paid').length}`, icon: ClipboardList, tone: "bg-emerald-600 text-white" },
            { label: "Pending", value: `${payments.filter(p => p.status === 'pending').length}`, icon: AlertTriangle, tone: "bg-amber-500 text-slate-900" },
            { label: "Clients", value: `${new Set(payments.map(p => p.client_id)).size}`, icon: Users, tone: "bg-rose-600 text-white" },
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
          <div className="rounded-2xl border border-white/8 bg-[#12161d] text-white overflow-hidden shadow-[0_10px_22px_rgba(0,0,0,0.2)]">
            {isLoading && <div className="px-6 py-4 text-[#7f8a97]">Loading payments...</div>}
            {error && <div className="px-6 py-4 text-rose-400">{error}</div>}
            {!isLoading && payments.length === 0 && !error && (
              <div className="p-6 text-sm text-[#7f8a97]">No billing activity yet. When invoices are available they'll appear here.</div>
            )}

            <div>
              {payments.map((p) => (
                <div key={p.id} className="grid grid-cols-6 gap-4 px-6 py-4 items-center border-b border-white/8 hover:bg-white/5">
                  <div className="col-span-2">
                    <div className="font-medium text-white">{p.request_title}</div>
                    <div className="text-xs text-[#7f8a97]">{p.client_name} • {new Date(p.created_at).toLocaleString()}</div>
                  </div>
                  <div className="text-sm text-white/55">{(p.amount_cents/100).toFixed(2)} {p.currency}</div>
                  <div className="text-sm text-white/55">{p.provider ?? "—"}</div>
                  <div><span className="text-xs text-white/55">{p.status}</span></div>
                  <div className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      {p.status !== "paid" && (
                        <button
                          onClick={async () => {
                            if (!session?.access_token) return;
                            try {
                              const { payment } = await updatePaymentStatus(session.access_token, p.id, { status: "paid" });
                              setPayments((prev) => prev.map((r) => (r.id === payment.id ? payment : r)));
                            } catch (err) {
                              console.error(err);
                            }
                          }}
                          className="text-sm text-emerald-600 hover:text-emerald-800"
                        >
                          Mark paid
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
};

export default BillingPage;

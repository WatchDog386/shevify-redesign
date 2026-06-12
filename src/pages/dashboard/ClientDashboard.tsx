import { ArrowRightCircle, UploadCloud } from "lucide-react";
import { Link } from "react-router-dom";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { useClientDashboardData } from "./client/useClientDashboardData";

const ClientDashboard = () => {
  const { error, firstName, requests, stats } = useClientDashboardData();
  const surfaceClassName = "rounded-2xl border border-white/8 bg-[#12161d] shadow-[0_10px_22px_rgba(0,0,0,0.2)]";
  const surfaceSoftClassName = "rounded-xl border border-white/10 bg-[#10151c]";
  const tableHeaderClassName = "bg-[#0f141b]";

  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? "Good morning" : currentHour < 18 ? "Good afternoon" : "Good evening";

  const quickLinks = [
    { path: "/dashboard/client/subscription", label: "Subscription" },
    { path: "/dashboard/client/messages", label: "Open Messages" },
    { path: "/dashboard/client/feedback", label: "Review Feedback" },
    { path: "/dashboard/client/upload", label: "Post New Footage" },
    { path: "/dashboard/client/reports", label: "View Reports" },
    { path: "/dashboard/account", label: "My Profile" },
  ];

  return (
    <DashboardShell
      role="client"
      title="Dashboard"
      subtitle="Welcome to your client workspace"
      stats={stats}
    >
      {error && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-200">
          {error}
        </div>
      )}

      <section className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <article className={`${surfaceClassName} p-5`}>
          <p className="text-[12px] tracking-[0.08em] text-[#98a3b0] uppercase">Workspace greeting</p>
          <h2 className="mt-2 text-[22px] font-semibold tracking-tight text-white">
            {greeting}, {firstName}
          </h2>
          <p className="mt-2 text-sm text-[#7f8a97]">
            Ready to move your projects forward? You can upload footage, reply to feedback, and track progress from the sidebar.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {quickLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center justify-between ${surfaceSoftClassName} px-4 py-3 text-sm font-medium text-white/85 hover:bg-[#111821]`}
              >
                {link.label}
                <ArrowRightCircle className="h-4 w-4 text-[#b7ff4a]" />
              </Link>
            ))}
          </div>
        </article>

        <article className={`${surfaceClassName} p-5`}>
          <h3 className="text-[16px] font-semibold text-white">Quick Start</h3>
          <div className={`mt-4 ${surfaceSoftClassName} p-4`}>
            <div className="mb-2 flex items-center gap-2 text-[#b7ff4a]">
              <UploadCloud className="h-4 w-4" />
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-white/85">Post Footage</p>
            </div>
            <p className="text-sm text-[#7f8a97]">
              Upload raw assets first, then use Feedback and Messages to keep approvals moving fast.
            </p>
          </div>
        </article>
      </section>

      <article className={`mt-6 ${surfaceClassName}`}>
        <header className="flex items-center justify-between border-b border-white/8 px-5 py-4">
          <h3 className="text-[16px] font-semibold text-white">Latest Requests</h3>
          <Link
            to="/dashboard/client/reports"
            className="rounded-xl bg-[#b7ff4a] px-4 py-2 text-[13px] font-medium text-black shadow-[0_8px_18px_rgba(183,255,74,0.2)] hover:bg-[#c4ff67]"
          >
            View Reports
          </Link>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse">
            <thead className={tableHeaderClassName}>
              <tr>
                <th className="px-5 py-3 text-left text-[11px] uppercase tracking-[0.14em] text-white/55">Request</th>
                <th className="px-5 py-3 text-left text-[11px] uppercase tracking-[0.14em] text-white/55">Editor</th>
                <th className="px-5 py-3 text-left text-[11px] uppercase tracking-[0.14em] text-white/55">Status</th>
                <th className="px-5 py-3 text-left text-[11px] uppercase tracking-[0.14em] text-white/55">Updated</th>
              </tr>
            </thead>
            <tbody>
              {requests.length === 0 && (
                <tr className="border-t border-white/8 bg-[#12161d]">
                  <td colSpan={4} className="px-5 py-5 text-sm text-white/55">
                    No requests yet. Use Post Footage to create your first project request.
                  </td>
                </tr>
              )}
              {requests.map((request, index) => (
                <tr key={request.id} className={`border-t border-white/8 ${index % 2 === 0 ? "bg-[#12161d]" : "bg-[#10151c]"}`}>
                  <td className="px-5 py-3 text-sm font-medium text-white">{request.title}</td>
                  <td className="px-5 py-3 text-sm text-white/55">{request.editor_name ?? "Not assigned"}</td>
                  <td className="px-5 py-3 text-sm font-medium text-[#b7ff4a]">{request.status}</td>
                  <td className="px-5 py-3 text-sm text-white/55">{new Date(request.updated_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </DashboardShell>
  );
};

export default ClientDashboard;

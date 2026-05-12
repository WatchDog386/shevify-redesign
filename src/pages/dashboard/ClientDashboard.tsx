import { ArrowRightCircle, UploadCloud } from "lucide-react";
import { Link } from "react-router-dom";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { useClientDashboardData } from "./client/useClientDashboardData";

const ClientDashboard = () => {
  const { error, firstName, requests, stats } = useClientDashboardData();

  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? "Good morning" : currentHour < 18 ? "Good afternoon" : "Good evening";

  const quickLinks = [
    { path: "/dashboard/client/messages", label: "Open Messages" },
    { path: "/dashboard/client/feedback", label: "Review Feedback" },
    { path: "/dashboard/client/upload", label: "Post New Footage" },
    { path: "/dashboard/client/reports", label: "View Reports" },
    { path: "/dashboard/client/profile", label: "My Profile" },
  ];

  return (
    <DashboardShell
      role="client"
      title="Dashboard"
      subtitle="Welcome to your client workspace"
      stats={stats}
    >
      {error && (
        <div className="header-support-font border border-[#d6b4b4] bg-[#e7d6d6] px-4 py-3 text-sm font-semibold text-[#8d3131]">
          {error}
        </div>
      )}

      <section className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <article className="border border-[#b8bcc1] bg-[#e8ebee] p-5 shadow-[0_8px_14px_rgba(0,0,0,0.07)]">
          <p className="header-support-font text-[0.67rem] font-bold uppercase tracking-[0.11em] text-[#44657f]">Workspace greeting</p>
          <h2 className="header-display-font mt-2 text-[1.45rem] font-bold text-[#1f2f3d]">
            {greeting}, {firstName}
          </h2>
          <p className="header-support-font mt-2 text-sm font-semibold text-[#4f5864]">
            Ready to move your projects forward? You can upload footage, reply to feedback, and track progress from the sidebar.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {quickLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="header-support-font flex items-center justify-between border border-[#c4cad1] bg-[#eef2f6] px-4 py-3 text-sm font-semibold text-[#223748] hover:bg-[#e3eaf0]"
              >
                {link.label}
                <ArrowRightCircle className="h-4 w-4 text-[#2f6f91]" />
              </Link>
            ))}
          </div>
        </article>

        <article className="border border-[#b8bcc1] bg-[#e8ebee] p-5 shadow-[0_8px_14px_rgba(0,0,0,0.07)]">
          <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f2f3d]">Quick Start</h3>
          <div className="mt-4 border border-[#c4cad1] bg-[#eef2f6] p-4">
            <div className="mb-2 flex items-center gap-2 text-[#2f6f91]">
              <UploadCloud className="h-4 w-4" />
              <p className="header-support-font text-xs font-bold uppercase tracking-[0.09em]">Post Footage</p>
            </div>
            <p className="header-support-font text-sm font-semibold text-[#2b4358]">
              Upload raw assets first, then use Feedback and Messages to keep approvals moving fast.
            </p>
          </div>
        </article>
      </section>

      <article className="border border-[#b8bcc1] bg-[#e8ebee] shadow-[0_8px_14px_rgba(0,0,0,0.07)]">
        <header className="flex items-center justify-between border-b border-[#c5cad0] bg-[#dfe3e7] px-5 py-4">
          <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f2f3d]">Latest Requests</h3>
          <Link
            to="/dashboard/client/reports"
            className="header-support-font border border-[#16a375] bg-[linear-gradient(135deg,#22C55E_0%,#10B981_100%)] px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-white"
          >
            View Reports
          </Link>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse">
            <thead className="bg-[#dde2e7]">
              <tr>
                <th className="header-support-font px-5 py-3 text-left text-[0.69rem] uppercase tracking-[0.14em] text-[#4f5864]">Request</th>
                <th className="header-support-font px-5 py-3 text-left text-[0.69rem] uppercase tracking-[0.14em] text-[#4f5864]">Editor</th>
                <th className="header-support-font px-5 py-3 text-left text-[0.69rem] uppercase tracking-[0.14em] text-[#4f5864]">Status</th>
                <th className="header-support-font px-5 py-3 text-left text-[0.69rem] uppercase tracking-[0.14em] text-[#4f5864]">Updated</th>
              </tr>
            </thead>
            <tbody>
              {requests.length === 0 && (
                <tr className="border-t border-[#cfd5db] bg-[#e8ebee]">
                  <td colSpan={4} className="header-support-font px-5 py-5 text-sm font-semibold text-[#4f5864]">
                    No requests yet. Use Post Footage to create your first project request.
                  </td>
                </tr>
              )}
              {requests.map((request, index) => (
                <tr key={request.id} className={`border-t border-[#cfd5db] ${index % 2 === 0 ? "bg-[#e8ebee]" : "bg-[#edf0f3]"}`}>
                  <td className="header-support-font px-5 py-3 text-sm font-semibold text-[#243847]">{request.title}</td>
                  <td className="header-support-font px-5 py-3 text-sm text-[#466075]">{request.editor_name ?? "Not assigned"}</td>
                  <td className="header-support-font px-5 py-3 text-sm font-semibold text-[#2f6f91]">{request.status}</td>
                  <td className="header-support-font px-5 py-3 text-sm text-[#4f5864]">{new Date(request.updated_at).toLocaleString()}</td>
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

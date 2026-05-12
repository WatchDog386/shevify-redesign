import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRightCircle,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useLocation } from "react-router-dom";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import { fetchAuthorizedJson } from "@/lib/api";
import {
  assignRequestToEditor,
  getPayments,
  getReviewerQueue,
  updatePaymentStatus,
  type PaymentRecord,
  type ReviewerQueueRecord,
} from "@/lib/dashboardApi";

interface ReviewerDashboardData {
  metrics?: {
    incoming_requests?: number;
    assigned_today?: number;
    qa_pending?: number;
    active_editors?: number;
  };
  pending?: Array<{
    id: string;
    title: string;
    status: string;
    requested_by?: string | null;
    priority?: string | null;
  }>;
  editors?: Array<{
    id: string;
    full_name: string;
    active_tasks: number;
  }>;
}

const statusToneMap: Record<string, string> = {
  submitted: "bg-cyan-100 text-cyan-700",
  assigned: "bg-slate-200 text-slate-700",
  in_edit: "bg-violet-100 text-violet-700",
  in_review: "bg-blue-100 text-blue-700",
  revision_requested: "bg-amber-100 text-amber-700",
  delivered: "bg-emerald-100 text-emerald-700",
  completed: "bg-emerald-100 text-emerald-700",
  blocked: "bg-rose-100 text-rose-700",
};

type ReviewerSection = "queue" | "assign" | "editors" | "audit";

const getReviewerSection = (pathname: string): ReviewerSection => {
  if (pathname.endsWith("/assign")) return "assign";
  if (pathname.endsWith("/editors")) return "editors";
  if (pathname.endsWith("/audit")) return "audit";
  return "queue";
};

const reviewerSectionMeta: Record<ReviewerSection, { title: string; subtitle: string }> = {
  queue: {
    title: "Reviewer Dashboard",
    subtitle: "Manage incoming requests and triage active production flow",
  },
  assign: {
    title: "Assign Requests",
    subtitle: "Match incoming requests with available editors and workload capacity",
  },
  editors: {
    title: "Reviewer Editor Ops",
    subtitle: "Monitor editor workload, velocity, and team capacity",
  },
  audit: {
    title: "Reviewer Audit Trail",
    subtitle: "Track quality metrics, risk indicators, and compliance health",
  },
};

// Simplified top cards - kept colorful but cleaner
const ReviewerDashboard = () => {
  const { session } = useAuth();
  const location = useLocation();
  const [data, setData] = useState<ReviewerDashboardData>({});
  const [queue, setQueue] = useState<ReviewerQueueRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [selectedEditorByRequest, setSelectedEditorByRequest] = useState<Record<string, string>>({});
  const [selectedPaymentStatusById, setSelectedPaymentStatusById] = useState<Record<string, PaymentRecord["status"]>>({});
  const [isActingKey, setIsActingKey] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async (accessToken: string) => {
    const [dashboardResponse, queueResponse, paymentResponse] = await Promise.all([
      fetchAuthorizedJson<ReviewerDashboardData>("/api/dashboard/reviewer", accessToken),
      getReviewerQueue(accessToken),
      getPayments(accessToken),
    ]);

    setData(dashboardResponse);
    setQueue(queueResponse);
    setPayments(paymentResponse.slice(0, 30));

    const leastLoadedEditorId = [...(dashboardResponse.editors ?? [])]
      .sort((first, second) => first.active_tasks - second.active_tasks)[0]?.id;

    setSelectedEditorByRequest((previous) => {
      const next = { ...previous };
      for (const row of queueResponse) {
        if (!next[row.id]) {
          next[row.id] = row.editor_id ?? leastLoadedEditorId ?? "";
        }
      }
      return next;
    });

    setSelectedPaymentStatusById((previous) => {
      const next = { ...previous };
      for (const payment of paymentResponse) {
        if (!next[payment.id]) {
          next[payment.id] = payment.status;
        }
      }
      return next;
    });
  };

  useEffect(() => {
    const bootstrap = async () => {
      if (!session?.access_token) return;
      try {
        await load(session.access_token);
        setError(null);
      } catch (caughtError) {
        const message = caughtError instanceof Error ? caughtError.message : "Unable to load reviewer dashboard";
        setError(message);
      }
    };
    void bootstrap();
  }, [session?.access_token]);

  const stats = useMemo(
    () => [
      { label: "Incoming Requests", value: `${data.metrics?.incoming_requests ?? 0}` },
      { label: "Assigned Today", value: `${data.metrics?.assigned_today ?? 0}` },
      { label: "QA Pending", value: `${data.metrics?.qa_pending ?? 0}` },
      { label: "Active Editors", value: `${data.metrics?.active_editors ?? 0}` },
    ],
    [data.metrics],
  );

  const members = useMemo(() => {
    if ((data.editors ?? []).length > 0) {
      return (data.editors ?? []).slice(0, 6).map((editor) => ({
        name: editor.full_name,
        meta: `${editor.active_tasks} active tasks`,
      }));
    }
    return [
      { name: "Alexander Pierce", meta: "Today" },
      { name: "Norman", meta: "Yesterday" },
      { name: "Jane", meta: "12 Jan" },
      { name: "John", meta: "12 Jan" },
      { name: "Sarah", meta: "14 Jan" },
      { name: "Nadia", meta: "15 Jan" },
    ];
  }, [data.editors]);

  const queueRows = (data.pending ?? []).slice(0, 6);

  // Data preparation logic remains same...
  const queueItems = queue.length > 0
    ? queue.map((row) => ({
        id: row.id,
        title: row.title,
        status: row.status,
        requested_by: row.client_name,
        priority: row.priority,
        editor_id: row.editor_id,
        editor_name: row.editor_name,
      }))
    : queueRows.length > 0
      ? queueRows.map((row) => ({
          id: row.id,
          title: row.title,
          status: row.status,
          requested_by: row.requested_by ?? "Client",
          priority: row.priority ?? "normal",
          editor_id: null,
          editor_name: null,
        }))
      : [
          { id: "REQ8421", title: "Postpidia Brand Launch Reel", status: "in_review", requested_by: "Arielle Studio", priority: "high", editor_id: null, editor_name: null },
          { id: "REQ8422", title: "Client Testimonial Cut", status: "submitted", requested_by: "North Frame", priority: "normal", editor_id: null, editor_name: null },
          { id: "REQ8423", title: "Product Feature Promo", status: "assigned", requested_by: "Pixel Forge", priority: "medium", editor_id: null, editor_name: "Assigned Editor" },
          { id: "REQ8424", title: "Social Shorts Batch", status: "in_edit", requested_by: "Nova Creators", priority: "medium", editor_id: null, editor_name: "Assigned Editor" },
          { id: "REQ8425", title: "UGC Cleanup Pack", status: "revision_requested", requested_by: "Lumen Ads", priority: "high", editor_id: null, editor_name: null },
        ];

  const editorLoad = (data.editors ?? []).length
    ? data.editors!.slice(0, 5).map((editor) => ({ id: editor.id, name: editor.full_name, activeTasks: editor.active_tasks }))
    : [
        { id: "ed-1", name: "Alexander Pierce", activeTasks: 8 },
        { id: "ed-2", name: "Norman Hall", activeTasks: 6 },
        { id: "ed-3", name: "Jane Olson", activeTasks: 5 },
        { id: "ed-4", name: "John Rocha", activeTasks: 4 },
        { id: "ed-5", name: "Sarah James", activeTasks: 3 },
      ];

  const activeSection = getReviewerSection(location.pathname);
  const shellStats = activeSection === "queue" ? [] : stats;

  const highPriorityCount = queueItems.filter((item) => item.priority === "high").length;
  const inReviewCount = queueItems.filter((item) => item.status === "in_review").length;
  const pendingPaymentsCount = payments.filter((payment) => payment.status === "pending").length;
  const assignmentRate = (data.metrics?.incoming_requests ?? 0) > 0
      ? Math.round(((data.metrics?.assigned_today ?? 0) / (data.metrics?.incoming_requests ?? 1)) * 100)
      : 0;

  // Top Cards Configuration
  const topCards: Array<{ label: string; value: string; icon: LucideIcon; cardTone: string; footerTone: string; textTone: string }> = [
    { label: "New Requests", value: `${(data.metrics?.incoming_requests ?? queueItems.length).toLocaleString()}`, icon: Activity, cardTone: "bg-cyan-600", footerTone: "bg-cyan-700", textTone: "text-white" },
    { label: "Assignment Rate", value: `${assignmentRate}%`, icon: ClipboardList, cardTone: "bg-emerald-600", footerTone: "bg-emerald-700", textTone: "text-white" },
    { label: "QA Pending", value: `${(data.metrics?.qa_pending ?? inReviewCount).toLocaleString()}`, icon: AlertTriangle, cardTone: "bg-amber-500", footerTone: "bg-amber-600", textTone: "text-slate-900" },
    { label: "Active Editors", value: `${(data.metrics?.active_editors ?? 0).toLocaleString()}`, icon: Users, cardTone: "bg-rose-600", footerTone: "bg-rose-700", textTone: "text-white" },
  ];

  const sideSignalCards: Array<{ label: string; value: string; icon: LucideIcon; tone: string }> = [
    { label: "Queue Size", value: `${queueItems.length.toLocaleString()}`, icon: ClipboardList, tone: "bg-amber-100 text-amber-800" },
    { label: "High Priority", value: `${highPriorityCount.toLocaleString()}`, icon: AlertTriangle, tone: "bg-rose-100 text-rose-800" },
    { label: "In Review", value: `${inReviewCount.toLocaleString()}`, icon: Activity, tone: "bg-emerald-100 text-emerald-800" },
    { label: "Pending Payments", value: `${pendingPaymentsCount.toLocaleString()}`, icon: CreditCard, tone: "bg-cyan-100 text-cyan-800" },
  ];

  const totalActiveTasks = editorLoad.reduce((total, editor) => total + editor.activeTasks, 0);
  const avgEditorLoad = editorLoad.length > 0 ? (totalActiveTasks / editorLoad.length).toFixed(1) : "0.0";
  const overloadedEditors = editorLoad.filter((editor) => editor.activeTasks >= 7).length;

  const editorSummaryCards: Array<{ label: string; value: string; icon: LucideIcon; cardTone: string; footerTone: string; textTone: string }> = [
    { label: "Editors Online", value: `${(data.metrics?.active_editors ?? editorLoad.length).toLocaleString()}`, icon: Users, cardTone: "bg-teal-600", footerTone: "bg-teal-700", textTone: "text-white" },
    { label: "Average Load", value: avgEditorLoad, icon: ClipboardList, cardTone: "bg-green-600", footerTone: "bg-green-700", textTone: "text-white" },
    { label: "QA Pass Rate", value: "71%", icon: ShieldCheck, cardTone: "bg-amber-500", footerTone: "bg-amber-600", textTone: "text-slate-900" },
    { label: "Overloaded", value: `${overloadedEditors}`, icon: AlertTriangle, cardTone: "bg-red-600", footerTone: "bg-red-700", textTone: "text-white" },
  ];

  const editorComplianceRows: Array<{ label: string; value: number; tone: string }> = [
    { label: "Reviews with notes", value: 84, tone: "bg-blue-500" },
    { label: "First-pass approval", value: 71, tone: "bg-emerald-500" },
    { label: "Revision rate", value: 19, tone: "bg-amber-500" },
    { label: "Escalations", value: 4, tone: "bg-rose-500" },
  ];

  const totalQueueForMix = Math.max(1, queueItems.length);

  const browserUsage: Array<{ label: string; value: number; tone: string }> = [
    { label: "Submitted", value: Math.round((queueItems.filter((item) => item.status === "submitted").length / totalQueueForMix) * 100), tone: "#06b6d4" },
    { label: "Assigned", value: Math.round((queueItems.filter((item) => item.status === "assigned").length / totalQueueForMix) * 100), tone: "#64748b" },
    { label: "In Edit", value: Math.round((queueItems.filter((item) => item.status === "in_edit").length / totalQueueForMix) * 100), tone: "#7c3aed" },
    { label: "In Review", value: Math.round((queueItems.filter((item) => item.status === "in_review").length / totalQueueForMix) * 100), tone: "#3b82f6" },
    { label: "Revision", value: Math.round((queueItems.filter((item) => item.status === "revision_requested").length / totalQueueForMix) * 100), tone: "#f59e0b" },
    { label: "Delivered", value: Math.round((queueItems.filter((item) => item.status === "delivered").length / totalQueueForMix) * 100), tone: "#16a34a" },
  ];

  const donutStops = browserUsage
    .map((slice, index) => {
      const start = browserUsage.slice(0, index).reduce((total, entry) => total + entry.value, 0);
      const end = start + slice.value;
      return `${slice.tone} ${start}% ${end}%`;
    })
    .join(", ");

  const dashboardMessages = [
    { id: "chat-1", sender: members[0]?.name ?? "Alexander Pierce", timestamp: "Now", body: `New request \"${queueItems[0]?.title ?? "Untitled Request"}\" is waiting for reviewer triage.`, side: "left" as const },
    { id: "chat-2", sender: members[1]?.name ?? "Reviewer Team", timestamp: "2m ago", body: `${(data.metrics?.assigned_today ?? 0).toLocaleString()} request(s) were assigned today in Postpidia.`, side: "right" as const },
    { id: "chat-3", sender: members[2]?.name ?? "QA Coordinator", timestamp: "5m ago", body: `${(data.metrics?.qa_pending ?? 0).toLocaleString()} project(s) currently need QA review feedback.`, side: "left" as const },
  ];

  const assignmentCandidates = queueItems.filter((item) => ["submitted", "assigned", "revision_requested"].includes(item.status));
  const assignableEditors = data.editors ?? [];

  const handleAssignRequest = async (requestId: string) => {
    if (!session?.access_token) return;
    const editorId = selectedEditorByRequest[requestId];
    if (!editorId) { setError("Select an editor before assigning."); return; }
    setIsActingKey(`assign-${requestId}`);
    try {
      await assignRequestToEditor(session.access_token, requestId, editorId);
      await load(session.access_token);
      setActionMessage("Request assigned successfully.");
      setError(null);
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Could not assign request";
      setError(message);
    } finally { setIsActingKey(null); }
  };

  const handlePaymentStatusUpdate = async (paymentId: string) => {
    if (!session?.access_token) return;
    const status = selectedPaymentStatusById[paymentId];
    if (!status) return;
    setIsActingKey(`payment-${paymentId}`);
    try {
      await updatePaymentStatus(session.access_token, paymentId, { status });
      await load(session.access_token);
      setActionMessage("Payment status updated.");
      setError(null);
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Could not update payment status";
      setError(message);
    } finally { setIsActingKey(null); }
  };

  // --- Common UI Components ---
  
  // A simplified section header without the heavy boxy feel
  const SectionHeader = ({ title, badge }: { title: string; badge?: string | number }) => (
    <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
      <h3 className="text-lg font-bold text-slate-800">{title}</h3>
      {badge && (
        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-100 px-2 text-xs font-bold text-amber-800">
          {badge}
        </span>
      )}
    </div>
  );

  return (
    <DashboardShell
      role="reviewer"
      title={reviewerSectionMeta[activeSection].title}
      subtitle={reviewerSectionMeta[activeSection].subtitle}
      stats={shellStats}
      removeContentFrame={activeSection === "queue"}
    >
      {/* Global Background Wrapper */}
      <div className="min-h-screen w-full bg-slate-50 p-4 md:p-6 text-slate-800">
        
        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-md border-l-4 border-rose-500 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 shadow-sm">
            <AlertTriangle className="h-4 w-4" /> {error}
          </div>
        )}
        {actionMessage && (
          <div className="mb-4 flex items-center gap-2 rounded-md border-l-4 border-emerald-500 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 shadow-sm">
            <CheckCircle2 className="h-4 w-4" /> {actionMessage}
          </div>
        )}

        {activeSection === "queue" && (
          <div className="mx-auto max-w-7xl space-y-8">
            {/* Header Area */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-slate-900">Overview</h2>
                <p className="text-sm text-slate-500 mt-1">Real-time insights into your review pipeline.</p>
              </div>
              <div className="text-sm font-medium text-slate-400">
                <span className="text-blue-600 hover:text-blue-700 cursor-pointer">Home</span>
                <span className="mx-2">/</span>
                Dashboard v1
              </div>
            </div>

            {/* Top Stats Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {topCards.map((card) => {
                const Icon = card.icon;
                return (
                  <article key={card.label} className={`relative overflow-hidden rounded-xl shadow-sm transition-shadow hover:shadow-md ${card.cardTone} ${card.textTone}`}>
                    <div className="p-5">
                      <p className="text-4xl font-bold leading-none tracking-tight">{card.value}</p>
                      <p className="mt-2 text-sm font-medium opacity-90">{card.label}</p>
                    </div>
                    <Icon className="pointer-events-none absolute right-4 top-4 h-16 w-16 opacity-20" />
                    <footer className={`flex items-center justify-center gap-1 py-2 text-xs font-semibold uppercase tracking-wide ${card.footerTone} bg-opacity-40 backdrop-blur-sm`}>
                      More info <ArrowRightCircle className="h-3 w-3" />
                    </footer>
                  </article>
                );
              })}
            </div>

            {/* Main Content Grid */}
            <div className="grid gap-6 xl:grid-cols-3">
              
              {/* Left Column: Chat & Table */}
              <div className="space-y-6 xl:col-span-2">
                
                {/* Chat / Notes Section - Cleaned up */}
                <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                  <SectionHeader title="Reviewer Notes" badge={3} />
                  
                  <div className="flex h-[300px] flex-col justify-between">
                    <div className="space-y-4 overflow-y-auto pr-2">
                      {dashboardMessages.map((message) => (
                        <div key={message.id} className={`flex flex-col ${message.side === "right" ? "items-end" : "items-start"}`}>
                          <div className="mb-1 flex items-baseline gap-2">
                            <span className="text-xs font-bold text-slate-700">{message.sender}</span>
                            <span className="text-[10px] text-slate-400">{message.timestamp}</span>
                          </div>
                          <div className={`max-w-[85%] rounded-lg px-4 py-2.5 text-sm shadow-sm ${
                            message.side === "right" 
                              ? "bg-amber-500 text-white rounded-tr-none" 
                              : "bg-slate-100 text-slate-700 rounded-tl-none"
                          }`}>
                            {message.body}
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <div className="mt-4 flex gap-2 border-t border-slate-100 pt-4">
                      <input
                        readOnly
                        placeholder="Type Message ..."
                        className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                      <button type="button" className="rounded-lg bg-amber-500 px-5 py-2 text-sm font-bold text-white shadow-sm hover:bg-amber-600 transition-colors">
                        Send
                      </button>
                    </div>
                  </div>
                </div>

                {/* Latest Requests Table - Transparent & Clean */}
                <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                  <SectionHeader title="Latest Requests" />
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-500">
                          <th className="pb-3 pl-2 font-semibold">Request ID</th>
                          <th className="pb-3 font-semibold">Client</th>
                          <th className="pb-3 font-semibold">Status</th>
                          <th className="pb-3 font-semibold">Priority</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {queueItems.slice(0, 5).map((row) => (
                          <tr key={row.id} className="group hover:bg-slate-50/50 transition-colors">
                            <td className="py-3 pl-2 font-medium text-slate-900">{row.id.slice(0, 8).toUpperCase()}</td>
                            <td className="py-3 text-slate-600">{row.requested_by ?? "Client"}</td>
                            <td className="py-3">
                              <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${statusToneMap[row.status] ?? "bg-slate-100 text-slate-600"}`}>
                                {row.status.replace(/_/g, " ")}
                              </span>
                            </td>
                            <td className="py-3">
                              <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${
                                row.priority === "high" ? "bg-rose-50 text-rose-600" :
                                row.priority === "medium" ? "bg-amber-50 text-amber-600" :
                                "bg-cyan-50 text-cyan-600"
                              }`}>
                                {row.priority ?? "normal"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Right Column: Signals & Charts */}
              <div className="space-y-6">
                {/* Signal Cards - Flattened */}
                <div className="grid gap-3">
                  {sideSignalCards.map((card) => {
                    const Icon = card.icon;
                    return (
                      <div key={card.label} className={`flex items-center gap-4 rounded-lg p-4 shadow-sm ring-1 ring-slate-100 transition-all hover:translate-x-1 ${card.tone}`}>
                        <div className="rounded-full bg-white/20 p-2">
                           <Icon className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider opacity-80">{card.label}</p>
                          <p className="text-xl font-black leading-none">{card.value}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Pipeline Mix Chart */}
                <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                  <SectionHeader title="Pipeline Mix" />
                  <div className="flex flex-col items-center justify-center gap-6">
                    <div className="relative h-40 w-40">
                      <div className="h-full w-full rounded-full shadow-inner" style={{ background: `conic-gradient(${donutStops})` }} />
                      <div className="absolute inset-[28%] rounded-full bg-white shadow-sm" />
                    </div>
                    <div className="w-full space-y-2">
                      {browserUsage.map((slice) => (
                        <div key={slice.label} className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full shadow-sm" style={{ backgroundColor: slice.tone }} />
                            <span className="font-medium text-slate-600">{slice.label}</span>
                          </div>
                          <span className="font-bold text-slate-800">{slice.value}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSection === "assign" && (
          <div className="mx-auto max-w-7xl grid gap-6 xl:grid-cols-3">
            <div className="xl:col-span-2 rounded-xl bg-white p-0 shadow-sm ring-1 ring-slate-200 overflow-hidden">
              <div className="border-b border-slate-100 bg-slate-50/50 px-6 py-4 flex justify-between items-center">
                 <h3 className="font-bold text-slate-800">Assignment Console</h3>
                 <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{assignmentCandidates.length} Candidates</span>
              </div>
              
              {/* Mini Stats for Assignment */}
              <div className="grid grid-cols-3 gap-px bg-slate-200 border-b border-slate-200">
                 <div className="bg-slate-50 p-4 text-center">
                    <p className="text-[10px] font-bold uppercase text-slate-500">Needs Assignment</p>
                    <p className="text-xl font-extrabold text-slate-800">{assignmentCandidates.filter(r => !r.editor_id || r.status === 'submitted').length}</p>
                 </div>
                 <div className="bg-slate-50 p-4 text-center">
                    <p className="text-[10px] font-bold uppercase text-slate-500">Reassignments</p>
                    <p className="text-xl font-extrabold text-slate-800">{assignmentCandidates.filter(r => r.status === 'assigned').length}</p>
                 </div>
                 <div className="bg-slate-50 p-4 text-center">
                    <p className="text-[10px] font-bold uppercase text-slate-500">Available Editors</p>
                    <p className="text-xl font-extrabold text-slate-800">{assignableEditors.length}</p>
                 </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-6 py-3 font-semibold">Request</th>
                      <th className="px-6 py-3 font-semibold">Client</th>
                      <th className="px-6 py-3 font-semibold">Status</th>
                      <th className="px-6 py-3 font-semibold">Current Editor</th>
                      <th className="px-6 py-3 font-semibold">Assign To</th>
                      <th className="px-6 py-3 font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {assignmentCandidates.length === 0 && (
                      <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-500">No assignable requests.</td></tr>
                    )}
                    {assignmentCandidates.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50/50">
                        <td className="px-6 py-3">
                          <p className="font-bold text-slate-900">{row.id}</p>
                          <p className="text-xs text-slate-500 truncate max-w-[150px]">{row.title}</p>
                        </td>
                        <td className="px-6 py-3 text-slate-600">{row.requested_by ?? "Client"}</td>
                        <td className="px-6 py-3"><span className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${statusToneMap[row.status]}`}>{row.status.replace(/_/g, " ")}</span></td>
                        <td className="px-6 py-3 text-slate-600">{row.editor_name ?? "Unassigned"}</td>
                        <td className="px-6 py-3">
                          <select
                            value={selectedEditorByRequest[row.id] ?? ""}
                            onChange={(e) => setSelectedEditorByRequest(prev => ({ ...prev, [row.id]: e.target.value }))}
                            className="block w-full rounded border-slate-200 bg-white py-1.5 text-xs focus:border-blue-500 focus:ring-blue-500"
                          >
                            <option value="">Select editor</option>
                            {assignableEditors.map(ed => <option key={ed.id} value={ed.id}>{ed.full_name}</option>)}
                          </select>
                        </td>
                        <td className="px-6 py-3">
                          <button
                            onClick={() => void handleAssignRequest(row.id)}
                            disabled={!selectedEditorByRequest[row.id]}
                            className="rounded bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                          >
                            Assign
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-6">
               <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                  <h3 className="mb-4 font-bold text-slate-800">Editor Capacity</h3>
                  <div className="space-y-4">
                    {editorLoad.map((editor) => (
                      <div key={editor.id}>
                        <div className="mb-1 flex justify-between text-xs">
                          <span className="font-semibold text-slate-700">{editor.name}</span>
                          <span className="font-bold text-slate-500">{editor.activeTasks} active</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full rounded-full bg-blue-500" style={{ width: `${Math.min(100, editor.activeTasks * 12)}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
               </div>
               <div className="rounded-xl bg-blue-50 p-6 ring-1 ring-blue-100">
                  <h3 className="mb-2 font-bold text-blue-900">Guidance</h3>
                  <ul className="list-inside list-disc space-y-1 text-sm text-blue-800">
                    <li>Prioritize high priority items.</li>
                    <li>Balance load using lower active-task editors.</li>
                    <li>Reassign stalled items to keep SLA on track.</li>
                  </ul>
               </div>
            </div>
          </div>
        )}

        {(activeSection === "editors" || activeSection === "audit") && (
          <div className="mx-auto max-w-7xl space-y-6">
             {/* Editor Stats */}
             <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {editorSummaryCards.map((card) => {
                const Icon = card.icon;
                return (
                  <article key={card.label} className={`relative overflow-hidden rounded-xl shadow-sm ${card.cardTone} ${card.textTone}`}>
                    <div className="p-5">
                      <p className="text-3xl font-bold">{card.value}</p>
                      <p className="mt-1 text-sm font-medium opacity-90">{card.label}</p>
                    </div>
                    <Icon className="pointer-events-none absolute right-4 top-4 h-12 w-12 opacity-20" />
                  </article>
                );
              })}
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              {/* Workload */}
              <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:col-span-1">
                <SectionHeader title="Workload Distribution" />
                <div className="space-y-5">
                  {editorLoad.map((editor) => (
                    <div key={editor.id}>
                      <div className="mb-1.5 flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-700">{editor.name}</span>
                        <span className="text-xs font-bold text-slate-500">{editor.activeTasks} tasks</span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                         <div className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-600" style={{ width: `${Math.min(100, editor.activeTasks * 12)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Compliance */}
              <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:col-span-1">
                <SectionHeader title="Compliance Snapshot" />
                <div className="space-y-5">
                  {editorComplianceRows.map((item) => (
                    <div key={item.label}>
                      <div className="mb-1.5 flex justify-between text-xs">
                        <span className="font-semibold text-slate-600">{item.label}</span>
                        <span className="font-bold text-slate-800">{item.value}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div className={`h-full rounded-full ${item.tone}`} style={{ width: `${item.value}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Team Pulse */}
              <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:col-span-1">
                <SectionHeader title="Team Pulse" />
                <div className="space-y-3">
                   {[
                     { l: "Completed today", v: `${Math.max(12, Number(stats[1]?.value ?? 0) * 3)}`, c: "bg-emerald-100 text-emerald-700" },
                     { l: "Pending approval", v: `${Math.max(4, Number(stats[2]?.value ?? 0))}`, c: "bg-cyan-100 text-cyan-700" },
                     { l: "Blocked items", v: "2", c: "bg-rose-100 text-rose-700" },
                     { l: "High-load editors", v: `${overloadedEditors}`, c: "bg-violet-100 text-violet-700" },
                   ].map(i => (
                     <div key={i.l} className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5">
                       <span className="text-xs font-medium text-slate-600">{i.l}</span>
                       <span className={`rounded px-2 py-0.5 text-xs font-bold ${i.c}`}>{i.v}</span>
                     </div>
                   ))}
                </div>
              </div>
            </div>

            {/* Bottom Section: Members & Ops */}
            <div className="grid gap-6 lg:grid-cols-2">
               <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                  <SectionHeader title="Top Contributors" />
                  <div className="space-y-3">
                    {members.slice(0, 4).map((member) => (
                      <div key={member.name} className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/50 px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-white">
                             {member.name.split(" ").map(p=>p[0]).join("").slice(0,2)}
                          </div>
                          <span className="text-sm font-semibold text-slate-700">{member.name}</span>
                        </div>
                        <span className="text-xs font-bold text-slate-500">{member.meta}</span>
                      </div>
                    ))}
                  </div>
               </div>

               <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                  <SectionHeader title="Ops Indicators" />
                  <div className="grid grid-cols-2 gap-4">
                     {[
                       { l: "Current Queue", v: `${queueItems.length}`, i: Users, c: "text-blue-600 bg-blue-50" },
                       { l: "Checks Passed", v: "128", i: CheckCircle2, c: "text-emerald-600 bg-emerald-50" },
                       { l: "Risk Flags", v: "7", i: AlertTriangle, c: "text-amber-600 bg-amber-50" },
                       { l: "Review Depth", v: "A-", i: ShieldCheck, c: "text-violet-600 bg-violet-50" },
                     ].map(item => (
                       <div key={item.l} className={`flex flex-col justify-between rounded-lg p-4 ${item.c}`}>
                          <div className="mb-2 flex items-center justify-between">
                             <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">{item.l}</span>
                             <item.i className="h-4 w-4" />
                          </div>
                          <span className="text-2xl font-black">{item.v}</span>
                       </div>
                     ))}
                  </div>
               </div>
            </div>
          </div>
        )}

        {activeSection === "audit" && (
          <div className="mx-auto max-w-7xl">
            <div className="rounded-xl bg-white shadow-sm ring-1 ring-slate-200 overflow-hidden">
              <div className="border-b border-slate-100 bg-slate-50/50 px-6 py-4">
                <h3 className="font-bold text-slate-800">Payment Audit Trail</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-6 py-3 font-semibold">Request</th>
                      <th className="px-6 py-3 font-semibold">Client</th>
                      <th className="px-6 py-3 font-semibold">Amount</th>
                      <th className="px-6 py-3 font-semibold">Status</th>
                      <th className="px-6 py-3 font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {payments.length === 0 && <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-500">No records found.</td></tr>}
                    {payments.map((payment) => (
                      <tr key={payment.id} className="hover:bg-slate-50/50">
                        <td className="px-6 py-3 font-medium text-slate-900">{payment.request_title}</td>
                        <td className="px-6 py-3 text-slate-600">{payment.client_name}</td>
                        <td className="px-6 py-3 font-mono text-slate-700">{(payment.amount_cents / 100).toFixed(2)} {payment.currency}</td>
                        <td className="px-6 py-3"><span className="rounded bg-blue-50 px-2 py-1 text-xs font-bold uppercase text-blue-700">{payment.status}</span></td>
                        <td className="px-6 py-3">
                          <div className="flex items-center gap-2">
                            <select
                              value={selectedPaymentStatusById[payment.id] ?? payment.status}
                              onChange={(e) => setSelectedPaymentStatusById(prev => ({ ...prev, [payment.id]: e.target.value as any }))}
                              className="rounded border-slate-200 py-1 text-xs"
                            >
                              <option value="pending">pending</option>
                              <option value="paid">paid</option>
                              <option value="failed">failed</option>
                            </select>
                            <button
                               onClick={() => void handlePaymentStatusUpdate(payment.id)}
                               className="rounded bg-slate-800 px-3 py-1 text-xs font-bold text-white hover:bg-slate-900"
                            >
                               Update
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
};

export default ReviewerDashboard;
import { FormEvent, useEffect, useMemo, useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import { createRequestMessage, getRequestMessages, type RequestMessageRecord } from "@/lib/dashboardApi";
import { useClientDashboardData } from "./useClientDashboardData";

const ClientMessagesPage = () => {
  const { session, profile } = useAuth();
  const { error: dashboardError, stats, requests, refresh } = useClientDashboardData();
  const surfaceClassName = "rounded-2xl border border-white/8 bg-[#12161d] shadow-[0_10px_22px_rgba(0,0,0,0.2)]";
  const surfaceSoftClassName = "rounded-xl border border-white/10 bg-[#10151c]";
  const [activeRequestId, setActiveRequestId] = useState<string>("");
  const [messages, setMessages] = useState<RequestMessageRecord[]>([]);
  const [draft, setDraft] = useState("");
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formMessage, setFormMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!activeRequestId && requests[0]?.id) {
      setActiveRequestId(requests[0].id);
    }
  }, [activeRequestId, requests]);

  useEffect(() => {
    const loadMessages = async () => {
      if (!session?.access_token || !activeRequestId) {
        return;
      }

      setIsLoadingMessages(true);

      try {
        const response = await getRequestMessages(session.access_token, activeRequestId);
        setMessages(response);
        setFormError(null);
      } catch (caughtError) {
        const message = caughtError instanceof Error ? caughtError.message : "Unable to load messages";
        setFormError(message);
      } finally {
        setIsLoadingMessages(false);
      }
    };

    void loadMessages();
  }, [activeRequestId, session?.access_token]);

  const activeRequest = useMemo(
    () => requests.find((request) => request.id === activeRequestId) ?? null,
    [activeRequestId, requests],
  );

  const handleSend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!session?.access_token || !activeRequestId || !draft.trim()) {
      return;
    }

    setIsSending(true);
    setFormError(null);
    setFormMessage(null);

    try {
      await createRequestMessage(session.access_token, activeRequestId, draft.trim());
      const nextMessages = await getRequestMessages(session.access_token, activeRequestId);
      setMessages(nextMessages);
      setDraft("");
      setFormMessage("Message sent successfully.");
      await refresh();
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Could not send message";
      setFormError(message);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <DashboardShell
      role="client"
      title="Messages"
      subtitle="Conversations with editors and reviewers"
      stats={stats}
    >
      {(dashboardError || formError) && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-200">
          {formError ?? dashboardError}
        </div>
      )}
      {formMessage && (
        <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-200">
          {formMessage}
        </div>
      )}

      <section className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <article className={surfaceClassName}>
          <header className="flex items-center justify-between border-b border-white/8 px-5 py-4">
            <h3 className="text-[16px] font-semibold text-white">Inbox</h3>
            <select
              value={activeRequestId}
              onChange={(event) => setActiveRequestId(event.target.value)}
              className={`${surfaceSoftClassName} px-3 py-2 text-sm text-white/85 outline-none`}
            >
              {requests.length === 0 && <option value="">No requests</option>}
              {requests.map((request) => (
                <option key={request.id} value={request.id}>
                  {request.title}
                </option>
              ))}
            </select>
          </header>

          <div className="grid gap-3 p-4">
            {activeRequest && (
              <div className={`${surfaceSoftClassName} px-4 py-3`}>
                <p className="text-[11px] uppercase tracking-[0.12em] text-white/55">Active request</p>
                <p className="mt-1 text-sm font-medium text-white">{activeRequest.title}</p>
                <p className="mt-1 text-xs text-white/55">
                  Status: {activeRequest.status} | Messages: {activeRequest.message_count ?? 0}
                </p>
              </div>
            )}

            {isLoadingMessages && (
              <p className={`${surfaceSoftClassName} px-4 py-3 text-sm text-white/55`}>
                Loading messages...
              </p>
            )}

            {!isLoadingMessages && messages.length === 0 && (
              <p className={`${surfaceSoftClassName} px-4 py-3 text-sm text-white/55`}>
                No messages yet for this request.
              </p>
            )}

            {messages.map((message) => (
              <div key={message.id} className={`${surfaceSoftClassName} px-4 py-3`}>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-white">
                    {message.sender_id === profile?.id ? "You" : "Team member"}
                  </p>
                  <span className="rounded-full border border-white/10 bg-black/20 px-2 py-0.5 text-[11px] font-semibold text-white/75">
                    {new Date(message.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="mt-2 text-sm text-white/85">{message.body}</p>
                <p className="mt-2 text-xs text-white/45">{new Date(message.created_at).toLocaleString()}</p>
              </div>
            ))}

            <form className="rounded-xl border border-white/10 bg-[#0f141b] p-4" onSubmit={handleSend}>
              <label htmlFor="messageBody" className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">
                New message
              </label>
              <textarea
                id="messageBody"
                rows={3}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Write your update or question"
                className={`mt-2 w-full ${surfaceSoftClassName} px-3 py-2 text-sm text-white/85 outline-none placeholder:text-white/35`}
              />
              <button
                type="submit"
                disabled={!activeRequestId || !draft.trim() || isSending}
                className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#b7ff4a] px-4 py-2 text-[13px] font-medium text-black shadow-[0_8px_18px_rgba(183,255,74,0.2)] hover:bg-[#c4ff67] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                {isSending ? "Sending..." : "Send Message"}
              </button>
            </form>
          </div>
        </article>

        <article className={`${surfaceClassName} p-5`}>
          <h3 className="text-[16px] font-semibold text-white">Messaging Tips</h3>
          <div className="mt-4 grid gap-3">
            <div className={`${surfaceSoftClassName} p-4`}>
              <div className="mb-2 flex items-center gap-2 text-[#b7ff4a]">
                <MessageCircle className="h-4 w-4" />
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-white/85">Fast approvals</p>
              </div>
              <p className="text-sm text-[#7f8a97]">
                Reference exact timestamps when sharing revisions to speed up turnaround.
              </p>
            </div>
          </div>
        </article>
      </section>
    </DashboardShell>
  );
};

export default ClientMessagesPage;

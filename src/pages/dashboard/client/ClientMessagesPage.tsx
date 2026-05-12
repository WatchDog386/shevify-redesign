import { FormEvent, useEffect, useMemo, useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import { createRequestMessage, getRequestMessages, type RequestMessageRecord } from "@/lib/dashboardApi";
import { useClientDashboardData } from "./useClientDashboardData";

const ClientMessagesPage = () => {
  const { session, profile } = useAuth();
  const { error: dashboardError, stats, requests, refresh } = useClientDashboardData();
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
        <div className="header-support-font border border-[#d6b4b4] bg-[#e7d6d6] px-4 py-3 text-sm font-semibold text-[#8d3131]">
          {formError ?? dashboardError}
        </div>
      )}
      {formMessage && (
        <div className="header-support-font border border-[#9cc8b7] bg-[#e5f4ee] px-4 py-3 text-sm font-semibold text-[#1f7a5f]">
          {formMessage}
        </div>
      )}

      <section className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <article className="border border-[#b8bcc1] bg-[#e8ebee] shadow-[0_8px_14px_rgba(0,0,0,0.07)]">
          <header className="flex items-center justify-between border-b border-[#c5cad0] bg-[#dfe3e7] px-5 py-4">
            <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f2f3d]">Inbox</h3>
            <select
              value={activeRequestId}
              onChange={(event) => setActiveRequestId(event.target.value)}
              className="header-support-font border border-[#b8bcc1] bg-[#eef2f6] px-2.5 py-1.5 text-xs font-semibold text-[#243847]"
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
              <div className="border border-[#c4cad1] bg-[#eef2f6] px-4 py-3">
                <p className="header-support-font text-xs font-bold uppercase tracking-[0.08em] text-[#60798c]">Active request</p>
                <p className="header-support-font mt-1 text-sm font-semibold text-[#223748]">{activeRequest.title}</p>
                <p className="header-support-font mt-1 text-xs font-semibold text-[#4f5864]">
                  Status: {activeRequest.status} | Messages: {activeRequest.message_count ?? 0}
                </p>
              </div>
            )}

            {isLoadingMessages && (
              <p className="header-support-font border border-[#c4cad1] bg-[#eef2f6] px-4 py-3 text-sm font-semibold text-[#4f5864]">
                Loading messages...
              </p>
            )}

            {!isLoadingMessages && messages.length === 0 && (
              <p className="header-support-font border border-[#c4cad1] bg-[#eef2f6] px-4 py-3 text-sm font-semibold text-[#4f5864]">
                No messages yet for this request.
              </p>
            )}

            {messages.map((message) => (
              <div key={message.id} className="border border-[#c4cad1] bg-[#eef2f6] px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="header-support-font text-sm font-semibold text-[#243847]">
                    {message.sender_id === profile?.id ? "You" : "Team member"}
                  </p>
                  <span className="header-support-font bg-[#eaf6ff] px-2 py-1 text-[0.64rem] font-bold uppercase tracking-[0.08em] text-[#2f6f91]">
                    {new Date(message.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="header-support-font mt-2 text-sm font-semibold text-[#2b4358]">{message.body}</p>
                <p className="header-support-font mt-2 text-xs font-semibold text-[#4f5864]">{new Date(message.created_at).toLocaleString()}</p>
              </div>
            ))}

            <form className="border border-[#c4cad1] bg-[#eef2f6] p-4" onSubmit={handleSend}>
              <label htmlFor="messageBody" className="header-support-font text-xs font-bold uppercase tracking-[0.09em] text-[#4f5864]">
                New message
              </label>
              <textarea
                id="messageBody"
                rows={3}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Write your update or question"
                className="header-support-font mt-2 w-full border border-[#b8bcc1] bg-white px-3 py-2 text-sm font-semibold text-[#1f2f3d] outline-none placeholder:text-[#728493]"
              />
              <button
                type="submit"
                disabled={!activeRequestId || !draft.trim() || isSending}
                className="header-support-font mt-3 inline-flex items-center gap-2 border border-[#16a375] bg-[linear-gradient(135deg,#22C55E_0%,#10B981_100%)] px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                {isSending ? "Sending..." : "Send Message"}
              </button>
            </form>
          </div>
        </article>

        <article className="border border-[#b8bcc1] bg-[#e8ebee] p-5 shadow-[0_8px_14px_rgba(0,0,0,0.07)]">
          <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f2f3d]">Messaging Tips</h3>
          <div className="mt-4 grid gap-3">
            <div className="border border-[#c4cad1] bg-[#eef2f6] p-4">
              <div className="mb-2 flex items-center gap-2 text-[#2f6f91]">
                <MessageCircle className="h-4 w-4" />
                <p className="header-support-font text-xs font-bold uppercase tracking-[0.09em]">Fast approvals</p>
              </div>
              <p className="header-support-font text-sm font-semibold text-[#2b4358]">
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

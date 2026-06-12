import { FormEvent, useEffect, useMemo, useState } from "react";
import { Mail, Search, Send, Star } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { createRequestMessage, getRequestMessages, type RequestMessageRecord } from "@/lib/dashboardApi";
import { formatDateTime, toRelativeHours } from "./editorShared";
import { useEditorWorkspaceData } from "./useEditorWorkspaceData";

const EditorMessagesPage = () => {
  const { assignments, stats, error: loadError, accessToken } = useEditorWorkspaceData();
  const surfaceClassName = "rounded-2xl border border-white/8 bg-[#12161d] shadow-[0_10px_22px_rgba(0,0,0,0.2)]";
  const inputClassName = "rounded-xl border border-white/10 bg-[#10151c] px-3 py-2 text-sm text-white/85 outline-none placeholder:text-white/35";
  const labelClassName = "text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55";
  const [activeRequestId, setActiveRequestId] = useState<string>("");
  const [messages, setMessages] = useState<RequestMessageRecord[]>([]);
  const [activeMessageId, setActiveMessageId] = useState<string>("");
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formMessage, setFormMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!activeRequestId && assignments[0]?.id) {
      setActiveRequestId(assignments[0].id);
    }
  }, [activeRequestId, assignments]);

  useEffect(() => {
    const loadMessages = async () => {
      if (!accessToken || !activeRequestId) {
        setMessages([]);
        return;
      }

      setIsLoadingMessages(true);

      try {
        const response = await getRequestMessages(accessToken, activeRequestId);
        setMessages(response);
        setActiveMessageId(response[0]?.id ?? "");
        setFormError(null);
      } catch (caughtError) {
        const message = caughtError instanceof Error ? caughtError.message : "Unable to load messages";
        setFormError(message);
      } finally {
        setIsLoadingMessages(false);
      }
    };

    void loadMessages();
  }, [accessToken, activeRequestId]);

  const filteredMessages = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return messages;
    }

    return messages.filter((message) => message.body.toLowerCase().includes(query));
  }, [messages, search]);

  const activeMessage = useMemo(
    () => filteredMessages.find((message) => message.id === activeMessageId) ?? filteredMessages[0] ?? null,
    [activeMessageId, filteredMessages],
  );

  const selectedProject = useMemo(
    () => assignments.find((assignment) => assignment.id === activeRequestId) ?? null,
    [activeRequestId, assignments],
  );

  const handleSend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!accessToken || !activeRequestId || !draft.trim()) {
      return;
    }

    setIsSending(true);
    setFormError(null);
    setFormMessage(null);

    try {
      await createRequestMessage(accessToken, activeRequestId, draft.trim());
      const nextMessages = await getRequestMessages(accessToken, activeRequestId);
      setMessages(nextMessages);
      setActiveMessageId(nextMessages[0]?.id ?? "");
      setDraft("");
      setFormMessage("Message sent.");
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Could not send message";
      setFormError(message);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <DashboardShell
      role="editor"
      title="Messages"
      subtitle="Inbox-style communication with assigned clients"
      stats={stats}
    >
      {(loadError || formError) && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-200">
          {formError ?? loadError}
        </div>
      )}
      {formMessage && (
        <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-200">
          {formMessage}
        </div>
      )}

      <section className="grid gap-4 xl:grid-cols-[320px_1fr]">
        <aside className={`${surfaceClassName} overflow-hidden`}>
          <div className="border-b border-white/8 p-4">
            <button
              type="button"
              className="w-full rounded-xl bg-[#b7ff4a] px-4 py-2 text-[13px] font-medium text-black shadow-[0_8px_18px_rgba(183,255,74,0.2)] hover:bg-[#c4ff67]"
            >
              Compose
            </button>
          </div>

          <div className="border-b border-white/8 p-4">
            <p className={labelClassName}>Folders</p>
            <div className="mt-3 grid gap-2">
              <button type="button" className="flex items-center justify-between rounded-xl border border-white/10 bg-[#10151c] px-3 py-2 text-sm font-medium text-white/85 hover:bg-[#111821]">
                <span>Inbox</span>
                <span className="rounded-full bg-[#b7ff4a] px-2 py-0.5 text-[11px] font-semibold text-black">{messages.length}</span>
              </button>
              <button type="button" className="flex items-center justify-between rounded-xl border border-white/10 bg-[#10151c] px-3 py-2 text-sm font-medium text-white/75 hover:bg-[#111821]"><span>Sent</span></button>
              <button type="button" className="flex items-center justify-between rounded-xl border border-white/10 bg-[#10151c] px-3 py-2 text-sm font-medium text-white/75 hover:bg-[#111821]"><span>Drafts</span></button>
            </div>
          </div>

          <div className="p-4">
            <p className={labelClassName}>Labels</p>
            <div className="mt-3 grid gap-2">
              <p className="inline-flex items-center gap-2 text-xs font-semibold text-white/65"><span className="h-2.5 w-2.5 rounded-full bg-[#ff4b54]" />Urgent</p>
              <p className="inline-flex items-center gap-2 text-xs font-semibold text-white/65"><span className="h-2.5 w-2.5 rounded-full bg-[#ffbb2f]" />Pending reply</p>
              <p className="inline-flex items-center gap-2 text-xs font-semibold text-white/65"><span className="h-2.5 w-2.5 rounded-full bg-[#4fe18f]" />Resolved</p>
            </div>
          </div>
        </aside>

        <article className={`${surfaceClassName} overflow-hidden`}>
          <header className="grid gap-3 border-b border-white/8 px-4 py-3 md:grid-cols-[1fr_auto_auto] md:items-center">
            <h3 className="text-[16px] font-semibold text-white">Inbox</h3>
            <select
              value={activeRequestId}
              onChange={(event) => setActiveRequestId(event.target.value)}
              className={`${inputClassName} text-xs`}
            >
              {assignments.length === 0 && <option value="">No assignments</option>}
              {assignments.map((assignment) => (
                <option key={assignment.id} value={assignment.id}>
                  {assignment.title}
                </option>
              ))}
            </select>
            <label className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#10151c] px-3 py-2 text-xs font-semibold text-white/75">
              <Search className="h-3.5 w-3.5" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search mail"
                className="w-full border-0 bg-transparent p-0 text-xs font-semibold text-white/75 outline-none placeholder:text-white/35"
              />
            </label>
          </header>

          <div className="overflow-x-auto border-b border-white/8">
            <table className="w-full min-w-[760px] border-collapse">
              <thead className="bg-[#0f141b]">
                <tr>
                  <th className="px-3 py-2" />
                  <th className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Sender</th>
                  <th className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Subject</th>
                  <th className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Time</th>
                </tr>
              </thead>
              <tbody>
                {isLoadingMessages && (
                  <tr>
                    <td colSpan={4} className="px-3 py-4 text-center text-sm text-white/55">Loading messages...</td>
                  </tr>
                )}

                {!isLoadingMessages && filteredMessages.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-3 py-4 text-center text-sm text-white/55">No messages found.</td>
                  </tr>
                )}

                {!isLoadingMessages &&
                  filteredMessages.map((message) => (
                    <tr
                      key={message.id}
                      onClick={() => setActiveMessageId(message.id)}
                      className={`cursor-pointer border-t border-white/8 ${activeMessage?.id === message.id ? "bg-white/5" : "even:bg-[#10151c]"}`}
                    >
                      <td className="px-3 py-3 text-white/35"><Star className="h-4 w-4" /></td>
                      <td className="px-3 py-3 text-sm font-medium text-white/85">
                        {selectedProject?.client_name ?? "Client"}
                      </td>
                      <td className="px-3 py-3 text-sm text-white/75">
                        <span className="font-semibold text-white">{selectedProject?.title ?? "Project"}</span> - {message.body.slice(0, 70)}
                      </td>
                      <td className="px-3 py-3 text-sm text-white/55">{toRelativeHours(message.created_at)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-4 p-4 md:grid-cols-[1.2fr_1fr]">
            <div className="rounded-xl border border-white/10 bg-[#10151c] p-4">
              <h4 className="text-sm font-semibold text-white">Message Preview</h4>
              {!activeMessage && (
                <p className="mt-3 text-sm text-white/55">Select a message to preview details.</p>
              )}
              {activeMessage && (
                <>
                  <p className="mt-3 text-sm leading-relaxed text-white/85">{activeMessage.body}</p>
                  <p className="mt-3 text-xs text-white/45">{formatDateTime(activeMessage.created_at)}</p>
                </>
              )}
            </div>

            <form className="rounded-xl border border-white/10 bg-[#10151c] p-4" onSubmit={handleSend}>
              <h4 className="text-sm font-semibold text-white">Reply</h4>
              <textarea
                rows={5}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Type message..."
                className={`${inputClassName} mt-3 w-full`}
              />
              <button
                type="submit"
                disabled={!activeRequestId || !draft.trim() || isSending}
                className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#b7ff4a] px-4 py-2 text-[13px] font-medium text-black shadow-[0_8px_18px_rgba(183,255,74,0.2)] hover:bg-[#c4ff67] disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                {isSending ? "Sending" : "Send"}
              </button>
              <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-white/45"><Mail className="h-3 w-3" />Project: {selectedProject?.title ?? "None"}</p>
            </form>
          </div>
        </article>
      </section>
    </DashboardShell>
  );
};

export default EditorMessagesPage;

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Mail, Search, Send, Star } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { createRequestMessage, getRequestMessages, type RequestMessageRecord } from "@/lib/dashboardApi";
import { formatDateTime, toRelativeHours } from "./editorShared";
import { useEditorWorkspaceData } from "./useEditorWorkspaceData";

const EditorMessagesPage = () => {
  const { assignments, stats, error: loadError, accessToken } = useEditorWorkspaceData();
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
        <div className="header-support-font border border-[#d6b4b4] bg-[#e7d6d6] px-4 py-3 text-sm font-semibold text-[#8d3131]">
          {formError ?? loadError}
        </div>
      )}
      {formMessage && (
        <div className="header-support-font border border-[#9cc8b7] bg-[#e5f4ee] px-4 py-3 text-sm font-semibold text-[#1f7a5f]">
          {formMessage}
        </div>
      )}

      <section className="grid gap-4 xl:grid-cols-[320px_1fr]">
        <aside className="border border-[#cfd6de] bg-white shadow-[0_8px_14px_rgba(30,64,99,0.08)]">
          <div className="border-b border-[#dde4ec] p-4">
            <button
              type="button"
              className="header-support-font w-full border border-[#1f88e5] bg-[#1f88e5] px-3 py-2 text-xs font-bold uppercase tracking-[0.09em] text-white"
            >
              Compose
            </button>
          </div>

          <div className="border-b border-[#dde4ec] p-4">
            <p className="header-support-font text-xs font-bold uppercase tracking-[0.1em] text-[#4c6680]">Folders</p>
            <div className="mt-3 grid gap-2">
              <button type="button" className="header-support-font flex items-center justify-between border border-[#dce5ef] bg-[#f5f8fb] px-3 py-2 text-sm font-semibold text-[#32506a]">
                <span>Inbox</span>
                <span className="bg-[#1f88e5] px-1.5 py-0.5 text-[0.65rem] font-bold text-white">{messages.length}</span>
              </button>
              <button type="button" className="header-support-font flex items-center justify-between border border-[#dce5ef] bg-white px-3 py-2 text-sm font-semibold text-[#32506a]"><span>Sent</span></button>
              <button type="button" className="header-support-font flex items-center justify-between border border-[#dce5ef] bg-white px-3 py-2 text-sm font-semibold text-[#32506a]"><span>Drafts</span></button>
            </div>
          </div>

          <div className="p-4">
            <p className="header-support-font text-xs font-bold uppercase tracking-[0.1em] text-[#4c6680]">Labels</p>
            <div className="mt-3 grid gap-2">
              <p className="header-support-font inline-flex items-center gap-2 text-xs font-semibold text-[#46627a]"><span className="h-2.5 w-2.5 rounded-full bg-[#ef4444]" />Urgent</p>
              <p className="header-support-font inline-flex items-center gap-2 text-xs font-semibold text-[#46627a]"><span className="h-2.5 w-2.5 rounded-full bg-[#f59e0b]" />Pending reply</p>
              <p className="header-support-font inline-flex items-center gap-2 text-xs font-semibold text-[#46627a]"><span className="h-2.5 w-2.5 rounded-full bg-[#22c55e]" />Resolved</p>
            </div>
          </div>
        </aside>

        <article className="border border-[#cfd6de] bg-white shadow-[0_8px_14px_rgba(30,64,99,0.08)]">
          <header className="grid gap-3 border-b border-[#dde4ec] bg-[#f4f8fc] px-4 py-3 md:grid-cols-[1fr_auto_auto] md:items-center">
            <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f3446]">Inbox</h3>
            <select
              value={activeRequestId}
              onChange={(event) => setActiveRequestId(event.target.value)}
              className="header-support-font border border-[#c9d4de] bg-white px-3 py-2 text-xs font-semibold text-[#2d4a62]"
            >
              {assignments.length === 0 && <option value="">No assignments</option>}
              {assignments.map((assignment) => (
                <option key={assignment.id} value={assignment.id}>
                  {assignment.title}
                </option>
              ))}
            </select>
            <label className="header-support-font inline-flex items-center gap-2 border border-[#c9d4de] bg-white px-3 py-2 text-xs font-semibold text-[#46627a]">
              <Search className="h-3.5 w-3.5" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search mail"
                className="w-full border-0 bg-transparent p-0 text-xs font-semibold text-[#46627a] outline-none"
              />
            </label>
          </header>

          <div className="overflow-x-auto border-b border-[#e3e9ef]">
            <table className="w-full min-w-[760px] border-collapse">
              <thead className="bg-[#f8fafc]">
                <tr>
                  <th className="px-3 py-2" />
                  <th className="header-support-font px-3 py-2 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Sender</th>
                  <th className="header-support-font px-3 py-2 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Subject</th>
                  <th className="header-support-font px-3 py-2 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Time</th>
                </tr>
              </thead>
              <tbody>
                {isLoadingMessages && (
                  <tr>
                    <td colSpan={4} className="header-support-font px-3 py-4 text-center text-sm font-semibold text-[#5d7388]">Loading messages...</td>
                  </tr>
                )}

                {!isLoadingMessages && filteredMessages.length === 0 && (
                  <tr>
                    <td colSpan={4} className="header-support-font px-3 py-4 text-center text-sm font-semibold text-[#5d7388]">No messages found.</td>
                  </tr>
                )}

                {!isLoadingMessages &&
                  filteredMessages.map((message) => (
                    <tr
                      key={message.id}
                      onClick={() => setActiveMessageId(message.id)}
                      className={`cursor-pointer border-t border-[#e3e9ef] ${activeMessage?.id === message.id ? "bg-[#eef6ff]" : "even:bg-[#fbfdff]"}`}
                    >
                      <td className="px-3 py-3 text-[#9fb2c3]"><Star className="h-4 w-4" /></td>
                      <td className="header-support-font px-3 py-3 text-sm font-semibold text-[#2d4a62]">
                        {selectedProject?.client_name ?? "Client"}
                      </td>
                      <td className="header-support-font px-3 py-3 text-sm font-semibold text-[#35516a]">
                        <span className="font-extrabold text-[#243f57]">{selectedProject?.title ?? "Project"}</span> - {message.body.slice(0, 70)}
                      </td>
                      <td className="header-support-font px-3 py-3 text-sm font-semibold text-[#5c758a]">{toRelativeHours(message.created_at)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-4 p-4 md:grid-cols-[1.2fr_1fr]">
            <div className="border border-[#dde4ec] bg-[#f6f9fc] p-4">
              <h4 className="header-display-font text-sm font-semibold text-[#1f3446]">Message Preview</h4>
              {!activeMessage && (
                <p className="header-support-font mt-3 text-sm font-semibold text-[#5d7388]">Select a message to preview details.</p>
              )}
              {activeMessage && (
                <>
                  <p className="header-support-font mt-3 text-sm font-semibold leading-relaxed text-[#2f4b64]">{activeMessage.body}</p>
                  <p className="header-support-font mt-3 text-xs font-semibold text-[#6a8399]">{formatDateTime(activeMessage.created_at)}</p>
                </>
              )}
            </div>

            <form className="border border-[#dde4ec] bg-[#f6f9fc] p-4" onSubmit={handleSend}>
              <h4 className="header-display-font text-sm font-semibold text-[#1f3446]">Reply</h4>
              <textarea
                rows={5}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Type message..."
                className="header-support-font mt-3 w-full border border-[#c9d4de] bg-white px-3 py-2 text-sm font-semibold text-[#2f4b64] outline-none placeholder:text-[#90a3b5]"
              />
              <button
                type="submit"
                disabled={!activeRequestId || !draft.trim() || isSending}
                className="header-support-font mt-3 inline-flex items-center gap-2 border border-[#1f88e5] bg-[#1f88e5] px-3 py-2 text-xs font-bold uppercase tracking-[0.09em] text-white disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                {isSending ? "Sending" : "Send"}
              </button>
              <p className="header-support-font mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#688095]"><Mail className="h-3 w-3" />Project: {selectedProject?.title ?? "None"}</p>
            </form>
          </div>
        </article>
      </section>
    </DashboardShell>
  );
};

export default EditorMessagesPage;

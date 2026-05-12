import { FormEvent, useEffect, useState } from "react";
import { UploadCloud, Video } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import { createPayment, createRequestUpload, createVideoRequest, getRequestUploads, type RequestUploadRecord } from "@/lib/dashboardApi";
import { useClientDashboardData } from "./useClientDashboardData";

const ClientUploadFootagePage = () => {
  const { session } = useAuth();
  const { error: dashboardError, stats, requests, refresh } = useClientDashboardData();
  const [requestTitle, setRequestTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [targetFormat, setTargetFormat] = useState("");
  const [priority, setPriority] = useState<"low" | "normal" | "high">("normal");
  const [dueAt, setDueAt] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [fileType, setFileType] = useState("");
  const [fileSizeMb, setFileSizeMb] = useState("");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentProvider, setPaymentProvider] = useState("Manual");
  const [activeRequestId, setActiveRequestId] = useState<string>("");
  const [recentUploads, setRecentUploads] = useState<RequestUploadRecord[]>([]);
  const [isLoadingUploads, setIsLoadingUploads] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formMessage, setFormMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!activeRequestId && requests[0]?.id) {
      setActiveRequestId(requests[0].id);
    }
  }, [activeRequestId, requests]);

  useEffect(() => {
    const loadUploads = async () => {
      if (!session?.access_token || !activeRequestId) {
        return;
      }

      setIsLoadingUploads(true);

      try {
        const response = await getRequestUploads(session.access_token, activeRequestId);
        setRecentUploads(response.slice(0, 6));
      } catch (caughtError) {
        const message = caughtError instanceof Error ? caughtError.message : "Unable to load uploads";
        setFormError(message);
      } finally {
        setIsLoadingUploads(false);
      }
    };

    void loadUploads();
  }, [activeRequestId, session?.access_token]);

  const resetForm = () => {
    setRequestTitle("");
    setNotes("");
    setTargetFormat("");
    setPriority("normal");
    setDueAt("");
    setFileName("");
    setFileUrl("");
    setFileType("");
    setFileSizeMb("");
    setPaymentAmount("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!session?.access_token) {
      return;
    }

    setFormError(null);
    setFormMessage(null);
    setIsSubmitting(true);

    try {
      const requestResponse = await createVideoRequest(session.access_token, {
        title: requestTitle.trim(),
        description: notes.trim() || undefined,
        target_format: targetFormat.trim() || undefined,
        due_at: dueAt ? new Date(dueAt).toISOString() : undefined,
        priority,
      });

      const requestId = requestResponse.request.id;

      if (fileName.trim()) {
        await createRequestUpload(session.access_token, requestId, {
          file_name: fileName.trim(),
          file_url: fileUrl.trim() || undefined,
          file_type: fileType.trim() || undefined,
          file_size_bytes: fileSizeMb.trim() ? Math.round(Number(fileSizeMb) * 1024 * 1024) : undefined,
          processing_status: "uploaded",
        });
      }

      if (paymentAmount.trim()) {
        await createPayment(session.access_token, {
          request_id: requestId,
          amount_cents: Math.round(Number(paymentAmount) * 100),
          currency: "USD",
          provider: paymentProvider,
          note: "Payment created from upload workspace",
        });
      }

      await refresh();
      setActiveRequestId(requestId);
      setFormMessage("Request submitted successfully. Upload and payment records were saved.");
      resetForm();
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Could not submit request";
      setFormError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardShell
      role="client"
      title="Post Footage"
      subtitle="Upload source files for your editing team"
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

      <section className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <form className="border border-[#b8bcc1] bg-[#e8ebee] p-5 shadow-[0_8px_14px_rgba(0,0,0,0.07)]" onSubmit={handleSubmit}>
          <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f2f3d]">Upload New Footage</h3>

          <div className="mt-4 grid gap-3">
            <label className="header-support-font text-xs font-bold uppercase tracking-[0.09em] text-[#4f5864]" htmlFor="projectName">
              Project Name
            </label>
            <input
              id="projectName"
              type="text"
              value={requestTitle}
              onChange={(event) => setRequestTitle(event.target.value)}
              required
              placeholder="Spring launch hero video"
              className="header-support-font border border-[#b8bcc1] bg-[#eef2f6] px-3 py-2 text-sm font-semibold text-[#1f2f3d] outline-none placeholder:text-[#728493]"
            />

            <label className="header-support-font mt-2 text-xs font-bold uppercase tracking-[0.09em] text-[#4f5864]" htmlFor="notes">
              Notes for editor
            </label>
            <textarea
              id="notes"
              rows={4}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Preferred pacing, brand references, CTA direction"
              className="header-support-font border border-[#b8bcc1] bg-[#eef2f6] px-3 py-2 text-sm font-semibold text-[#1f2f3d] outline-none placeholder:text-[#728493]"
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="header-support-font text-xs font-bold uppercase tracking-[0.09em] text-[#4f5864]" htmlFor="targetFormat">
                  Target format
                </label>
                <input
                  id="targetFormat"
                  type="text"
                  value={targetFormat}
                  onChange={(event) => setTargetFormat(event.target.value)}
                  placeholder="16:9, 9:16, YouTube, Reels"
                  className="header-support-font mt-1 w-full border border-[#b8bcc1] bg-[#eef2f6] px-3 py-2 text-sm font-semibold text-[#1f2f3d] outline-none placeholder:text-[#728493]"
                />
              </div>

              <div>
                <label className="header-support-font text-xs font-bold uppercase tracking-[0.09em] text-[#4f5864]" htmlFor="dueAt">
                  Due date
                </label>
                <input
                  id="dueAt"
                  type="datetime-local"
                  value={dueAt}
                  onChange={(event) => setDueAt(event.target.value)}
                  className="header-support-font mt-1 w-full border border-[#b8bcc1] bg-[#eef2f6] px-3 py-2 text-sm font-semibold text-[#1f2f3d] outline-none"
                />
              </div>

              <div>
                <label className="header-support-font text-xs font-bold uppercase tracking-[0.09em] text-[#4f5864]" htmlFor="priority">
                  Priority
                </label>
                <select
                  id="priority"
                  value={priority}
                  onChange={(event) => setPriority(event.target.value as "low" | "normal" | "high")}
                  className="header-support-font mt-1 w-full border border-[#b8bcc1] bg-[#eef2f6] px-3 py-2 text-sm font-semibold text-[#1f2f3d]"
                >
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div>
                <label className="header-support-font text-xs font-bold uppercase tracking-[0.09em] text-[#4f5864]" htmlFor="paymentAmount">
                  Payment amount (USD)
                </label>
                <input
                  id="paymentAmount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={paymentAmount}
                  onChange={(event) => setPaymentAmount(event.target.value)}
                  placeholder="Optional"
                  className="header-support-font mt-1 w-full border border-[#b8bcc1] bg-[#eef2f6] px-3 py-2 text-sm font-semibold text-[#1f2f3d]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="header-support-font text-xs font-bold uppercase tracking-[0.09em] text-[#4f5864]" htmlFor="paymentProvider">
                  Payment provider
                </label>
                <input
                  id="paymentProvider"
                  type="text"
                  value={paymentProvider}
                  onChange={(event) => setPaymentProvider(event.target.value)}
                  className="header-support-font mt-1 w-full border border-[#b8bcc1] bg-[#eef2f6] px-3 py-2 text-sm font-semibold text-[#1f2f3d]"
                />
              </div>
            </div>

            <div className="mt-2 border border-dashed border-[#9fa4aa] bg-[#eef2f6] px-4 py-8 text-center">
              <UploadCloud className="mx-auto h-8 w-8 text-[#2f6f91]" />
              <p className="header-support-font mt-2 text-sm font-semibold text-[#2b4358]">Attach upload metadata for this request</p>
              <p className="header-support-font mt-1 text-xs font-semibold text-[#60798c]">You can connect cloud links while integrating storage delivery.</p>

              <div className="mt-4 grid gap-3 text-left sm:grid-cols-2">
                <div>
                  <label className="header-support-font text-xs font-bold uppercase tracking-[0.09em] text-[#4f5864]" htmlFor="fileName">
                    File name
                  </label>
                  <input
                    id="fileName"
                    type="text"
                    value={fileName}
                    onChange={(event) => setFileName(event.target.value)}
                    placeholder="footage_intro_v1.mp4"
                    className="header-support-font mt-1 w-full border border-[#b8bcc1] bg-white px-3 py-2 text-sm font-semibold text-[#1f2f3d]"
                  />
                </div>
                <div>
                  <label className="header-support-font text-xs font-bold uppercase tracking-[0.09em] text-[#4f5864]" htmlFor="fileType">
                    File type
                  </label>
                  <input
                    id="fileType"
                    type="text"
                    value={fileType}
                    onChange={(event) => setFileType(event.target.value)}
                    placeholder="video/mp4"
                    className="header-support-font mt-1 w-full border border-[#b8bcc1] bg-white px-3 py-2 text-sm font-semibold text-[#1f2f3d]"
                  />
                </div>
                <div>
                  <label className="header-support-font text-xs font-bold uppercase tracking-[0.09em] text-[#4f5864]" htmlFor="fileUrl">
                    File URL
                  </label>
                  <input
                    id="fileUrl"
                    type="url"
                    value={fileUrl}
                    onChange={(event) => setFileUrl(event.target.value)}
                    placeholder="https://..."
                    className="header-support-font mt-1 w-full border border-[#b8bcc1] bg-white px-3 py-2 text-sm font-semibold text-[#1f2f3d]"
                  />
                </div>
                <div>
                  <label className="header-support-font text-xs font-bold uppercase tracking-[0.09em] text-[#4f5864]" htmlFor="fileSizeMb">
                    Size (MB)
                  </label>
                  <input
                    id="fileSizeMb"
                    type="number"
                    min="0"
                    step="0.1"
                    value={fileSizeMb}
                    onChange={(event) => setFileSizeMb(event.target.value)}
                    placeholder="Optional"
                    className="header-support-font mt-1 w-full border border-[#b8bcc1] bg-white px-3 py-2 text-sm font-semibold text-[#1f2f3d]"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !requestTitle.trim()}
              className="header-support-font mt-2 w-fit border border-[#16a375] bg-[linear-gradient(135deg,#22C55E_0%,#10B981_100%)] px-4 py-2 text-xs font-bold uppercase tracking-[0.09em] text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Submitting..." : "Submit Footage"}
            </button>
          </div>
        </form>

        <article className="border border-[#b8bcc1] bg-[#e8ebee] p-5 shadow-[0_8px_14px_rgba(0,0,0,0.07)]">
          <h3 className="header-display-font text-[1.05rem] font-semibold text-[#1f2f3d]">Recent Uploads</h3>

          <div className="mt-3">
            <label className="header-support-font text-xs font-bold uppercase tracking-[0.09em] text-[#4f5864]">Request</label>
            <select
              value={activeRequestId}
              onChange={(event) => setActiveRequestId(event.target.value)}
              className="header-support-font mt-1 w-full border border-[#b8bcc1] bg-[#eef2f6] px-3 py-2 text-sm font-semibold text-[#1f2f3d]"
            >
              {requests.length === 0 && <option value="">No requests</option>}
              {requests.map((request) => (
                <option key={request.id} value={request.id}>
                  {request.title}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4 grid gap-3">
            {isLoadingUploads && (
              <p className="header-support-font border border-[#c4cad1] bg-[#eef2f6] px-4 py-3 text-sm font-semibold text-[#4f5864]">
                Loading uploads...
              </p>
            )}

            {!isLoadingUploads && recentUploads.length === 0 && (
              <p className="header-support-font border border-[#c4cad1] bg-[#eef2f6] px-4 py-3 text-sm font-semibold text-[#4f5864]">
                No uploads yet for this request.
              </p>
            )}

            {recentUploads.map((upload) => (
              <div key={upload.id} className="border border-[#c4cad1] bg-[#eef2f6] px-4 py-3">
                <div className="mb-2 flex items-center gap-2 text-[#2f6f91]">
                  <Video className="h-4 w-4" />
                  <p className="header-support-font text-xs font-bold uppercase tracking-[0.09em]">{upload.id.slice(0, 8)}</p>
                </div>
                <p className="header-support-font text-sm font-semibold text-[#223748]">{upload.file_name}</p>
                <p className="header-support-font mt-1 text-xs font-semibold text-[#60798c]">{upload.file_type ?? "Unknown file type"}</p>
                <p className="header-support-font mt-1 text-xs font-semibold text-[#4f5864]">{new Date(upload.created_at).toLocaleString()}</p>
                <span className="header-support-font mt-2 inline-flex bg-[#eaf6ff] px-2 py-1 text-[0.64rem] font-bold uppercase tracking-[0.08em] text-[#2f6f91]">
                  {upload.processing_status}
                </span>
              </div>
            ))}
          </div>
        </article>
      </section>
    </DashboardShell>
  );
};

export default ClientUploadFootagePage;

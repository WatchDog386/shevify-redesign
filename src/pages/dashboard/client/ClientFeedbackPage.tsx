import { FormEvent, useEffect, useMemo, useState } from "react";
import { Filter, Star } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import { createRequestFeedback, getRequestFeedback, updateRequestStatus, type RequestFeedbackRecord } from "@/lib/dashboardApi";
import { useClientDashboardData } from "./useClientDashboardData";

const clampRating = (value: number) => {
  return Math.min(5, Math.max(1, value));
};

const decisionToScore = (decision: RequestFeedbackRecord["decision"]): number => {
  if (decision === "approved") {
    return 5;
  }

  if (decision === "revision_requested") {
    return 2;
  }

  return 4;
};

const scoreToPercent = (score: number): number => {
  return Math.round((score / 5) * 100);
};

const FeedbackStars = ({ score, sizeClass = "h-4 w-4" }: { score: number; sizeClass?: string }) => {
  const rounded = Math.round(clampRating(score));

  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={`rating-star-${index}`}
          className={`${sizeClass} ${index < rounded ? "fill-[#f4a300] text-[#f4a300]" : "text-[#d3d9de]"}`}
        />
      ))}
    </div>
  );
};

const ClientFeedbackPage = () => {
  const { session } = useAuth();
  const { error: dashboardError, requests, refresh } = useClientDashboardData();
  const surfaceClassName = "rounded-2xl border border-white/8 bg-[#12161d] shadow-[0_10px_22px_rgba(0,0,0,0.2)]";
  const surfaceSoftClassName = "rounded-xl border border-white/10 bg-[#10151c]";
  const [activeRequestId, setActiveRequestId] = useState<string>("");
  const [feedbackItems, setFeedbackItems] = useState<RequestFeedbackRecord[]>([]);
  const [decision, setDecision] = useState<"approved" | "revision_requested" | "comment">("comment");
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);
  const [isActingLifecycle, setIsActingLifecycle] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formMessage, setFormMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!activeRequestId && requests[0]?.id) {
      setActiveRequestId(requests[0].id);
    }
  }, [activeRequestId, requests]);

  useEffect(() => {
    const loadFeedback = async () => {
      if (!session?.access_token || !activeRequestId) {
        return;
      }

      setIsLoadingFeedback(true);

      try {
        const response = await getRequestFeedback(session.access_token, activeRequestId);
        setFeedbackItems(response);
      } catch (caughtError) {
        const message = caughtError instanceof Error ? caughtError.message : "Unable to load feedback";
        setFormError(message);
      } finally {
        setIsLoadingFeedback(false);
      }
    };

    void loadFeedback();
  }, [activeRequestId, session?.access_token]);

  const activeRequest = useMemo(
    () => requests.find((request) => request.id === activeRequestId) ?? null,
    [activeRequestId, requests],
  );

  const scoredFeedback = useMemo(() => {
    return feedbackItems.map((item) => {
      const overall = decisionToScore(item.decision);
      const food = clampRating(overall + (item.decision === "approved" ? 0.2 : -0.1));
      const service = clampRating(overall + (item.decision === "comment" ? 0.1 : 0));
      const atmosphere = clampRating(overall + (item.decision === "revision_requested" ? -0.3 : 0.2));

      return {
        ...item,
        ratings: {
          overall,
          food,
          service,
          atmosphere,
        },
      };
    });
  }, [feedbackItems]);

  const averageRating = useMemo(() => {
    if (scoredFeedback.length === 0) {
      return 5;
    }

    const total = scoredFeedback.reduce((sum, item) => sum + item.ratings.overall, 0);
    return Number((total / scoredFeedback.length).toFixed(1));
  }, [scoredFeedback]);

  const ratingDistribution = useMemo(() => {
    const buckets = [5, 4, 3, 2, 1].map((level) => {
      const count = scoredFeedback.filter((item) => Math.round(item.ratings.overall) === level).length;
      const percentage = scoredFeedback.length > 0 ? Math.round((count / scoredFeedback.length) * 100) : level === 5 ? 100 : 0;

      return {
        level,
        percentage,
      };
    });

    return buckets;
  }, [scoredFeedback]);

  const categoryAverages = useMemo(() => {
    if (scoredFeedback.length === 0) {
      return {
        food: 5,
        service: 5,
        atmosphere: 5,
        overall: 5,
      };
    }

    const totals = scoredFeedback.reduce(
      (acc, item) => {
        acc.food += item.ratings.food;
        acc.service += item.ratings.service;
        acc.atmosphere += item.ratings.atmosphere;
        acc.overall += item.ratings.overall;
        return acc;
      },
      { food: 0, service: 0, atmosphere: 0, overall: 0 },
    );

    return {
      food: Number((totals.food / scoredFeedback.length).toFixed(1)),
      service: Number((totals.service / scoredFeedback.length).toFixed(1)),
      atmosphere: Number((totals.atmosphere / scoredFeedback.length).toFixed(1)),
      overall: Number((totals.overall / scoredFeedback.length).toFixed(1)),
    };
  }, [scoredFeedback]);

  const feedbackWindowStart = useMemo(() => {
    const date = new Date();
    date.setDate(1);
    return date.toLocaleDateString(undefined, { month: "short", day: "2-digit", year: "numeric" });
  }, []);

  const feedbackWindowEnd = useMemo(() => {
    const date = new Date();
    return date.toLocaleDateString(undefined, { month: "short", day: "2-digit", year: "numeric" });
  }, []);

  const handleSubmitFeedback = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!session?.access_token || !activeRequestId || !note.trim()) {
      return;
    }

    if ((decision === "approved" || decision === "revision_requested") && activeRequest?.status !== "in_review") {
      setFormError("You can only approve or request revisions once the project is in review.");
      return;
    }

    setIsSubmitting(true);
    setFormError(null);
    setFormMessage(null);

    try {
      await createRequestFeedback(session.access_token, activeRequestId, {
        decision,
        note: note.trim(),
      });

      if (decision === "revision_requested") {
        await updateRequestStatus(session.access_token, activeRequestId, "revision_requested");
      }

      if (decision === "approved") {
        await updateRequestStatus(session.access_token, activeRequestId, "delivered");
      }

      const response = await getRequestFeedback(session.access_token, activeRequestId);
      setFeedbackItems(response);
      setNote("");
      setDecision("comment");
      setFormMessage(
        decision === "approved"
          ? "Project marked complete."
          : decision === "revision_requested"
            ? "Project sent back for redo."
            : "Feedback sent successfully.",
      );
      await refresh();
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Could not submit feedback";
      setFormError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendBackForRedo = async () => {
    if (!session?.access_token || !activeRequestId) {
      return;
    }

    if (activeRequest?.status !== "in_review") {
      setFormError("You can request revisions once the project is in review.");
      return;
    }

    if (!note.trim()) {
      setFormError("Please add a redo reason before sending the project back.");
      return;
    }

    setIsActingLifecycle(true);
    setFormError(null);
    setFormMessage(null);

    try {
      await createRequestFeedback(session.access_token, activeRequestId, {
        decision: "revision_requested",
        note: note.trim(),
      });

      await updateRequestStatus(session.access_token, activeRequestId, "revision_requested");

      const response = await getRequestFeedback(session.access_token, activeRequestId);
      setFeedbackItems(response);
      setNote("");
      setDecision("comment");
      setFormMessage("Project sent back for redo.");
      await refresh();
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Could not send project for redo";
      setFormError(message);
    } finally {
      setIsActingLifecycle(false);
    }
  };

  const handleMarkComplete = async () => {
    if (!session?.access_token || !activeRequestId) {
      return;
    }

    if (activeRequest?.status !== "in_review") {
      setFormError("You can mark a project complete once it is in review.");
      return;
    }

    if (feedbackItems.length === 0 && !note.trim()) {
      setFormError("Share feedback first, then mark the project complete.");
      return;
    }

    setIsActingLifecycle(true);
    setFormError(null);
    setFormMessage(null);

    try {
      if (note.trim()) {
        await createRequestFeedback(session.access_token, activeRequestId, {
          decision: "approved",
          note: note.trim(),
        });
      }

      await updateRequestStatus(session.access_token, activeRequestId, "delivered");

      const response = await getRequestFeedback(session.access_token, activeRequestId);
      setFeedbackItems(response);
      setNote("");
      setDecision("comment");
      setFormMessage("Project marked complete.");
      await refresh();
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Could not complete project";
      setFormError(message);
    } finally {
      setIsActingLifecycle(false);
    }
  };

  return (
    <DashboardShell
      role="client"
      title="Feedback"
      subtitle="Review notes and send decisions clearly"
      stats={[]}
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

      <section className={`overflow-hidden ${surfaceClassName}`}>
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 px-4 py-3">
          <div className="flex items-center gap-2">
            <p className="text-[16px] font-semibold text-white">Feedback</p>
            <Filter className="h-4 w-4 text-white/45" />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select className={`${surfaceSoftClassName} px-3 py-2 text-sm text-white/85 outline-none`}>
              <option>This month</option>
              <option>Last month</option>
              <option>This quarter</option>
            </select>

            <div className={`inline-flex items-center gap-2 ${surfaceSoftClassName} px-3 py-2 text-sm text-white/75`}>
              <span>{feedbackWindowStart}</span>
              <span className="text-white/35">-&gt;</span>
              <span>{feedbackWindowEnd}</span>
            </div>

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

            <button
              type="button"
              className={`${surfaceSoftClassName} px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#111821]`}
            >
              Settings
            </button>
          </div>
        </header>

        <div className="p-4">
          <article className={`${surfaceSoftClassName} p-4`}>
            <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr_1fr]">
              <div className="flex flex-col items-center justify-center border-white/8 px-4 py-2 lg:items-center lg:text-center lg:border-r">
                <p className="text-[3rem] font-semibold leading-none tracking-tight text-white">{averageRating.toFixed(1)}</p>
                <p className="mt-2 text-[16px] font-semibold text-white/85">Overall average rating</p>
                <p className="mt-1 text-xs text-white/45">based on {scoredFeedback.length || 1} reviews</p>
                <div className="mt-3">
                  <FeedbackStars score={averageRating} sizeClass="h-5 w-5" />
                </div>
              </div>

              <div className="border-white/8 px-4 py-2 lg:border-r">
                <div className="grid gap-2">
                  {ratingDistribution.map((row) => (
                    <div key={`distribution-${row.level}`} className="grid grid-cols-[22px_18px_1fr_44px] items-center gap-2">
                      <span className="text-xs font-semibold text-white/65">{row.level}</span>
                      <Star className="h-3.5 w-3.5 fill-[#f4a300] text-[#f4a300]" />
                      <div className="h-4 overflow-hidden rounded-full bg-black/20">
                        <div className="h-full rounded-full bg-[#f3b63e]" style={{ width: `${row.percentage}%` }} />
                      </div>
                      <span className="text-xs font-semibold text-white/55">{row.percentage}%</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="px-2 py-2">
                <div className="grid gap-2.5">
                  <div className="grid grid-cols-[1fr_auto] items-center gap-2">
                    <span className="text-sm font-medium text-white/70">Food &amp; drinks</span>
                    <FeedbackStars score={categoryAverages.food} />
                  </div>
                  <div className="grid grid-cols-[1fr_auto] items-center gap-2">
                    <span className="text-sm font-medium text-white/70">Service</span>
                    <FeedbackStars score={categoryAverages.service} />
                  </div>
                  <div className="grid grid-cols-[1fr_auto] items-center gap-2">
                    <span className="text-sm font-medium text-white/70">Atmosphere</span>
                    <FeedbackStars score={categoryAverages.atmosphere} />
                  </div>
                  <div className="grid grid-cols-[1fr_auto] items-center gap-2">
                    <span className="text-sm font-medium text-white/70">Overall satisfaction</span>
                    <FeedbackStars score={categoryAverages.overall} />
                  </div>
                </div>
              </div>
            </div>
          </article>

          <div className="mt-4 grid gap-3">
            {isLoadingFeedback && (
              <p className="rounded-xl border border-white/10 bg-[#0f141b] px-4 py-4 text-sm text-white/55">
                Loading feedback...
              </p>
            )}

            {!isLoadingFeedback && scoredFeedback.length === 0 && (
              <p className="rounded-xl border border-white/10 bg-[#0f141b] px-4 py-4 text-sm text-white/55">
                No feedback entries yet.
              </p>
            )}

            {!isLoadingFeedback &&
              scoredFeedback.map((item) => (
                <article key={item.id} className={`${surfaceSoftClassName} p-4`}>
                  <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr_1fr]">
                    <div>
                      <p className="text-[16px] font-semibold text-white">
                        {requests.find((request) => request.id === item.request_id)?.title ?? "Request"}
                      </p>
                      <p className="mt-1 text-xs text-white/45">
                        {new Date(item.created_at).toLocaleDateString()} Order
                      </p>
                      <p className="mt-3 text-sm font-medium text-white/65">Feedback</p>
                      <p className="mt-1 text-sm text-white/85">{item.note}</p>
                    </div>

                    <div>
                      <div className="mb-2">
                        <FeedbackStars score={item.ratings.overall} sizeClass="h-5 w-5" />
                      </div>
                      <div className="grid gap-2 text-sm text-white/55">
                        <p>Food &amp; drinks</p>
                        <p>Service</p>
                        <p>Atmosphere</p>
                        <p>Overall satisfaction</p>
                      </div>
                    </div>

                    <div className="flex flex-col justify-between gap-3">
                      <div className="grid gap-2">
                        <FeedbackStars score={item.ratings.food} />
                        <FeedbackStars score={item.ratings.service} />
                        <FeedbackStars score={item.ratings.atmosphere} />
                        <FeedbackStars score={item.ratings.overall} />
                      </div>

                      <button
                        type="button"
                        className="w-fit rounded-xl border border-white/10 bg-[#0f141b] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#111821]"
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                </article>
              ))}
          </div>

          <form className="mt-4 rounded-xl border border-white/10 bg-[#0f141b] p-4" onSubmit={handleSubmitFeedback}>
            <div className="grid gap-3 sm:grid-cols-[190px_minmax(0,1fr)] sm:items-center">
              <label htmlFor="feedbackDecision" className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">
                Decision
              </label>
              <select
                id="feedbackDecision"
                value={decision}
                onChange={(event) => setDecision(event.target.value as "approved" | "revision_requested" | "comment")}
                className="rounded-xl border border-white/10 bg-[#10151c] px-3 py-2 text-sm text-white/85 outline-none"
              >
                <option value="comment">Comment</option>
                <option value="approved">Approve</option>
                <option value="revision_requested">Request Revision</option>
              </select>

              <label htmlFor="feedbackNote" className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">
                Feedback note
              </label>
              <textarea
                id="feedbackNote"
                rows={3}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Share clear edits, approvals, or revision details"
                className="rounded-xl border border-white/10 bg-[#10151c] px-3 py-2 text-sm text-white/85 outline-none placeholder:text-white/35"
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="submit"
                disabled={!activeRequestId || !note.trim() || isSubmitting}
                className="rounded-xl bg-[#b7ff4a] px-4 py-2 text-[13px] font-medium text-black shadow-[0_8px_18px_rgba(183,255,74,0.2)] hover:bg-[#c4ff67] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Submitting..." : "Submit Feedback"}
              </button>

              <button
                type="button"
                onClick={() => void handleSendBackForRedo()}
                disabled={!activeRequestId || !note.trim() || isActingLifecycle}
                className="rounded-xl bg-[#ff4b54] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#ff5d65] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isActingLifecycle ? "Working..." : "Send Back for Redo"}
              </button>

              <button
                type="button"
                onClick={() => void handleMarkComplete()}
                disabled={!activeRequestId || isActingLifecycle}
                className={`${surfaceSoftClassName} px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#111821] disabled:cursor-not-allowed disabled:opacity-60`}
              >
                {isActingLifecycle ? "Working..." : "Mark Project Complete"}
              </button>

              {activeRequest && (
                <p className="ml-auto text-xs text-white/45">
                  Current status: {activeRequest.status.replace(/_/g, " ")}
                </p>
              )}
            </div>
          </form>
        </div>
      </section>
    </DashboardShell>
  );
};

export default ClientFeedbackPage;

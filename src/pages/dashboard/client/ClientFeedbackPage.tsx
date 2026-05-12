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

    setIsSubmitting(true);
    setFormError(null);
    setFormMessage(null);

    try {
      await createRequestFeedback(session.access_token, activeRequestId, {
        decision,
        note: note.trim(),
      });

      const response = await getRequestFeedback(session.access_token, activeRequestId);
      setFeedbackItems(response);
      setNote("");
      setDecision("comment");
      setFormMessage("Feedback sent successfully.");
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
        <div className="header-support-font border border-[#d6b4b4] bg-[#e7d6d6] px-4 py-3 text-sm font-semibold text-[#8d3131]">
          {formError ?? dashboardError}
        </div>
      )}
      {formMessage && (
        <div className="header-support-font border border-[#9cc8b7] bg-[#e5f4ee] px-4 py-3 text-sm font-semibold text-[#1f7a5f]">
          {formMessage}
        </div>
      )}

      <section className="border border-[#d5dbe1] bg-[#f2f3f5] shadow-[0_8px_16px_rgba(0,0,0,0.08)]">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d8dde3] bg-[#f8f9fa] px-4 py-3">
          <div className="flex items-center gap-2">
            <p className="header-display-font text-[1.02rem] font-semibold text-[#37424d]">Feedback</p>
            <Filter className="h-4 w-4 text-[#7f8b97]" />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select className="header-support-font border border-[#ccd4dc] bg-white px-3 py-1.5 text-xs font-semibold text-[#5b6670]">
              <option>This month</option>
              <option>Last month</option>
              <option>This quarter</option>
            </select>

            <div className="header-support-font inline-flex items-center gap-2 border border-[#ccd4dc] bg-white px-3 py-1.5 text-xs font-semibold text-[#5b6670]">
              <span>{feedbackWindowStart}</span>
              <span className="text-[#9ba6b2]">-&gt;</span>
              <span>{feedbackWindowEnd}</span>
            </div>

            <select
              value={activeRequestId}
              onChange={(event) => setActiveRequestId(event.target.value)}
              className="header-support-font border border-[#ccd4dc] bg-white px-3 py-1.5 text-xs font-semibold text-[#5b6670]"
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
              className="header-support-font border border-[#52b9e8] bg-white px-4 py-1.5 text-xs font-semibold text-[#2ea8df]"
            >
              Settings
            </button>
          </div>
        </header>

        <div className="p-4">
          <article className="border border-[#dde2e7] bg-[#f6f7f8] p-4">
            <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr_1fr]">
              <div className="flex flex-col items-center justify-center border-r border-[#e2e6ea] px-4 py-2 lg:items-center lg:text-center">
                <p className="header-display-font text-[3rem] font-semibold leading-none text-[#3f4953]">{averageRating.toFixed(1)}</p>
                <p className="header-support-font mt-2 text-[1.35rem] font-semibold text-[#5a636c]">Overall average rating</p>
                <p className="header-support-font mt-1 text-xs font-semibold text-[#8d97a1]">based on {scoredFeedback.length || 1} reviews</p>
                <div className="mt-3">
                  <FeedbackStars score={averageRating} sizeClass="h-5 w-5" />
                </div>
              </div>

              <div className="border-r border-[#e2e6ea] px-4 py-2">
                <div className="grid gap-2">
                  {ratingDistribution.map((row) => (
                    <div key={`distribution-${row.level}`} className="grid grid-cols-[22px_18px_1fr_44px] items-center gap-2">
                      <span className="header-support-font text-xs font-semibold text-[#6d7883]">{row.level}</span>
                      <Star className="h-3.5 w-3.5 fill-[#f4a300] text-[#f4a300]" />
                      <div className="h-4 border border-[#d8dfe6] bg-white">
                        <div className="h-full bg-[#f3b63e]" style={{ width: `${row.percentage}%` }} />
                      </div>
                      <span className="header-support-font text-xs font-semibold text-[#78838f]">{row.percentage}%</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="px-2 py-2">
                <div className="grid gap-2.5">
                  <div className="grid grid-cols-[1fr_auto] items-center gap-2">
                    <span className="header-support-font text-sm font-semibold text-[#67727d]">Food &amp; drinks</span>
                    <FeedbackStars score={categoryAverages.food} />
                  </div>
                  <div className="grid grid-cols-[1fr_auto] items-center gap-2">
                    <span className="header-support-font text-sm font-semibold text-[#67727d]">Service</span>
                    <FeedbackStars score={categoryAverages.service} />
                  </div>
                  <div className="grid grid-cols-[1fr_auto] items-center gap-2">
                    <span className="header-support-font text-sm font-semibold text-[#67727d]">Atmosphere</span>
                    <FeedbackStars score={categoryAverages.atmosphere} />
                  </div>
                  <div className="grid grid-cols-[1fr_auto] items-center gap-2">
                    <span className="header-support-font text-sm font-semibold text-[#67727d]">Overall satisfaction</span>
                    <FeedbackStars score={categoryAverages.overall} />
                  </div>
                </div>
              </div>
            </div>
          </article>

          <div className="mt-4 grid gap-3">
            {isLoadingFeedback && (
              <p className="header-support-font border border-[#d8dde3] bg-white px-4 py-4 text-sm font-semibold text-[#6b7581]">
                Loading feedback...
              </p>
            )}

            {!isLoadingFeedback && scoredFeedback.length === 0 && (
              <p className="header-support-font border border-[#d8dde3] bg-white px-4 py-4 text-sm font-semibold text-[#6b7581]">
                No feedback entries yet.
              </p>
            )}

            {!isLoadingFeedback &&
              scoredFeedback.map((item) => (
                <article key={item.id} className="border border-[#d8dde3] bg-[#f6f7f8] p-4">
                  <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr_1fr]">
                    <div>
                      <p className="header-display-font text-[1.05rem] font-semibold text-[#26a1d8]">
                        {requests.find((request) => request.id === item.request_id)?.title ?? "Request"}
                      </p>
                      <p className="header-support-font mt-1 text-xs font-semibold text-[#9da6af]">
                        {new Date(item.created_at).toLocaleDateString()} Order
                      </p>
                      <p className="header-support-font mt-3 text-sm font-semibold text-[#616b76]">Feedback</p>
                      <p className="header-support-font mt-1 text-sm font-semibold text-[#48535f]">{item.note}</p>
                    </div>

                    <div>
                      <div className="mb-2">
                        <FeedbackStars score={item.ratings.overall} sizeClass="h-5 w-5" />
                      </div>
                      <div className="header-support-font grid gap-2 text-sm font-semibold text-[#6a7480]">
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
                        className="header-support-font w-fit border border-[#b6bdc6] bg-[#eceff2] px-6 py-1.5 text-xs font-semibold text-[#58616d]"
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                </article>
              ))}
          </div>

          <form className="mt-4 border border-[#d8dde3] bg-white p-4" onSubmit={handleSubmitFeedback}>
            <div className="grid gap-3 sm:grid-cols-[190px_minmax(0,1fr)] sm:items-center">
              <label htmlFor="feedbackDecision" className="header-support-font text-xs font-bold uppercase tracking-[0.09em] text-[#4f5864]">
                Decision
              </label>
              <select
                id="feedbackDecision"
                value={decision}
                onChange={(event) => setDecision(event.target.value as "approved" | "revision_requested" | "comment")}
                className="header-support-font border border-[#ccd4dc] bg-white px-3 py-2 text-sm font-semibold text-[#1f2f3d]"
              >
                <option value="comment">Comment</option>
                <option value="approved">Approve</option>
                <option value="revision_requested">Request Revision</option>
              </select>

              <label htmlFor="feedbackNote" className="header-support-font text-xs font-bold uppercase tracking-[0.09em] text-[#4f5864]">
                Feedback note
              </label>
              <textarea
                id="feedbackNote"
                rows={3}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Share clear edits, approvals, or revision details"
                className="header-support-font border border-[#ccd4dc] bg-white px-3 py-2 text-sm font-semibold text-[#1f2f3d] outline-none placeholder:text-[#728493]"
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="submit"
                disabled={!activeRequestId || !note.trim() || isSubmitting}
                className="header-support-font border border-[#16a375] bg-[linear-gradient(135deg,#22C55E_0%,#10B981_100%)] px-3 py-2 text-xs font-bold uppercase tracking-[0.09em] text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Submitting..." : "Submit Feedback"}
              </button>

              <button
                type="button"
                onClick={() => void handleSendBackForRedo()}
                disabled={!activeRequestId || !note.trim() || isActingLifecycle}
                className="header-support-font border border-[#c53a48] bg-[#d24a58] px-3 py-2 text-xs font-bold uppercase tracking-[0.09em] text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isActingLifecycle ? "Working..." : "Send Back for Redo"}
              </button>

              <button
                type="button"
                onClick={() => void handleMarkComplete()}
                disabled={!activeRequestId || isActingLifecycle}
                className="header-support-font border border-[#16a375] bg-[#179d72] px-3 py-2 text-xs font-bold uppercase tracking-[0.09em] text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isActingLifecycle ? "Working..." : "Mark Project Complete"}
              </button>

              {activeRequest && (
                <p className="header-support-font ml-auto text-xs font-semibold text-[#6f7a86]">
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

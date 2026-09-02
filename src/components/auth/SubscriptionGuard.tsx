import { ReactNode, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { CreditCard, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getSubscriptionPlan } from "@/lib/subscriptionPlans";
import { formatUsd, getBillingCycleLabel } from "@/lib/subscriptionPlans";

interface SubscriptionGuardProps {
  children: ReactNode;
  /**
   * Optional override: when provided, the guard treats the supplied
   * `hasAccess` value as the source of truth instead of reading the
   * profile from context.
   */
  hasAccess?: boolean;
  /**
   * When true, shows a "preview" version of the page (used by the
   * subscription page itself) so that non-subscribed clients see the
   * locked UI rather than a blank screen.
   */
  isPreview?: boolean;
}

const LockedOverlay = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();

  const planId = profile?.subscriptionPlanId;
  const plan = planId ? getSubscriptionPlan(planId) : undefined;
  const billingCycle = profile?.subscriptionBillingCycle;
  const amount =
    typeof profile?.subscriptionAmountCents === "number"
      ? profile.subscriptionAmountCents / 100
      : null;

  return (
    <div className="shevify-sans relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(183,255,74,0.18),transparent_30%),radial-gradient(circle_at_top_right,rgba(126,58,242,0.22),transparent_24%),linear-gradient(180deg,#0b1018_0%,#090f1c_100%)] px-4 py-10 text-white sm:px-6">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.0)_0%,rgba(0,0,0,0.45)_100%)]" />
      <div className="relative z-10 mx-auto w-full max-w-[720px] rounded-3xl border border-white/10 bg-white/5 p-8 shadow-[0_18px_38px_rgba(0,0,0,0.4)] backdrop-blur">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#b7ff4a] text-black shadow-[0_8px_18px_rgba(183,255,74,0.18)]">
            <Lock className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-white/55">Subscription required</p>
            <h1 className="mt-1 text-[26px] font-semibold leading-tight tracking-tight text-white sm:text-[30px]">
              Activate your subscription to unlock the dashboard
            </h1>
          </div>
        </div>

        <p className="mt-4 text-[14px] leading-relaxed text-white/72 sm:text-[15px]">
          Your account is created, but the full client workspace stays locked until your
          subscription payment is confirmed. Editors and reviewers have access automatically
          because they are part of the Shevify team.
        </p>

        {plan && (
          <div className="mt-6 rounded-2xl border border-white/10 bg-black/30 p-4">
            <p className="text-[11px] uppercase tracking-[0.12em] text-white/45">Selected package</p>
            <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[18px] font-semibold text-white">{plan.name}</p>
                <p className="text-[12px] text-white/60">
                  {billingCycle ? getBillingCycleLabel(billingCycle) : "Yearly"} billing
                </p>
              </div>
              {amount !== null && (
                <div className="text-right">
                  <p className="text-[20px] font-bold text-[#b7ff4a]">{formatUsd(amount)}</p>
                  <p className="text-[11px] text-white/45">Already on file</p>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => navigate("/dashboard/client/subscription")}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#b7ff4a_0%,#d8ff86_100%)] px-5 py-3.5 text-sm font-semibold text-black shadow-[0_14px_24px_rgba(183,255,74,0.18)] transition-transform hover:-translate-y-0.5"
          >
            <CreditCard className="h-4 w-4" />
            Continue to subscription checkout
          </button>
          <button
            type="button"
            onClick={() => navigate("/pricing")}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
          >
            <Sparkles className="h-4 w-4" />
            View all plans
          </button>
        </div>

        <div className="mt-6 grid gap-2 rounded-2xl border border-white/10 bg-white/5 p-4 text-[13px] text-white/72">
          <div className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 text-[#b7ff4a]" />
            <p>Secure payments processed by Paystack. Receipts are emailed after checkout.</p>
          </div>
          <div className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 text-[#b7ff4a]" />
            <p>Cancel anytime from the Subscription page. Your workspace stays open until the end of the cycle.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * SubscriptionGuard wraps a page and shows a locked UI for clients
 * who have not activated their subscription. Editors and reviewers
 * always pass through.
 */
const SubscriptionGuard = ({ children, hasAccess, isPreview = false }: SubscriptionGuardProps) => {
  const { isLoading, isClientAwaitingSubscription, profile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Editors and reviewers are system owners, so they always have access.
  // Clients need an active, non-expired subscription.
  const computedAccess = profile?.role === "editor" || profile?.role === "reviewer" ? true : !isClientAwaitingSubscription;
  const accessGranted = hasAccess ?? computedAccess;

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (profile?.role === "client" && isClientAwaitingSubscription && !isPreview) {
      const params = new URLSearchParams(location.search);
      if (!params.has("reason") && !params.has("plan")) {
        params.set("reason", "subscription_required");
        navigate(
          {
            pathname: "/dashboard/client/subscription",
            search: params.toString(),
          },
          { replace: true },
        );
      }
    }
  }, [isLoading, isClientAwaitingSubscription, profile?.role, navigate, location.search, isPreview]);

  if (isLoading) {
    return (
      <div className="shevify-sans flex min-h-screen items-center justify-center bg-[#ecf2f9] px-6 text-[#1f2e3a]">
        <div className="rounded-lg border border-[#c9d5e3] bg-white px-5 py-3 text-sm font-semibold shadow-sm">
          Loading subscription status...
        </div>
      </div>
    );
  }

  if (!accessGranted && !isPreview) {
    return <LockedOverlay />;
  }

  return <>{children}</>;
};

export default SubscriptionGuard;

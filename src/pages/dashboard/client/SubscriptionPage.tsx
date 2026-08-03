import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, CreditCard, Loader2 } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { openPaystackCheckout } from "@/lib/paystack";
import {
  CUSTOM_ACCESS_DURATION_DAYS,
  CUSTOM_MIN_VIDEO_COUNT,
  CUSTOM_PLAN_ID,
  CUSTOM_PRICE_PER_VIDEO,
  customPlan,
  formatUsd,
  getBillingCycleLabel,
  getCheckoutAmount,
  getCustomAmount,
  getCustomVideoCount,
  getSubscriptionPlan,
  subscriptionPlans,
  type BillingCycle,
} from "@/lib/subscriptionPlans";

const SubscriptionPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { profile, session, refreshProfile, activateSubscription, hasActiveSubscription } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reason = searchParams.get("reason");
  const isForcedCheckout = reason === "subscription_required";

  const isCustomMode = searchParams.get("mode") === "custom" || profile?.subscriptionPlanId === CUSTOM_PLAN_ID;
  const customVideoCount = getCustomVideoCount(searchParams.get("videos"), CUSTOM_MIN_VIDEO_COUNT);
  const customAmount = getCustomAmount(customVideoCount);

  const selectedPlanId = searchParams.get("plan") ?? profile?.subscriptionPlanId ?? "silver";
  const selectedBillingCycle = (searchParams.get("billing") === "monthly" ? "monthly" : profile?.subscriptionBillingCycle ?? "yearly") as BillingCycle;

  const selectedPlan = useMemo(() => {
    if (isCustomMode) {
      return customPlan;
    }
    return getSubscriptionPlan(selectedPlanId) ?? subscriptionPlans[1];
  }, [isCustomMode, selectedPlanId]);
  const effectiveBillingCycle: BillingCycle = isCustomMode ? "monthly" : selectedBillingCycle;
  const selectedAmount = useMemo(() => {
    return isCustomMode ? customAmount : getCheckoutAmount(selectedPlan, selectedBillingCycle);
  }, [customAmount, isCustomMode, selectedBillingCycle, selectedPlan]);

  useEffect(() => {
    if (profile?.subscriptionPlanId && !isForcedCheckout) {
      setMessage(`Loaded your ${profile.subscriptionPlanId} plan from your account profile.`);
    }
    if (isForcedCheckout) {
      setMessage("Your dashboard is locked until your subscription is active. Complete payment to unlock the full client workspace.");
    }
  }, [profile?.subscriptionPlanId, isForcedCheckout]);

  useEffect(() => {
    if (hasActiveSubscription) {
      navigate("/dashboard/client", { replace: true });
    }
  }, [hasActiveSubscription, navigate]);

  const handleCheckout = async () => {
    if (isProcessing) {
      return;
    }

    if (!session?.user?.email) {
      navigate(
        isCustomMode
          ? `/signup?mode=custom&videos=${customVideoCount}`
          : `/signup?plan=${selectedPlan.id}&billing=${selectedBillingCycle}`,
      );
      return;
    }

    const publicKey = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY as string | undefined;

    if (!publicKey) {
      setError("Paystack public key is missing. Add VITE_PAYSTACK_PUBLIC_KEY to your environment.");
      return;
    }

    setIsProcessing(true);
    setError(null);
    setMessage(null);

    try {
      const currency = (import.meta.env.VITE_PAYSTACK_CURRENCY as string | undefined)?.toUpperCase() ?? "USD";
      const amountInCents = Math.round(selectedAmount * 100);
      const reference = isCustomMode
        ? `shevify_custom_${customVideoCount}_${Date.now()}`
        : `shevify_${selectedPlan.id}_${selectedBillingCycle}_${Date.now()}`;
      const checkoutNote = isCustomMode
        ? `Custom payment: ${customVideoCount} video${customVideoCount > 1 ? "s" : ""} at ${formatUsd(CUSTOM_PRICE_PER_VIDEO)} per video`
        : `${selectedPlan.name} subscription (${selectedBillingCycle})`;

      if (amountInCents <= 0) {
        throw new Error("Invalid amount. Please check your plan selection.");
      }

      console.log("Initiating Paystack checkout:", {
        plan: selectedPlan.id,
        amount: selectedAmount,
        amountInCents,
        currency,
        email: session.user.email,
        reference,
      });

      await openPaystackCheckout({
        publicKey,
        email: session.user.email,
        amount: amountInCents,
        currency,
        reference,
        metadata: {
          plan_id: selectedPlan.id,
          plan_name: selectedPlan.name,
          billing_cycle: effectiveBillingCycle,
          amount: selectedAmount,
          currency,
          video_count: isCustomMode ? customVideoCount : undefined,
          customer_name: profile?.full_name ?? session.user.email,
        },
        onSuccess: async (paymentReference) => {
          console.log("Payment successful:", paymentReference);

          if (supabase) {
            const { error: paymentError } = await supabase
              .from("payments")
              .insert({
                client_id: session.user.id,
                amount_cents: amountInCents,
                currency,
                status: "paid",
                provider: "paystack",
                provider_reference: paymentReference,
                note: checkoutNote,
                paid_at: new Date().toISOString(),
              });

            if (paymentError && paymentError.code !== "23503") {
              console.error("Payment record error:", paymentError);
            }
          }

          try {
            await activateSubscription({
              planId: selectedPlan.id,
              billingCycle: effectiveBillingCycle,
              amountCents: amountInCents,
              currency,
              provider: "paystack",
              providerReference: paymentReference,
              note: checkoutNote,
            });
          } catch (activationError) {
            console.error("Subscription activation error:", activationError);
            throw activationError;
          }

          await refreshProfile();

          setMessage(`Payment completed for ${selectedPlan.name}. Your dashboard is now unlocked.`);
          navigate("/dashboard/client", { replace: true });
        },
        onClose: () => {
          console.log("Paystack checkout closed by user");
          setIsProcessing(false);
        },
      });
    } catch (caughtError) {
      const text = caughtError instanceof Error ? caughtError.message : "Unable to start Paystack checkout.";
      console.error("Paystack error:", caughtError);
      setError(text);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <DashboardShell role="client" title="Subscription" subtitle="Review your package and complete payment with Paystack">
      <div className="bg-[radial-gradient(circle_at_top_left,rgba(183,255,74,0.14),transparent_30%),radial-gradient(circle_at_top_right,rgba(126,58,242,0.18),transparent_24%),linear-gradient(180deg,#10151c_0%,#0b1018_100%)] px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto w-full max-w-[980px]">
          <h2 className="text-[30px] font-semibold tracking-tight text-white sm:text-[38px]">
            {isForcedCheckout ? "Activate your account" : isCustomMode ? "Complete your custom payment" : "Complete your subscription checkout"}
          </h2>
          <p className="mt-2 text-sm text-white/68 sm:text-[15px]">
            {isCustomMode
              ? `Pay per short video edited (min. ${CUSTOM_MIN_VIDEO_COUNT}). Confirm the amount and continue to Paystack.`
              : "Your package is selected already. Confirm amount and continue to Paystack."}
          </p>

          {message && (
            <div className="mt-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
              {message}
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
              {error}
            </div>
          )}

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-4">
              <p className="text-[11px] uppercase tracking-[0.12em] text-white/45">Selected package</p>
              <p className="mt-1 text-2xl font-semibold text-white">{selectedPlan.name}</p>
              <p className="mt-1 text-sm text-white/70">
                {isCustomMode
                  ? `${customVideoCount} video${customVideoCount > 1 ? "s" : ""} at ${formatUsd(CUSTOM_PRICE_PER_VIDEO)} each`
                  : `${getBillingCycleLabel(effectiveBillingCycle)} billing`}
              </p>
              <p className="mt-2 text-sm text-white/58">
                {isCustomMode ? selectedPlan.summary : selectedPlan.summary}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-4">
              <p className="text-[11px] uppercase tracking-[0.12em] text-white/45">Amount due</p>
              <p className="mt-1 text-3xl font-bold tracking-tight text-white">{formatUsd(selectedAmount)}</p>
              <p className="mt-1 text-sm text-white/58">
                {isCustomMode
                  ? `Billed once · unlocks ${CUSTOM_ACCESS_DURATION_DAYS} days of editing`
                  : `Billed ${effectiveBillingCycle === "yearly" ? "once per year" : "monthly"}`}
              </p>
              <p className="mt-2 text-sm text-white/58">Account: {profile?.full_name ?? session?.user?.email ?? "Pending"}</p>
            </div>
          </div>

          {hasActiveSubscription ? (
            <div className="mt-6 inline-flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-100">
              <CheckCircle2 className="h-4 w-4" />
              Your subscription is active. Redirecting to the dashboard...
            </div>
          ) : null}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => void handleCheckout()}
              disabled={isProcessing}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#b7ff4a_0%,#d8ff86_100%)] px-6 py-3.5 text-sm font-semibold text-black shadow-[0_14px_24px_rgba(183,255,74,0.18)] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
              {isProcessing ? "Opening Paystack..." : "Continue to Paystack"}
              {!isProcessing && <ArrowRight className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => navigate("/pricing")}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              <ArrowLeft className="h-4 w-4" />
              Change plan
            </button>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
};

export default SubscriptionPage;

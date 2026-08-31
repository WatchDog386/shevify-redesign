import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, CreditCard, Loader2 } from "lucide-react";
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
  getSampleAmount,
  getSampleVideoCount,
  getSubscriptionPlan,
  subscriptionPlans,
  type BillingCycle,
  type SubscriptionPlan,
} from "@/lib/subscriptionPlans";

const SubscriptionPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { profile, session, refreshProfile, activateSubscription, hasActiveSubscription } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reason = searchParams.get("reason");
  const isForcedCheckout = reason === "subscription_required";

  const rawCheckoutMode = searchParams.get("mode");
  const isSampleMode = rawCheckoutMode === "sample";
  const isCustomMode = rawCheckoutMode === "custom" || isSampleMode || profile?.subscriptionPlanId === CUSTOM_PLAN_ID;
  const customVideoCount = isSampleMode
    ? getSampleVideoCount(searchParams.get("videos"))
    : getCustomVideoCount(searchParams.get("videos"), CUSTOM_MIN_VIDEO_COUNT);
  const customAmount = isSampleMode ? getSampleAmount(customVideoCount) : getCustomAmount(customVideoCount);

  const selectedPlanId = searchParams.get("plan") ?? profile?.subscriptionPlanId ?? "silver";
  const selectedBillingCycle = (searchParams.get("billing") === "monthly" ? "monthly" : (profile?.subscriptionBillingCycle ?? "yearly")) as BillingCycle;

  const [planId, setPlanId] = useState<string>(selectedPlanId);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(selectedBillingCycle);

  const selectedPlan: SubscriptionPlan = useMemo(() => {
    if (isCustomMode) {
      return customPlan;
    }
    return getSubscriptionPlan(planId) ?? subscriptionPlans[1];
  }, [isCustomMode, planId]);

  const effectiveBillingCycle: BillingCycle = isCustomMode ? "monthly" : billingCycle;

  const selectedAmount = useMemo(() => {
    return isCustomMode ? customAmount : getCheckoutAmount(selectedPlan, billingCycle);
  }, [customAmount, isCustomMode, billingCycle, selectedPlan]);

  useEffect(() => {
    setPlanId(selectedPlanId);
    setBillingCycle(selectedBillingCycle);
  }, [selectedPlanId, selectedBillingCycle]);

  // If the user is switching an active subscription, hide the auto-redirect
  // so they can actually modify the plan. Only auto-redirect when there is
  // no active subscription yet (i.e. first-time checkout / forced checkout).
  useEffect(() => {
    if (hasActiveSubscription && !isForcedCheckout && !searchParams.get("plan")) {
      navigate("/dashboard/client", { replace: true });
    }
  }, [hasActiveSubscription, isForcedCheckout, navigate, searchParams]);

  // Handle returning from Paystack Standard checkout (redirect flow). On a
  // successful payment Paystack appends `trxref`/`reference` to the URL; we
  // detect it, activate the subscription, then clear the params.
  const returnedReference = searchParams.get("trxref") ?? searchParams.get("reference");
  const returnedStatus = searchParams.get("status");
  useEffect(() => {
    if (!returnedReference) return;
    if (returnedStatus === "abandoned" || returnedStatus === "cancelled") {
      setSearchParams({}, { replace: true });
      setIsProcessing(false);
      return;
    }
    if (isProcessing || hasActiveSubscription) {
      setSearchParams({}, { replace: true });
      return;
    }

    const amountCents = Math.round(selectedAmount * 100);
    const checkoutNote = isCustomMode
      ? `${isSampleMode ? "Sample payment" : "Custom payment"}: ${customVideoCount} video${customVideoCount > 1 ? "s" : ""} at ${formatUsd(CUSTOM_PRICE_PER_VIDEO)} per video`
      : `${selectedPlan.name} subscription (${effectiveBillingCycle})`;

    (async () => {
      setIsProcessing(true);
      setError(null);
      try {
        if (supabase) {
          await supabase
            .from("payments")
            .insert({
              client_id: session?.user?.id,
              amount_cents: amountCents,
              currency: import.meta.env.VITE_PAYSTACK_CURRENCY?.toUpperCase() ?? "USD",
              status: "paid",
              provider: "paystack",
              provider_reference: returnedReference,
              note: checkoutNote,
              paid_at: new Date().toISOString(),
            });
        }
        await activateSubscription({
          planId: selectedPlan.id,
          billingCycle: effectiveBillingCycle,
          amountCents,
          currency: import.meta.env.VITE_PAYSTACK_CURRENCY?.toUpperCase() ?? "USD",
          provider: "paystack",
          providerReference: returnedReference,
          note: checkoutNote,
        });
        await refreshProfile();
        setMessage(`Payment completed for ${selectedPlan.name}. Your dashboard is now unlocked.`);
        setSearchParams({}, { replace: true });
        navigate("/dashboard/client", { replace: true });
      } catch (activationError) {
        console.error("[Paystack Debug] Subscription activation error:", activationError);
        setError(activationError instanceof Error ? activationError.message : "Unable to activate your subscription. Please try again or contact support.");
        setSearchParams({}, { replace: true });
        setIsProcessing(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [returnedReference, returnedStatus]);

  const handleSelectPlan = (id: string) => {
    if (isCustomMode) return;
    setPlanId(id);
    setSearchParams({ plan: id, billing: billingCycle }, { replace: true });
    setMessage(`Plan switched to ${getSubscriptionPlan(id)?.name ?? id}. Confirm the new amount and continue to Paystack.`);
    setError(null);
  };

  const handleSwitchBilling = (cycle: BillingCycle) => {
    setBillingCycle(cycle);
    setSearchParams({ plan: planId, billing: cycle }, { replace: true });
  };

const handleCheckout = async () => {
     if (isProcessing) {
       return;
     }

     if (!session?.user?.email) {
       navigate(
         isCustomMode
           ? `/signup?mode=custom&videos=${customVideoCount}`
           : `/signup?plan=${selectedPlan.id}&billing=${billingCycle}`,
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
       if (!selectedAmount || typeof selectedAmount !== 'number' || isNaN(selectedAmount)) {
         throw new Error("Selected amount is invalid or not a number.");
       }
       const amountInCents = Math.round(selectedAmount * 100);
       if (!Number.isInteger(amountInCents) || amountInCents <= 0) {
         throw new Error(`Invalid amount calculated: ${selectedAmount} => ${amountInCents} cents. Amount must be greater than zero.`);
       }

       // Generate a unique reference (timestamp + random to avoid collisions)
       const uniqueId = Math.random().toString(36).substring(2, 10);
       const reference = isCustomMode
         ? `shevify_${isSampleMode ? "sample" : "custom"}_${customVideoCount}_${Date.now()}_${uniqueId}`
         : `shevify_${selectedPlan.id}_${billingCycle}_${Date.now()}_${uniqueId}`;

       const checkoutNote = isCustomMode
         ? `${isSampleMode ? "Sample payment" : "Custom payment"}: ${customVideoCount} video${customVideoCount > 1 ? "s" : ""} at ${formatUsd(CUSTOM_PRICE_PER_VIDEO)} per video`
         : `${selectedPlan.name} subscription (${billingCycle})`;

       console.log("[Paystack Debug] Initiating checkout:", {
         plan: selectedPlan.id,
                         amount: selectedAmount,
         amountInCents,
         currency,
         email: session.user.email,
         reference,
         checkoutNote,
         publicKeyPrefix: publicKey?.substring(0, 8),
       });

       // Final verification of public key format
       if (!publicKey || !publicKey.startsWith("pk_")) {
         throw new Error("Invalid Paystack public key. Must start with 'pk_test_' or 'pk_live_'");
       }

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
         onSuccess: () => {},
         onClose: () => {},
       });
     } catch (caughtError: unknown) {
        // Enhanced error logging for Paystack 400 errors
        console.error("[Paystack Debug] FULL ERROR:", caughtError);
        if (caughtError && typeof caughtError === "object" && "response" in caughtError) {
          const axiosError = caughtError as { response?: { data?: unknown; status?: number } };
          console.error("[Paystack Debug] RESPONSE:", axiosError.response?.data);
          console.error("[Paystack Debug] STATUS:", axiosError.response?.status);
        }
       const text = caughtError instanceof Error ? caughtError.message : "Unable to start Paystack checkout.";
       console.error("[Paystack Debug] Error:", caughtError);
       setError(text);
     } finally {
       setIsProcessing(false);
     }
   };

  const monthlyAmount = (plan: SubscriptionPlan) => billingCycle === "yearly" ? plan.yearlyPrice : plan.monthlyPrice;

  return (
    <DashboardShell role="client" title="Subscription" subtitle="Review your package and complete payment with Paystack" blockNavigation={!hasActiveSubscription}>
      <div className="bg-[radial-gradient(circle_at_top_left,rgba(183,255,74,0.14),transparent_30%),radial-gradient(circle_at_top_right,rgba(126,58,242,0.18),transparent_24%),linear-gradient(180deg,#10151c_0%,#0b1018_100%)] px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto w-full max-w-[980px]">
          <h2 className="text-[30px] font-semibold tracking-tight text-white sm:text-[38px]">
            {isForcedCheckout ? "Activate your account" : isCustomMode ? "Complete your custom payment" : hasActiveSubscription ? "Change your plan" : "Complete your subscription checkout"}
          </h2>
          <p className="mt-2 text-sm text-white/68 sm:text-[15px]">
            {isCustomMode
              ? isSampleMode
                ? `Pay per sample video (${formatUsd(CUSTOM_PRICE_PER_VIDEO)} each — order as few as 1). Confirm the amount and continue to Paystack.`
                : `Pay per short video edited (min. ${CUSTOM_MIN_VIDEO_COUNT}). Confirm the amount and continue to Paystack.`
              : isForcedCheckout
                ? "Your dashboard is locked until your subscription is active. Complete payment to unlock the full client workspace."
                : hasActiveSubscription
                  ? "Select a new package below — the checkout amount will update to the new price."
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

          {/* ===== Plan selector — make "Change plan" actually change the price ===== */}
          {!isCustomMode && (
            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[11px] uppercase tracking-[0.12em] text-white/45">Choose your package</p>
                <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-2 py-1">
                  <button
                    type="button"
                    onClick={() => handleSwitchBilling("monthly")}
                    className={`rounded-lg px-3 py-1 text-[12px] font-bold transition ${
                      billingCycle === "monthly"
                        ? "bg-[#b7ff4a] text-black"
                        : "text-white/65 hover:text-white"
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwitchBilling("yearly")}
                    className={`rounded-lg px-3 py-1 text-[12px] font-bold transition ${
                      billingCycle === "yearly"
                        ? "bg-[#b7ff4a] text-black"
                        : "text-white/65 hover:text-white"
                    }`}
                  >
                    Yearly
                  </button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {subscriptionPlans.map((plan) => {
                  const active = plan.id === planId;
                  const isCurrentActive = plan.id === (profile?.subscriptionPlanId ?? null);
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => handleSelectPlan(plan.id)}
                      className={`relative rounded-2xl border px-4 py-4 text-left transition ${
                        active
                          ? "border-[#b7ff4a]/60 bg-[#b7ff4a]/10 shadow-[0_10px_24px_rgba(183,255,74,0.12)]"
                          : "border-white/10 bg-white/5 hover:bg-white/10"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-white">{plan.name}</span>
                        {active && (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#b7ff4a] text-black">
                            <Check className="h-3 w-3" strokeWidth={3} />
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-2xl font-bold tracking-tight text-white">
                        ${monthlyAmount(plan)}
                        <span className="ml-1 text-xs font-normal text-white/50">/mo</span>
                      </p>
                      {isCurrentActive && !active && (
                        <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[1px] text-white/40">
                          your current plan
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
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
                {selectedPlan.summary}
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
              Your subscription is active. Switching the plan above creates a new payment.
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
              {isProcessing ? "Redirecting to Paystack..." : hasActiveSubscription ? "Pay & switch plan" : "Continue to Paystack"}
              {!isProcessing && <ArrowRight className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => navigate("/pricing")}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              <ArrowLeft className="h-4 w-4" />
              Compare all plans
            </button>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
};

export default SubscriptionPage;

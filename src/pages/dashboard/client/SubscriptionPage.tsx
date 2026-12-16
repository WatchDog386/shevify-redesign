import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, CheckCircle2 } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import DashboardShell from "@/components/dashboard/DashboardShell";
import PayPalCheckoutButtons from "@/components/PayPalCheckoutButtons";
import { useAuth } from "@/context/AuthContext";
import { capturePayPalOrder, createPayPalOrder } from "@/lib/paypal";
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
  const { profile, session, refreshProfile, verifySubscription, hasActiveSubscription } = useAuth();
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

  useEffect(() => {
    const returnedReference = searchParams.get("reference") ?? searchParams.get("trxref");
    if (!returnedReference || !session?.user?.email || isProcessing) return;

    setIsProcessing(true);
    setError(null);
    setMessage("Payment received. Verifying your transaction...");

    verifySubscription({
      reference: returnedReference,
      planId: selectedPlan.id,
      billingCycle: effectiveBillingCycle,
    })
      .then(async () => {
        await refreshProfile();
        setMessage(`Payment completed for ${selectedPlan.name}. Your dashboard is now unlocked.`);
        setSearchParams({}, { replace: true });
        navigate("/dashboard/client", { replace: true });
      })
      .catch((verificationError) => {
        setError(verificationError instanceof Error ? verificationError.message : "Unable to verify your payment.");
        setIsProcessing(false);
      });
  }, [effectiveBillingCycle, isProcessing, navigate, refreshProfile, searchParams, selectedPlan, session?.user?.email, setSearchParams, verifySubscription]);

  // If the user is switching an active subscription, hide the auto-redirect
  // so they can actually modify the plan. Only auto-redirect when there is
  // no active subscription yet (i.e. first-time checkout / forced checkout).
  useEffect(() => {
    if (hasActiveSubscription && !isForcedCheckout && !searchParams.get("plan")) {
      navigate("/dashboard/client", { replace: true });
    }
  }, [hasActiveSubscription, isForcedCheckout, navigate, searchParams]);

  const handleSelectPlan = (id: string) => {
    if (isCustomMode) return;
    setPlanId(id);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("plan", id);
    nextParams.set("billing", billingCycle);
    setSearchParams(nextParams, { replace: true });
    setMessage(`Plan switched to ${getSubscriptionPlan(id)?.name ?? id}. Confirm the new amount and continue to PayPal.`);
    setError(null);
  };

  const handleSwitchBilling = (cycle: BillingCycle) => {
    setBillingCycle(cycle);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("plan", planId);
    nextParams.set("billing", cycle);
    setSearchParams(nextParams, { replace: true });
  };

  const handlePayPalCreateOrder = useCallback(async () => {
    if (!session?.user?.id) {
      throw new Error("Sign in to continue with PayPal.");
    }

    setIsProcessing(true);
    setError(null);
    setMessage(null);
    try {
      const orderId = await createPayPalOrder({
        mode: isSampleMode ? "sample" : isCustomMode ? "custom" : "subscription",
        plan_id: selectedPlan.id,
        billing_cycle: effectiveBillingCycle,
        ...(isCustomMode ? { video_count: customVideoCount } : {}),
      });
      setMessage("PayPal order created. Complete payment in the PayPal window.");
      return orderId;
    } catch (checkoutError) {
      const text = checkoutError instanceof Error ? checkoutError.message : "Unable to start PayPal checkout.";
      setError(text);
      throw checkoutError;
    } finally {
      setIsProcessing(false);
    }
  }, [customVideoCount, effectiveBillingCycle, isCustomMode, isSampleMode, selectedPlan.id, session?.user?.id]);

  const handlePayPalApprove = useCallback(async ({ orderID }: { orderID: string }) => {
    setIsProcessing(true);
    setError(null);
    setMessage("Payment received. Confirming your PayPal payment...");
    try {
      await capturePayPalOrder(orderID);
      await refreshProfile();
      setMessage(`Payment completed for ${selectedPlan.name}. Your dashboard is now unlocked.`);
      navigate("/dashboard/client", { replace: true });
    } catch (checkoutError) {
      setMessage(null);
      setError(checkoutError instanceof Error ? checkoutError.message : "Unable to confirm your PayPal payment.");
    } finally {
      setIsProcessing(false);
    }
  }, [navigate, refreshProfile, selectedPlan.name]);

  const handlePayPalCancel = useCallback(() => {
    setIsProcessing(false);
    setMessage("PayPal checkout was canceled. You can try again when you are ready.");
  }, []);

  const handlePayPalError = useCallback((checkoutError: unknown) => {
    setIsProcessing(false);
    setError(checkoutError instanceof Error ? checkoutError.message : "PayPal checkout could not be completed.");
  }, []);

  const monthlyAmount = (plan: SubscriptionPlan) => billingCycle === "yearly" ? plan.yearlyPrice : plan.monthlyPrice;

  return (
    <DashboardShell role="client" title="Subscription" subtitle="Review your package and pay securely with PayPal" blockNavigation={!hasActiveSubscription}>
      <div className="bg-[radial-gradient(circle_at_top_left,rgba(183,255,74,0.14),transparent_30%),radial-gradient(circle_at_top_right,rgba(126,58,242,0.18),transparent_24%),linear-gradient(180deg,#10151c_0%,#0b1018_100%)] px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto w-full max-w-[980px]">
          <h2 className="text-[30px] font-semibold tracking-tight text-white sm:text-[38px]">
            {isForcedCheckout ? "Activate your account" : isCustomMode ? "Complete your custom payment" : hasActiveSubscription ? "Change your plan" : "Complete your subscription checkout"}
          </h2>
          <p className="mt-2 text-sm text-white/68 sm:text-[15px]">
            {isCustomMode
                ? isSampleMode
                  ? `Pay per sample video (${formatUsd(CUSTOM_PRICE_PER_VIDEO)} each — order as few as 1). Confirm the amount and continue to PayPal.`
                  : `Pay per short video edited (min. ${CUSTOM_MIN_VIDEO_COUNT}). Confirm the amount and continue to PayPal.`
                : isForcedCheckout
                  ? "Your dashboard is locked until your subscription is active. Complete your PayPal payment to unlock the full client workspace."
                  : hasActiveSubscription
                    ? "Select a new package below — the checkout amount will update to the new price."
                    : "Your package is selected already. Confirm the amount and continue to PayPal."}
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
              <p className="mt-1 text-3xl font-bold tracking-tight text-white">
                {formatUsd(selectedAmount)}
              </p>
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

          <section className="mt-6" aria-labelledby="paypal-checkout-heading">
            <div className="mb-3 flex items-center gap-3">
              <img src="/paypal.png" alt="PayPal" className="h-12 w-12 shrink-0 object-contain" />
              <p id="paypal-checkout-heading" className="text-[11px] uppercase tracking-[0.12em] text-white/65">
                Pay with PayPal
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-5">
              <PayPalCheckoutButtons
                createOrder={handlePayPalCreateOrder}
                onApprove={handlePayPalApprove}
                onCancel={handlePayPalCancel}
                onError={handlePayPalError}
              />
            </div>
          </section>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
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

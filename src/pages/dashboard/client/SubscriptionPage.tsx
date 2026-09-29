import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, CreditCard, Loader2 } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import { createPaystackReference, getPaystackPublicKey, openPaystackCheckout } from "@/lib/paystack";
import {
  CUSTOM_ACCESS_DURATION_DAYS,
  CUSTOM_MIN_VIDEO_COUNT,
  CUSTOM_PLAN_ID,
  CUSTOM_PRICE_PER_VIDEO,
  customPlan,
  DONATION_AMOUNT_CENTS,
  DONATION_AMOUNT_KES,
  formatPaystackCharge,
  formatUsd,
  getBillingCycleLabel,
  getCheckoutAmount,
  getCustomAmount,
  getCustomVideoCount,
  getPaystackAmountCents,
  getPaystackPlanCode,
  getSampleAmount,
  getSampleVideoCount,
  getSubscriptionPlan,
  PAYSTACK_CHARGE_CURRENCY,
  subscriptionPlans,
  toPaystackChargeAmount,
  USD_TO_KES_RATE,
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
  const isDonationMode = rawCheckoutMode === "donation";
  const isSampleMode = rawCheckoutMode === "sample";
  const isCustomMode = !isDonationMode && (rawCheckoutMode === "custom" || isSampleMode || profile?.subscriptionPlanId === CUSTOM_PLAN_ID);
  const customVideoCount = isSampleMode
    ? getSampleVideoCount(searchParams.get("videos"))
    : getCustomVideoCount(searchParams.get("videos"), CUSTOM_MIN_VIDEO_COUNT);
  const customAmount = isSampleMode ? getSampleAmount(customVideoCount) : getCustomAmount(customVideoCount);

  const selectedPlanId = searchParams.get("plan") ?? profile?.subscriptionPlanId ?? "silver";
  const selectedBillingCycle = (searchParams.get("billing") === "monthly" ? "monthly" : (profile?.subscriptionBillingCycle ?? "yearly")) as BillingCycle;

  const [planId, setPlanId] = useState<string>(selectedPlanId);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(selectedBillingCycle);

  const selectedPlan: SubscriptionPlan = useMemo(() => {
    if (isDonationMode) {
      return customPlan;
    }
    if (isCustomMode) {
      return customPlan;
    }
    return getSubscriptionPlan(planId) ?? subscriptionPlans[1];
  }, [isCustomMode, isDonationMode, planId]);

  const effectiveBillingCycle: BillingCycle = isCustomMode ? "monthly" : billingCycle;

  const selectedAmount = useMemo(() => {
    if (isDonationMode) {
      return DONATION_AMOUNT_KES;
    }
    return isCustomMode ? customAmount : getCheckoutAmount(selectedPlan, billingCycle);
  }, [customAmount, isCustomMode, isDonationMode, billingCycle, selectedPlan]);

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
          isDonationMode
            ? "/signup?mode=donation"
            : isCustomMode
              ? `/signup?mode=custom&videos=${customVideoCount}`
              : `/signup?plan=${selectedPlan.id}&billing=${billingCycle}`,
        );
        return;
      }

      setIsProcessing(true);
      setError(null);
      setMessage(null);

      try {
        const currency = PAYSTACK_CHARGE_CURRENCY;
        if (!selectedAmount || typeof selectedAmount !== 'number' || isNaN(selectedAmount)) {
          throw new Error("Selected amount is invalid or not a number.");
        }

        // Prices are in USD cents. Use the dashboard-configured amount for
        // standard subscriptions; fall back to the computed amount for custom
        // mode. Paystack is then charged in PAYSTACK_CHARGE_CURRENCY.
        // Donations are charged directly in KES at a fixed amount.
        const usdAmountCents = isDonationMode
          ? DONATION_AMOUNT_CENTS
          : isCustomMode
            ? Math.round(selectedAmount * 100)
            : (getPaystackAmountCents(selectedPlan.id, effectiveBillingCycle) ?? Math.round(selectedAmount * 100));
        const paystackAmountCents = isDonationMode ? DONATION_AMOUNT_CENTS : toPaystackChargeAmount(usdAmountCents);

        if (!Number.isInteger(paystackAmountCents) || paystackAmountCents <= 0) {
          throw new Error(`Invalid amount calculated: ${selectedAmount} => ${paystackAmountCents} ${currency} subunits. Amount must be greater than zero.`);
        }

        // Only subscription packages use a Paystack plan, and only when
        // charging in USD: the PLN_ codes are USD plans, which Paystack rejects
        // for a KES charge. Custom orders and donations are always one-time payments.
        const paystackPlanCode = isCustomMode || isDonationMode || currency !== "USD"
          ? undefined
          : getPaystackPlanCode(selectedPlan.id, effectiveBillingCycle);

        // Paystack rejects underscores in references. Keep this value within
        // its documented character set so Inline does not return a bare 400.
        const uniqueId = Math.random().toString(36).substring(2, 10);
        const reference = isDonationMode
          ? createPaystackReference("shevify", "donation", DONATION_AMOUNT_KES, Date.now(), uniqueId)
          : isCustomMode
            ? createPaystackReference("shevify", isSampleMode ? "sample" : "custom", customVideoCount, Date.now(), uniqueId)
            : createPaystackReference("shevify", selectedPlan.id, effectiveBillingCycle, Date.now(), uniqueId);

        const checkoutNote = isDonationMode
          ? `Donation: KES ${DONATION_AMOUNT_KES}`
          : isCustomMode
            ? `${isSampleMode ? "Sample payment" : "Custom payment"}: ${customVideoCount} video${customVideoCount > 1 ? "s" : ""} at ${formatUsd(CUSTOM_PRICE_PER_VIDEO)} per video`
            : `${selectedPlan.name} subscription (${billingCycle})`;

        console.log("[Paystack Debug] Initiating checkout:", {
          plan: selectedPlan.id,
          amount: selectedAmount,
          amountInCents: paystackAmountCents,
          paystackPlanCode,
          currency,
          email: session.user.email,
          reference,
          checkoutNote,
        });

        await openPaystackCheckout({
          publicKey: getPaystackPublicKey(),
          email: session.user.email,
          amount: paystackAmountCents,
          currency,
          reference,
          plan: paystackPlanCode,
            metadata: {
              user_id: session.user.id,
              plan_id: selectedPlan.id,
              plan_name: selectedPlan.name,
              billing_cycle: effectiveBillingCycle,
              amount: selectedAmount,
              usd_amount_cents: usdAmountCents,
              currency,
              checkout_mode: isDonationMode ? "donation" : isSampleMode ? "sample" : isCustomMode ? "custom" : "subscription",
              video_count: isCustomMode ? customVideoCount : undefined,
              customer_name: profile?.full_name ?? session.user.email,
            },
          onSuccess: async (paymentReference) => {
            setIsProcessing(true);
            setError(null);
            setMessage("Payment received. Verifying your transaction...");
            try {
              if (isDonationMode) {
                setMessage(`Thank you for your donation of KES ${DONATION_AMOUNT_KES}! Your support means a lot to us.`);
                setSearchParams({}, { replace: true });
                return;
              }
              await verifySubscription({
                reference: paymentReference,
                planId: selectedPlan.id,
                billingCycle: effectiveBillingCycle,
                amountCents: usdAmountCents,
                currency: "USD",
                paidAmount: paystackAmountCents,
                paidCurrency: currency,
              });
              await refreshProfile();
              setMessage(`Payment completed for ${selectedPlan.name}. Your dashboard is now unlocked.`);
              setSearchParams({}, { replace: true });
              navigate("/dashboard/client", { replace: true });
            } catch (verificationError) {
              setMessage(null);
              setError(
                verificationError instanceof Error
                  ? `${verificationError.message} (reference: ${paymentReference})`
                  : `Unable to verify your payment (reference: ${paymentReference}).`,
              );
            } finally {
              setIsProcessing(false);
            }
          },
          onClose: () => {
            console.log("Paystack checkout closed by user");
          },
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
            {isDonationMode ? "Make a donation" : isForcedCheckout ? "Activate your account" : isCustomMode ? "Complete your custom payment" : hasActiveSubscription ? "Change your plan" : "Complete your subscription checkout"}
          </h2>
          <p className="mt-2 text-sm text-white/68 sm:text-[15px]">
            {isDonationMode
              ? `Support our work with a one-time donation of KES ${DONATION_AMOUNT_KES}. Every contribution helps us keep creating.`
              : isCustomMode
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
          {!isCustomMode && !isDonationMode && (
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
              <p className="mt-1 text-2xl font-semibold text-white">{isDonationMode ? "Donation" : selectedPlan.name}</p>
              <p className="mt-1 text-sm text-white/70">
                {isDonationMode
                  ? "One-time contribution"
                  : isCustomMode
                    ? `${customVideoCount} video${customVideoCount > 1 ? "s" : ""} at ${formatUsd(CUSTOM_PRICE_PER_VIDEO)} each`
                    : `${getBillingCycleLabel(effectiveBillingCycle)} billing`}
              </p>
              <p className="mt-2 text-sm text-white/58">
                {isDonationMode
                  ? "Your support helps us keep creating amazing content."
                  : selectedPlan.summary}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-4">
              <p className="text-[11px] uppercase tracking-[0.12em] text-white/45">Amount due</p>
              <p className="mt-1 text-3xl font-bold tracking-tight text-white">
                {isDonationMode ? `KES ${DONATION_AMOUNT_KES}` : formatUsd(selectedAmount)}
              </p>
              <p className="mt-1 text-sm text-white/58">
                {isDonationMode
                  ? "Billed once · thank you for your support"
                  : isCustomMode
                    ? `Billed once · unlocks ${CUSTOM_ACCESS_DURATION_DAYS} days of editing`
                    : `Billed ${effectiveBillingCycle === "yearly" ? "once per year" : "monthly"}`}
              </p>
              {PAYSTACK_CHARGE_CURRENCY !== "USD" && !isDonationMode && (
                <p className="mt-2 text-sm text-white/58">
                  Charged as {formatPaystackCharge(toPaystackChargeAmount(Math.round(selectedAmount * 100)))} (1 USD = {USD_TO_KES_RATE} KES)
                </p>
              )}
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
              {isProcessing ? "Opening Paystack..." : isDonationMode ? "Donate KES 50" : hasActiveSubscription ? "Pay & switch plan" : "Continue to Paystack"}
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

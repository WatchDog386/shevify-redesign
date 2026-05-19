import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, BadgeCheck, CheckCircle2, Clock3, CreditCard, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { openPaystackCheckout } from "@/lib/paystack";
import {
  formatUsd,
  getBillingCycleLabel,
  getSubscriptionAmount,
  getSubscriptionPlan,
  subscriptionPlans,
  type BillingCycle,
} from "@/lib/subscriptionPlans";

const SubscriptionPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { profile, session, refreshProfile } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectedPlanId = searchParams.get("plan") ?? profile?.subscriptionPlanId ?? "silver";
  const selectedBillingCycle = (searchParams.get("billing") === "monthly" ? "monthly" : profile?.subscriptionBillingCycle ?? "yearly") as BillingCycle;

  const selectedPlan = useMemo(() => getSubscriptionPlan(selectedPlanId) ?? subscriptionPlans[1], [selectedPlanId]);
  const selectedAmount = useMemo(() => getSubscriptionAmount(selectedPlan, selectedBillingCycle), [selectedBillingCycle, selectedPlan]);

  useEffect(() => {
    if (profile?.subscriptionPlanId) {
      setMessage(`Loaded your ${profile.subscriptionPlanId} plan from your account profile.`);
    }
  }, [profile?.subscriptionPlanId]);

  const handleCheckout = async () => {
    if (isProcessing) {
      return;
    }

    if (!session?.user?.email) {
      navigate(`/signup?plan=${selectedPlan.id}&billing=${selectedBillingCycle}`);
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
      const reference = `shevify_${selectedPlan.id}_${selectedBillingCycle}_${Date.now()}`;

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
          billing_cycle: selectedBillingCycle,
          amount: selectedAmount,
          currency,
          customer_name: profile?.full_name ?? session.user.email,
        },
        onSuccess: async (paymentReference) => {
          console.log("Payment successful:", paymentReference);

          // Store payment record in Supabase (frontend only, no backend needed)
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
                note: `${selectedPlan.name} subscription (${selectedBillingCycle})`,
                paid_at: new Date().toISOString(),
              });

            if (paymentError) {
              console.error("Payment record error:", paymentError);
              // Don't fail - subscription was paid, just log it
            }

            // Update user subscription status
            const { error: updateError } = await supabase.auth.updateUser({
              data: {
                subscription_plan_id: selectedPlan.id,
                subscription_billing_cycle: selectedBillingCycle,
                subscription_amount_cents: amountInCents,
                subscription_currency: currency,
                subscription_status: "active",
                subscription_reference: paymentReference,
                subscription_started_at: new Date().toISOString(),
              },
            });

            if (updateError) {
              console.error("Subscription update error:", updateError);
              throw updateError;
            }

            await refreshProfile();
          }

          setMessage(`Payment completed for ${selectedPlan.name}. Your subscription is now active.`);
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
      <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[radial-gradient(circle_at_top_left,rgba(183,255,74,0.14),transparent_28%),radial-gradient(circle_at_top_right,rgba(126,58,242,0.18),transparent_22%),linear-gradient(180deg,#10151c_0%,#0b1018_100%)] p-4 shadow-[0_24px_48px_rgba(0,0,0,0.32)] sm:p-6">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.03)_0%,transparent_40%,rgba(255,255,255,0.02)_100%)]" />

        <div className="relative flex flex-col gap-4 border-b border-white/10 pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#b7ff4a]/20 bg-[#b7ff4a]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#dfffa2]">
              <Sparkles className="h-3.5 w-3.5" />
              Secure checkout
            </div>
            <h2 className="mt-3 text-[30px] font-semibold tracking-tight text-white sm:text-[38px] lg:text-[46px]">
              Confirm your plan and unlock your workspace.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/68 sm:text-[15px]">
              Your subscription is already selected. Review the details below, then complete payment through Paystack to activate access immediately.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 self-start rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white/85">
            <BadgeCheck className="h-4 w-4 text-[#b7ff4a]" />
            {getBillingCycleLabel(selectedBillingCycle)} billing
          </div>
        </div>

        <div className="relative mt-5 grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="rounded-[24px] border border-white/10 bg-[#0d131b]/90 p-4 shadow-[0_14px_28px_rgba(0,0,0,0.22)] sm:p-5">
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { label: "Step 1", value: "Review package" },
                { label: "Step 2", value: "Pay securely" },
                { label: "Step 3", value: "Start working" },
              ].map((step) => (
                <div key={step.label} className="rounded-2xl border border-white/8 bg-white/5 px-4 py-3">
                  <div className="text-[11px] uppercase tracking-[0.12em] text-white/45">{step.label}</div>
                  <div className="mt-1 text-sm font-semibold text-white">{step.value}</div>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-[22px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.04)_0%,rgba(255,255,255,0.015)_100%)] p-5 sm:p-6">
              <div className="flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-white/45">Selected plan</p>
                  <h3 className="mt-1 text-3xl font-semibold tracking-tight text-white sm:text-4xl">{selectedPlan.name}</h3>
                  <p className="mt-2 max-w-xl text-sm leading-6 text-white/72 sm:text-[15px]">{selectedPlan.summary}</p>
                </div>

                <div className="rounded-full border border-[#b7ff4a]/20 bg-[#b7ff4a]/10 px-4 py-2 text-center text-xs font-semibold uppercase tracking-[0.14em] text-[#dfffa2] sm:text-right">
                  Ready for checkout
                </div>
              </div>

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

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <article className="rounded-2xl border border-white/10 bg-[#10151c] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-[11px] uppercase tracking-[0.12em] text-white/45">Amount due</div>
                      <div className="mt-2 text-3xl font-bold tracking-tight text-white">{formatUsd(selectedAmount)}</div>
                    </div>
                    <div className="rounded-full border border-white/10 bg-white/5 p-2 text-[#b7ff4a]">
                      <CreditCard className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="mt-3 text-sm text-white/58">
                    Billed {selectedBillingCycle === "yearly" ? "once per year" : "monthly"}.
                  </div>
                </article>

                <article className="rounded-2xl border border-white/10 bg-[#10151c] p-4">
                  <div className="text-[11px] uppercase tracking-[0.12em] text-white/45">Subscribed user</div>
                  <div className="mt-2 text-lg font-semibold text-white">{profile?.full_name ?? session?.user?.email ?? "Account pending"}</div>
                  <div className="mt-1 text-sm text-white/58">{profile?.email ?? session?.user?.email ?? "No email on file"}</div>
                </article>
              </div>

              <div className="mt-5 rounded-2xl border border-white/10 bg-[#10151c] p-4 sm:p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <ShieldCheck className="h-4 w-4 text-[#b7ff4a]" />
                  What’s included
                </div>

                <ul className="mt-4 grid gap-3 md:grid-cols-2">
                  {selectedPlan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 rounded-xl border border-white/5 bg-white/5 px-3 py-2 text-sm leading-6 text-white/80">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#b7ff4a]" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => void handleCheckout()}
                  disabled={isProcessing}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#b7ff4a_0%,#d8ff86_100%)] px-6 py-3.5 text-sm font-semibold text-black shadow-[0_14px_24px_rgba(183,255,74,0.18)] transition-transform hover:-translate-y-0.5 hover:shadow-[0_16px_28px_rgba(183,255,74,0.24)] disabled:cursor-not-allowed disabled:opacity-60"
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

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-white/55">
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#b7ff4a]" />
                  Secure Paystack checkout
                </span>
                <span className="inline-flex items-center gap-2">
                  <Clock3 className="h-3.5 w-3.5 text-[#b7ff4a]" />
                  Activation happens right after payment
                </span>
              </div>
            </div>
          </section>

          <aside className="rounded-[24px] border border-white/10 bg-[linear-gradient(180deg,rgba(126,58,242,0.16)_0%,rgba(13,19,27,0.96)_38%,rgba(13,19,27,0.98)_100%)] p-4 shadow-[0_14px_28px_rgba(0,0,0,0.22)] sm:p-5 lg:sticky lg:top-6 lg:self-start">
            <div className="flex items-center gap-2">
              <div className="rounded-full border border-white/10 bg-white/5 p-2 text-[#b7ff4a]">
                <BadgeCheck className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Payment summary</h3>
                <p className="text-sm text-white/55">Everything you need before checkout</p>
              </div>
            </div>

            <div className="mt-5 rounded-[22px] border border-white/10 bg-[#10151c] p-4">
              <div className="text-[11px] uppercase tracking-[0.14em] text-white/45">Selected package</div>
              <div className="mt-2 text-2xl font-semibold tracking-tight text-white">{selectedPlan.name}</div>
              <div className="mt-2 inline-flex rounded-full border border-[#b7ff4a]/20 bg-[#b7ff4a]/10 px-3 py-1 text-xs font-semibold text-[#dfffa2]">
                {getBillingCycleLabel(selectedBillingCycle)} billing
              </div>
              <div className="mt-4 flex items-end justify-between gap-4 border-t border-white/10 pt-4">
                <div>
                  <div className="text-[11px] uppercase tracking-[0.12em] text-white/45">Total due</div>
                  <div className="mt-1 text-3xl font-bold tracking-tight text-white">{formatUsd(selectedAmount)}</div>
                </div>
                <div className="text-right text-sm text-white/58">
                  <div>{selectedBillingCycle === "yearly" ? "Annual renewal" : "Monthly renewal"}</div>
                  <div>after activation</div>
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-3">
              {[
                "Paystack opens with your selected package and billing cycle already set.",
                "Your subscription metadata is saved back to your account after payment.",
                "You can return to the dashboard immediately once checkout completes.",
              ].map((item) => (
                <div key={item} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm leading-6 text-white/72">
                  {item}
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </DashboardShell>
  );
};

export default SubscriptionPage;

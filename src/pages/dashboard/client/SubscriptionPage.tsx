import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, CreditCard, Loader2, ShieldCheck } from "lucide-react";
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
      const reference = `shevify_${selectedPlan.id}_${selectedBillingCycle}_${Date.now()}`;

      await openPaystackCheckout({
        publicKey,
        email: session.user.email,
        amount: selectedAmount * 100,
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
          if (supabase) {
            const { error: updateError } = await supabase.auth.updateUser({
              data: {
                subscription_plan_id: selectedPlan.id,
                subscription_billing_cycle: selectedBillingCycle,
                subscription_amount_cents: selectedAmount * 100,
                subscription_currency: currency,
                subscription_status: "active",
                subscription_reference: paymentReference,
              },
            });

            if (updateError) {
              throw updateError;
            }

            await refreshProfile();
          }

          setMessage(`Payment completed for ${selectedPlan.name}. Your subscription is now active.`);
          navigate("/dashboard/client", { replace: true });
        },
        onClose: () => {
          setIsProcessing(false);
        },
      });
    } catch (caughtError) {
      const text = caughtError instanceof Error ? caughtError.message : "Unable to start Paystack checkout.";
      setError(text);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <DashboardShell role="client" title="Subscription" subtitle="Review your selected package and complete payment with Paystack">
      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-2xl border border-white/8 bg-[#12161d] p-5 shadow-[0_10px_22px_rgba(0,0,0,0.2)]">
          <div className="flex items-center justify-between gap-3 border-b border-white/8 pb-4">
            <div>
              <p className="text-xs uppercase tracking-[0.12em] text-white/50">Selected plan</p>
              <h2 className="mt-1 text-2xl font-semibold text-white">{selectedPlan.name}</h2>
              <p className="mt-1 text-sm text-[#7f8a97]">{selectedPlan.summary}</p>
            </div>
            <div className="rounded-full border border-[#b7ff4a]/20 bg-[#b7ff4a]/10 px-3 py-1.5 text-xs font-semibold text-[#d7ff94]">
              {getBillingCycleLabel(selectedBillingCycle)} billing
            </div>
          </div>

          {message && (
            <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
              {message}
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {error}
            </div>
          )}

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <article className="rounded-2xl border border-white/10 bg-[#10151c] p-4">
              <div className="text-[11px] uppercase tracking-[0.12em] text-white/45">Amount due</div>
              <div className="mt-2 text-3xl font-bold text-white">{formatUsd(selectedAmount)}</div>
              <div className="mt-1 text-sm text-white/55">Billed {selectedBillingCycle === "yearly" ? "once per year" : "monthly"}.</div>
            </article>

            <article className="rounded-2xl border border-white/10 bg-[#10151c] p-4">
              <div className="text-[11px] uppercase tracking-[0.12em] text-white/45">Subscribed user</div>
              <div className="mt-2 text-lg font-semibold text-white">{profile?.full_name ?? session?.user?.email ?? "Account pending"}</div>
              <div className="mt-1 text-sm text-white/55">{profile?.email ?? session?.user?.email ?? "No email on file"}</div>
            </article>
          </div>

          <div className="mt-5 rounded-2xl border border-white/10 bg-[#10151c] p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <ShieldCheck className="h-4 w-4 text-[#b7ff4a]" />
              Plan details
            </div>
            <ul className="mt-3 space-y-2">
              {selectedPlan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2 text-sm text-white/75">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#b7ff4a]" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void handleCheckout()}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 rounded-xl bg-[#b7ff4a] px-5 py-3 text-sm font-semibold text-black shadow-[0_8px_18px_rgba(183,255,74,0.2)] hover:bg-[#c4ff67] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
              {isProcessing ? "Opening Paystack..." : "Pay with Paystack"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/dashboard/client")}
              className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
            >
              Go to dashboard
            </button>
          </div>
        </section>

        <aside className="rounded-2xl border border-white/8 bg-[#12161d] p-5 shadow-[0_10px_22px_rgba(0,0,0,0.2)]">
          <h3 className="text-lg font-semibold text-white">What happens next</h3>
          <div className="mt-4 space-y-4 text-sm text-[#7f8a97]">
            <p>Your selected package is stored on your account profile and reused when you return to the dashboard.</p>
            <p>Paystack uses the active plan, billing cycle, and your account email to create the checkout session.</p>
            <p>If payment completes, the subscription metadata is written back to your Supabase auth profile so the dashboard can read it later.</p>
          </div>
        </aside>
      </div>
    </DashboardShell>
  );
};

export default SubscriptionPage;

import { useEffect, useMemo, useState } from "react";
import { Mail, ShieldCheck, User } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import { updateMyProfile } from "@/lib/dashboardApi";
import { formatUsd, getBillingCycleLabel, getCheckoutAmount, getSubscriptionPlan, subscriptionPlans } from "@/lib/subscriptionPlans";
import { normalizeUserRole } from "@/types/auth";

const roleLabelMap = {
  client: "Client",
  reviewer: "Reviewer",
  editor: "Editor",
} as const;

const ProfilePage = () => {
  const { profile, user, session, refreshProfile } = useAuth();
  const role = normalizeUserRole(profile?.role ?? user?.user_metadata?.role);

  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [email, setEmail] = useState(profile?.email ?? user?.email ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    setFullName(profile?.full_name ?? "");
    setEmail(profile?.email ?? user?.email ?? "");
  }, [profile?.email, profile?.full_name, user?.email]);

  const initials = useMemo(() => {
    const source = fullName.trim() || email.trim() || "SO";
    return source
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }, [email, fullName]);

  const subscriptionPlan = getSubscriptionPlan(profile?.subscriptionPlanId) ?? subscriptionPlans[1];
  const subscriptionAmount = profile?.subscriptionAmountCents
    ? profile.subscriptionAmountCents / 100
    : profile?.subscriptionBillingCycle
      ? getCheckoutAmount(subscriptionPlan, profile.subscriptionBillingCycle)
      : null;

  const isSubscriptionHolder = role === "client";

  const stats = useMemo(
    () => [
      { label: "Role", value: roleLabelMap[role], change: "Access tier" },
      { label: "Account", value: profile?.id ? "Active" : "Pending", change: "Profile status" },
      { label: "Email", value: email ? "Verified" : "Missing", change: "Contact health" },
      ...(isSubscriptionHolder
        ? [
            {
              label: "Subscription",
              value: profile?.subscriptionPlanId ? subscriptionPlan.name : "Unassigned",
              change: profile?.subscriptionBillingCycle ? `${getBillingCycleLabel(profile.subscriptionBillingCycle)} plan` : "Auth profile",
            },
          ]
        : []),
    ],
    [email, isSubscriptionHolder, profile?.id, profile?.subscriptionBillingCycle, profile?.subscriptionPlanId, role],
  );

  const handleSave = async () => {
    if (!session?.access_token) return;

    setIsSaving(true);
    setError(null);
    setMessage(null);

    try {
      await updateMyProfile(session.access_token, {
        full_name: fullName.trim(),
        email: email.trim(),
      });
      await refreshProfile();
      setMessage("Profile updated successfully.");
    } catch (caughtError) {
      const text = caughtError instanceof Error ? caughtError.message : "Could not update profile";
      setError(text);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <DashboardShell
      role={role}
      title="Profile"
      subtitle="Manage your account details inside the dashboard workspace"
      stats={stats}
      mobileStatsMode="compact"
    >
      <div className="mx-auto max-w-5xl space-y-5">
        {error && <div className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-200">{error}</div>}
        {message && <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-200">{message}</div>}

        <section className="grid gap-5 lg:grid-cols-[1fr_280px]">
          <article className="rounded-2xl border border-white/8 bg-[#12161d] p-5 shadow-[0_10px_22px_rgba(0,0,0,0.2)]">
            <h2 className="text-xl font-semibold text-white">Account Details</h2>
            <p className="mt-1 text-sm text-[#7f8a97]">This profile now follows the same dashboard style as all other pages.</p>

            <div className="mt-5 grid gap-4">
              <label className="grid gap-1.5">
                <span className="text-xs font-semibold uppercase tracking-[0.08em] text-white/55">Full Name</span>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" />
                  <input
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#10151c] py-2.5 pl-10 pr-3 text-sm text-white outline-none placeholder:text-white/35"
                    placeholder="Your full name"
                  />
                </div>
              </label>

              <label className="grid gap-1.5">
                <span className="text-xs font-semibold uppercase tracking-[0.08em] text-white/55">Email</span>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" />
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#10151c] py-2.5 pl-10 pr-3 text-sm text-white outline-none placeholder:text-white/35"
                    placeholder="you@company.com"
                  />
                </div>
              </label>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3">
              <div className="text-xs text-white/50">Changes sync to your dashboard profile.</div>
              <button
                type="button"
                onClick={() => void handleSave()}
                disabled={isSaving}
                className="rounded-xl bg-[#b7ff4a] px-5 py-2.5 text-sm font-semibold text-black shadow-[0_8px_18px_rgba(183,255,74,0.2)] hover:bg-[#c4ff67] disabled:opacity-60"
              >
                {isSaving ? "Saving..." : "Save Profile"}
              </button>
            </div>
          </article>

          <aside className="rounded-2xl border border-white/8 bg-[#12161d] p-5 shadow-[0_10px_22px_rgba(0,0,0,0.2)]">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-[0.08em] text-white/70">Identity</h3>
              <ShieldCheck className="h-4 w-4 text-[#b7ff4a]" />
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#10151c] p-3">
              <div className="grid h-12 w-12 place-items-center rounded-full bg-[#b7ff4a] text-sm font-bold text-black">{initials}</div>
              <div>
                <p className="text-sm font-semibold text-white">{fullName || "Unnamed user"}</p>
                <p className="text-xs text-white/60">{roleLabelMap[role]}</p>
              </div>
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <div className="rounded-xl border border-white/10 bg-[#10151c] px-3 py-2 text-white/80">
                ID: <span className="text-white">{profile?.id?.slice(0, 8) ?? "pending"}</span>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#10151c] px-3 py-2 text-white/80">
                Status: <span className="text-white">{profile?.is_suspended ? "Suspended" : "Active"}</span>
              </div>
              {isSubscriptionHolder ? (
                <>
                  <div className="rounded-xl border border-white/10 bg-[#10151c] px-3 py-2 text-white/80">
                    Package: <span className="text-white">{profile?.subscriptionPlanId ? subscriptionPlan.name : "Not selected"}</span>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#10151c] px-3 py-2 text-white/80">
                    Billing: <span className="text-white">{profile?.subscriptionBillingCycle ? getBillingCycleLabel(profile.subscriptionBillingCycle) : "Monthly"}</span>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#10151c] px-3 py-2 text-white/80">
                    Amount: <span className="text-white">{subscriptionAmount ? formatUsd(subscriptionAmount) : "Pending"}</span>
                  </div>
                </>
              ) : (
                <div className="rounded-xl border border-white/10 bg-[#10151c] px-3 py-2 text-white/80">
                  Subscription: <span className="text-white">Not required</span>
                </div>
              )}
            </div>
          </aside>
        </section>
      </div>
    </DashboardShell>
  );
};

export default ProfilePage;

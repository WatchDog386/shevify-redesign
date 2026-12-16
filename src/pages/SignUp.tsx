import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { getPostAuthDestination } from "@/lib/oauthRedirect";

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"
    />
  </svg>
);
import {
  CUSTOM_MIN_VIDEO_COUNT,
  CUSTOM_PLAN_ID,
  CUSTOM_PRICE_PER_VIDEO,
  customPlan,
  formatUsd,
  getBillingCycleLabel,
  getCheckoutAmount,
  getCustomVideoCount,
  getSampleVideoCount,
  getSubscriptionPlan,
  subscriptionPlans,
  type BillingCycle,
} from "@/lib/subscriptionPlans";

const SignUpPage = () => {
  const navigate = useNavigate();
  const { signUp, signInWithGoogle, user, profile } = useAuth();
  const [searchParams] = useSearchParams();
  const formRef = useRef<HTMLFormElement | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const [feedbackTone, setFeedbackTone] = useState<"success" | "error" | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [showNotice, setShowNotice] = useState(true);
  const selectedPlan = useMemo(() => getSubscriptionPlan(searchParams.get("plan")) ?? subscriptionPlans[1], [searchParams]);
  const selectedBillingCycle = (searchParams.get("billing") === "monthly" ? "monthly" : "yearly") as BillingCycle;
  const selectedAmount = useMemo(() => getCheckoutAmount(selectedPlan, selectedBillingCycle), [selectedBillingCycle, selectedPlan]);

  const rawCheckoutMode = searchParams.get("mode");
  const isSampleMode = rawCheckoutMode === "sample";
  const isCustomMode = rawCheckoutMode === "custom" || isSampleMode;
  const customVideoCount = isSampleMode
    ? getSampleVideoCount(searchParams.get("videos"))
    : getCustomVideoCount(searchParams.get("videos"), CUSTOM_MIN_VIDEO_COUNT);
  const customAmount = customVideoCount * CUSTOM_PRICE_PER_VIDEO;
  const checkoutPlan = isCustomMode ? customPlan : selectedPlan;
  const checkoutBillingCycle: BillingCycle = isCustomMode ? "monthly" : selectedBillingCycle;
  const checkoutAmount = isCustomMode ? customAmount : selectedAmount;
  const paymentMethod = searchParams.get("payment") === "paypal" ? "paypal" : "paystack";

  useEffect(() => {
    setShowPassword(false);
    setShowConfirmPassword(false);
  }, []);

  const checkoutQuery = isCustomMode
    ? `mode=${isSampleMode ? "sample" : "custom"}&videos=${customVideoCount}&payment=${paymentMethod}`
    : `plan=${selectedPlan.id}&billing=${selectedBillingCycle}&payment=${paymentMethod}`;

  useEffect(() => {
    if (user && profile && !isSubmitting) {
      navigate(getPostAuthDestination(profile, checkoutQuery), { replace: true });
    }
  }, [user, profile, isSubmitting, navigate, checkoutQuery]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setFormError(null);
    setFormMessage(null);
    setFeedbackTone(null);

    // Validation
    if (!fullName.trim()) {
      setIsSubmitting(false);
      setFeedbackTone("error");
      setFormError("Please enter your full name.");
      return;
    }

    if (!email.trim()) {
      setIsSubmitting(false);
      setFeedbackTone("error");
      setFormError("Please enter your email address.");
      return;
    }

    if (password.length < 8) {
      setIsSubmitting(false);
      setFeedbackTone("error");
      setFormError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setIsSubmitting(false);
      setFeedbackTone("error");
      setFormError("Passwords do not match.");
      return;
    }

    try {
      const result = await signUp({
        email: email.trim(),
        password,
        fullName: fullName.trim(),
        role: "client",
        subscriptionPlanId: isCustomMode ? CUSTOM_PLAN_ID : selectedPlan.id,
        subscriptionBillingCycle: isCustomMode ? "monthly" : selectedBillingCycle,
        subscriptionAmountCents: isCustomMode ? customAmount * 100 : selectedAmount * 100,
        subscriptionCurrency: "USD",
      });

      setFeedbackTone("success");
      setFormMessage(
        result.requiresEmailVerification
          ? "Account created. Verify your email, then continue to your subscription checkout."
          : "Account created. Opening your subscription checkout...",
      );

      navigate(`/dashboard/client/subscription?${checkoutQuery}`, { replace: true });
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Unable to create your account.";
      setFeedbackTone("error");
      setFormError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleSubmitting(true);
    setFormError(null);
    setFormMessage(null);
    setFeedbackTone(null);

    try {
      // Preserve the selected plan/billing so the OAuth redirect can
      // continue the signup straight into the subscription checkout.
      await signInWithGoogle(checkoutQuery);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to continue with Google. Please try again.";
      setFeedbackTone("error");
      setFormError(message);
      setIsGoogleSubmitting(false);
    }
  };

  return (
    <section
      className="relative min-h-dvh overflow-hidden bg-cover bg-center bg-no-repeat px-4 py-8 text-[#24324a] sm:px-6 lg:px-8"
      style={{ backgroundImage: "url('/video.png')" }}
    >
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.58)_0%,rgba(255,255,255,0.35)_45%,rgba(255,255,255,0.52)_100%)] backdrop-blur-[1px]" />
      
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-[1100px] items-center justify-center">
        <div className="relative z-10 w-full max-w-[920px] overflow-hidden rounded-3xl sm:rounded-2xl md:rounded-xl border border-black/50 bg-[linear-gradient(90deg,#24262c_0%,#2a2c31_55%,#24262c_100%)] shadow-[0_12px_28px_rgba(0,0,0,0.35)]">
          <div className="px-4 py-5 sm:px-6 sm:py-6 md:px-8 md:py-8">
            <div className="flex flex-col items-start gap-1 sm:gap-2">
              <h1 className="text-[1.65rem] font-black leading-none sm:text-[2.1rem] md:text-[2.65rem] bg-gradient-to-r from-[#7E3AF2] to-[#6D28D9] bg-clip-text text-transparent">
                Create Account
              </h1>
              <p className="text-[0.85rem] text-white/70 sm:text-[1.05rem] md:text-[1.15rem]">
                join our community and activate your subscription
              </p>
            </div>
          </div>

          <form ref={formRef} onSubmit={handleSubmit} className="px-4 py-5 sm:px-6 sm:py-6 md:px-8 md:py-8">
            <div className="mx-auto grid max-w-[640px] gap-4 sm:gap-5 md:gap-6">
              <div className="rounded-2xl border border-white/10 bg-[#10151c] px-4 py-4 text-white shadow-[0_10px_22px_rgba(0,0,0,0.2)]">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-[0.78rem] uppercase tracking-[0.12em] text-white/45">Selected package</p>
                    <h2 className="mt-1 text-[1.05rem] font-bold text-white sm:text-[1.2rem]">
                      {isCustomMode
                        ? `${checkoutPlan.name} • ${customVideoCount} video${customVideoCount > 1 ? "s" : ""}`
                        : `${checkoutPlan.name} ${getBillingCycleLabel(checkoutBillingCycle)}`}
                    </h2>
                    <p className="mt-1 text-[0.88rem] text-white/70">
                      {isCustomMode
                        ? `${formatUsd(CUSTOM_PRICE_PER_VIDEO)} per short video edited — no subscription commitment.`
                        : checkoutPlan.summary}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-[0.78rem] uppercase tracking-[0.12em] text-white/45">Checkout amount</p>
                    <p className="mt-1 text-[1.5rem] font-black text-[#b7ff4a]">{formatUsd(checkoutAmount)}</p>
                    <p className="text-[0.82rem] text-white/55">
                      {isCustomMode
                        ? `${customVideoCount} video${customVideoCount > 1 ? "s" : ""} at ${formatUsd(CUSTOM_PRICE_PER_VIDEO)} each`
                        : checkoutBillingCycle === "yearly"
                          ? "Billed annually"
                          : "Billed monthly"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid items-center gap-2 sm:gap-4 md:grid-cols-[140px_minmax(0,1fr)] md:gap-6">
                <label htmlFor="fullName" className="text-[0.95rem] sm:text-[1rem] md:text-[1.1rem] font-semibold text-white">
                  Full Name:
                </label>
                <input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  required
                  className="h-12 w-full rounded-full border border-white/10 bg-[#1b1d22] px-4 text-[0.95rem] text-white outline-none placeholder:text-white/35 focus:border-[#7E3AF2]"
                  placeholder="John Doe"
                />
              </div>

              <div className="grid items-center gap-2 sm:gap-4 md:grid-cols-[140px_minmax(0,1fr)] md:gap-6">
                <label htmlFor="email" className="text-[0.95rem] sm:text-[1rem] md:text-[1.1rem] font-semibold text-white">
                  Email:
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  className="h-12 w-full rounded-full border border-white/10 bg-[#1b1d22] px-4 text-[0.95rem] text-white outline-none placeholder:text-white/35 focus:border-[#7E3AF2]"
                  placeholder="your@email.com"
                />
              </div>

              <div className="grid items-center gap-2 sm:gap-4 md:grid-cols-[140px_minmax(0,1fr)] md:gap-6">
                <label htmlFor="password" className="text-[0.95rem] sm:text-[1rem] md:text-[1.1rem] font-semibold text-white">
                  Password:
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    className="h-12 w-full rounded-full border border-white/10 bg-[#1b1d22] px-4 pr-12 text-[0.95rem] text-white outline-none placeholder:text-white/35 focus:border-[#7E3AF2]"
                    placeholder="Min. 8 characters"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    className="absolute inset-y-0 right-3 inline-flex items-center text-white/55"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="grid items-center gap-2 sm:gap-4 md:grid-cols-[140px_minmax(0,1fr)] md:gap-6">
                <label htmlFor="confirmPassword" className="text-[0.95rem] sm:text-[1rem] md:text-[1.1rem] font-semibold text-white">
                  Confirm:
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    required
                    className="h-12 w-full rounded-full border border-white/10 bg-[#1b1d22] px-4 pr-12 text-[0.95rem] text-white outline-none placeholder:text-white/35 focus:border-[#7E3AF2]"
                    placeholder="Confirm password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((current) => !current)}
                    className="absolute inset-y-0 right-3 inline-flex items-center text-white/55"
                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-center sm:px-5 sm:py-4">
                <label className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[0.8rem] sm:text-[0.9rem] text-white/72">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-[#7E3AF2]"
                    required
                  />
                  <span>I agree to the</span>
                  <a href="/terms" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#b7ff4a] hover:text-[#d8ff86]">
                    Terms of Service
                  </a>
                  <span>and</span>
                  <a href="/privacy-policy" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#b7ff4a] hover:text-[#d8ff86]">
                    Privacy Policy
                  </a>
                </label>
              </div>

              <div className="flex items-center gap-3">
                <span className="h-px flex-1 bg-white/15" />
                <span className="text-[0.75rem] uppercase tracking-[0.15em] text-white/50 sm:text-[0.85rem]">
                  or continue with
                </span>
                <span className="h-px flex-1 bg-white/15" />
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isGoogleSubmitting || isSubmitting}
                className="mx-auto inline-flex w-full sm:w-auto sm:min-w-[210px] items-center justify-center gap-2 rounded-full border border-white/15 bg-white px-6 py-2.5 sm:px-8 sm:py-3 text-[0.9rem] sm:text-[1rem] font-semibold text-[#24324a] shadow-[0_10px_24px_rgba(0,0,0,0.25)] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isGoogleSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <GoogleIcon />}
                {isGoogleSubmitting ? "Redirecting..." : "Continue with Google"}
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mx-auto inline-flex w-full sm:w-auto sm:min-w-[210px] items-center justify-center rounded-full bg-[linear-gradient(135deg,#7E3AF2_0%,#6D28D9_100%)] px-6 py-2.5 sm:px-8 sm:py-3 text-[0.9rem] sm:text-[1rem] font-bold text-white shadow-[0_10px_24px_rgba(126,58,242,0.28)] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70 disabled:bg-[#7E3AF2]/50"
              >
                {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Create Account"}
              </button>

              {formError && (
                <div className="mx-auto flex w-full items-center justify-between gap-3 rounded-full border border-white/10 bg-[#1b1d22] px-5 py-3 text-white/80">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-[#7E3AF2]" />
                    <span className="text-[0.98rem]">{formError}</span>
                  </div>
                  <button type="button" onClick={() => setFormError(null)} className="text-lg leading-none text-white/50">
                    ×
                  </button>
                </div>
              )}

              {formMessage && (
                <div className="mx-auto flex w-full items-center justify-between gap-3 rounded-full border border-white/10 bg-[#1b1d22] px-5 py-3 text-white/80">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#18c930]" />
                    <span className="text-[0.98rem]">{formMessage}</span>
                  </div>
                  <button type="button" onClick={() => setFormMessage(null)} className="text-lg leading-none text-white/50">
                    ×
                  </button>
                </div>
              )}

              {showNotice && (
                <div className="relative mx-auto w-full rounded-full border border-white/10 bg-[#1b1d22] px-6 py-3 text-center text-white/75">
                  <span className="text-[0.98rem]">Create an account to get started</span>
                  <button
                    type="button"
                    onClick={() => setShowNotice(false)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[0.9rem] font-bold text-white/50"
                    aria-label="Dismiss notice"
                  >
                    ×
                  </button>
                </div>
              )}

              <div className="pt-2 text-center">
                <p className="text-[0.85rem] sm:text-[0.95rem] text-white/70">
                  Already have an account?{" "}
                  <Link
                    to={`/login?${checkoutQuery}`}
                    className="font-semibold text-[#7E3AF2] hover:text-[#9d75f7]"

                  >
                    Sign in
                  </Link>
                </p>
              </div>

              <div className="pt-1 text-center text-[0.78rem] sm:text-[0.85rem] text-white/55">
                Review our{" "}
                <Link to="/terms" className="font-semibold text-[#b7ff4a] hover:text-[#d8ff86]">
                  Terms of Service
                </Link>
                {" "}and{" "}
                <Link to="/privacy-policy" className="font-semibold text-[#b7ff4a] hover:text-[#d8ff86]">
                  Privacy Policy
                </Link>
                before continuing.
              </div>

              <div className="pt-2 text-center">
                <Link
                  to="/"
                  className="inline-flex w-full sm:w-auto justify-center text-[0.85rem] sm:text-[0.9rem] font-medium text-white/60 hover:text-white transition-colors"
                >
                  ← Back to Home
                </Link>
              </div>

              <div className="pt-1 text-center text-[0.78rem] text-white/45">
                Your selected package will be carried into the subscription checkout immediately after signup.
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default SignUpPage;

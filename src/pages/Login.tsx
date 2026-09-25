import { FormEvent, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { getDashboardPath, isClientAwaitingSubscription } from "@/types/auth";
import { pickCheckoutQuery } from "@/lib/oauthRedirect";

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

const LoginPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { signIn, signInWithGoogle, profile, user } = useAuth();

  const checkoutParams = () => {
    const params = new URLSearchParams({ reason: "subscription_required" });
    const plan = searchParams.get("plan");
    const billing = searchParams.get("billing");
    if (plan) params.set("plan", plan);
    if (billing) params.set("billing", billing);
    return params.toString();
  };

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const [feedbackTone, setFeedbackTone] = useState<"success" | "error" | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    setShowPassword(false);
  }, []);

  useEffect(() => {
    if (user && profile) {
      if (profile.role === "client" && isClientAwaitingSubscription(profile)) {
        navigate(`/dashboard/client/subscription?${checkoutParams()}`, { replace: true });
        return;
      }
      navigate(getDashboardPath(profile.role), { replace: true });
    }
  }, [user, profile, navigate, searchParams]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setFormError(null);
    setFormMessage(null);
    setFeedbackTone(null);

    if (mode === "signup") {
      setIsSubmitting(false);
      setFeedbackTone("error");
      setFormError("Sign up is not enabled on this page. Please sign in or contact support.");
      return;
    }

    try {
      const role = await signIn({
        email: email.trim(),
        password,
      });

      setFeedbackTone("success");
      setFormMessage("Sign in successful. Redirecting...");

      // Allow the AuthContext to finish applying the freshly-loaded
      // profile, then evaluate subscription state. Clients without an
      // active subscription must complete checkout before they can use
      // the dashboard.
      if (role === "client" && isClientAwaitingSubscription(profile)) {
        navigate(`/dashboard/client/subscription?${checkoutParams()}`, { replace: true });
        return;
      }

      navigate(getDashboardPath(role), { replace: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to sign in. Please try again.";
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
      await signInWithGoogle(pickCheckoutQuery(window.location.search));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to sign in with Google. Please try again.";
      setFeedbackTone("error");
      setFormError(message);
      setIsGoogleSubmitting(false);
    }
  };

  // Session present (e.g. returning from Google OAuth) but the profile is
  // still loading — show a redirect state instead of flashing the form.
  if (user && !profile) {
    return (
      <section className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#24262c] px-4 text-white">
        <div className="flex flex-col items-center gap-4 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#18c930]" />
          <p className="text-[0.95rem] font-medium text-white/80">
            Signing you in...
          </p>
        </div>
      </section>
    );
  }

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
              <h1 className="text-[1.65rem] font-black leading-none sm:text-[2.1rem] md:text-[2.65rem] bg-gradient-to-r from-[#18c930] to-[#27d17f] bg-clip-text text-transparent">
                {mode === "signin" ? "Sign In" : "Create Account"}
              </h1>
              <p className="text-[0.85rem] text-white/70 sm:text-[1.05rem] md:text-[1.15rem]">
                {mode === "signin" ? "enter your credentials" : "join our community"}
              </p>
            </div>
          </div>

          <form ref={formRef} onSubmit={handleSubmit} className="px-4 py-5 sm:px-6 sm:py-6 md:px-8 md:py-8">
            <div className="mx-auto grid max-w-[640px] gap-4 sm:gap-5 md:gap-6">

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
                  className="h-12 w-full rounded-full border border-white/10 bg-[#1b1d22] px-4 text-[0.95rem] text-white outline-none placeholder:text-white/35 focus:border-[#18c930]"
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
                    className="h-12 w-full rounded-full border border-white/10 bg-[#1b1d22] px-4 pr-12 text-[0.95rem] text-white outline-none placeholder:text-white/35 focus:border-[#18c930]"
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

              <div className="hidden sm:flex flex-col gap-2 sm:gap-3 md:gap-4">
                <div className="flex justify-center">
                  <label className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#eef2f6] px-3 py-1.5 sm:px-4 sm:py-2 text-[0.8rem] sm:text-[0.9rem] text-[#536173] shadow-[0_4px_10px_rgba(0,0,0,0.18)]">
                    <input
                      type="checkbox"
                      checked={showPassword}
                      onChange={(event) => setShowPassword(event.target.checked)}
                      className="h-4 w-4 accent-[#18c930]"
                    />
                    Show password
                  </label>
                </div>

                {mode === "signin" && (
                  <div className="flex flex-col gap-2 rounded-full border border-white/10 bg-[#eef2f6] px-3 py-2 sm:px-4 sm:py-3 md:flex-row md:items-center md:justify-between md:gap-4">
                    <label className="inline-flex items-center gap-2 text-[0.85rem] sm:text-[0.95rem] text-[#35455c]">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(event) => setRememberMe(event.target.checked)}
                        className="h-4 w-4 accent-[#18c930]"
                      />
                      Keep me signed in
                    </label>
                    <Link to="/contact" className="text-[0.85rem] sm:text-[0.95rem] font-medium text-[#5678a8] hover:text-[#3f5f8a]">
                      Need help signing in?
                    </Link>
                  </div>
                )}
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
                disabled={isSubmitting || mode === "signup"}
                className="mx-auto inline-flex w-full sm:w-auto sm:min-w-[210px] items-center justify-center rounded-full bg-[#18c930] px-6 py-2.5 sm:px-8 sm:py-3 text-[0.9rem] sm:text-[1rem] font-bold text-white shadow-[0_10px_24px_rgba(24,201,48,0.28)] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70 disabled:bg-[#18c930]/50"
              >
                {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : mode === "signin" ? "Sign In" : "Sign Up"}
              </button>

              {mode === "signin" && (
                <div className="pt-2 text-center">
                  <p className="text-[0.85rem] sm:text-[0.95rem] text-white/70">
                    Don't have an account?{" "}
                    <Link
                      to="/signup"
                      className="font-semibold text-[#18c930] hover:text-[#27d17f]"
                    >
                      Create one
                    </Link>
                  </p>
                </div>
              )}

              <div className="pt-1 text-center text-[0.78rem] sm:text-[0.85rem] text-white/55">
                By signing in or creating an account, you agree to our{" "}
                <a href="/terms" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#18c930] hover:text-[#27d17f]">
                  Terms of Service
                </a>
                {" "}and{" "}
                <a href="/privacy-policy" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#18c930] hover:text-[#27d17f]">
                  Privacy Policy
                </a>
                .
              </div>

              {mode === "signup" && (
                <div className="rounded-full border border-[#ff4a44]/30 bg-[#ff4a44]/10 px-4 py-3 text-center">
                  <p className="text-[0.85rem] sm:text-[0.95rem] text-[#ff6b5a]">
                    Account creation is currently unavailable.{" "}
                    <Link
                      to="/login?redirect=signin"
                      className="font-semibold text-[#ff4a44] hover:text-[#ff5d50]"
                    >
                      Sign in instead
                    </Link>
                  </p>
                </div>
              )}

              {formError && (
                <div className="mx-auto flex w-full items-center justify-between gap-3 rounded-full border border-white/10 bg-[#1b1d22] px-5 py-3 text-white/80">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-[#ff4a44]" />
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


              <div className="pt-2 text-center">
                <Link
                  to="/"
                  className="inline-flex w-full sm:w-auto justify-center text-[0.85rem] sm:text-[0.9rem] font-medium text-white/60 hover:text-white transition-colors"
                >
                  ← Back to Home
                </Link>
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default LoginPage;

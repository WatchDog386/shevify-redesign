import { useEffect, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import {
  clearPendingOAuth,
  getInitialOAuthError,
  getPostAuthDestination,
  readPendingOAuth,
} from "@/lib/oauthRedirect";

const SIGN_IN_TIMEOUT_MS = 20000;

/**
 * Landing page for "Continue with Google". Supabase restores the session from
 * the URL; once the profile is loaded the user continues exactly as after an
 * email sign-in: clients without a plan go to checkout (keeping the plan they
 * picked), everyone else to their dashboard.
 */
const AuthCallbackPage = () => {
  const navigate = useNavigate();
  const { user, profile, isLoading, error: authError } = useAuth();
  const [oauthError] = useState(getInitialOAuthError);
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (!user || !profile) return;
    const pending = readPendingOAuth();
    clearPendingOAuth();
    navigate(getPostAuthDestination(profile, pending?.checkoutQuery), { replace: true });
  }, [user, profile, navigate]);

  useEffect(() => {
    const timer = window.setTimeout(() => setTimedOut(true), SIGN_IN_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, []);

  const failed = Boolean(oauthError) || (!isLoading && !user && timedOut) || (Boolean(authError) && !profile && timedOut);
  const message =
    oauthError ??
    authError ??
    "We couldn't complete Google sign-in. Please try again.";

  if (failed) {
    const retryQuery = readPendingOAuth()?.checkoutQuery;
    return (
      <section className="relative flex min-h-dvh items-center justify-center bg-[#24262c] px-4 text-white">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#2a2c31] p-6 text-center shadow-lg">
          <AlertCircle className="mx-auto h-8 w-8 text-rose-400" />
          <h1 className="mt-3 text-lg font-semibold">Google sign-in didn't finish</h1>
          <p className="mt-2 text-sm text-white/70">{message}</p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Link
              to={`/login${retryQuery ? `?${retryQuery}` : ""}`}
              onClick={clearPendingOAuth}
              className="rounded-xl bg-[#18c930] px-4 py-2 text-sm font-semibold text-black"
            >
              Back to sign in
            </Link>
            <Link
              to={`/signup${retryQuery ? `?${retryQuery}` : ""}`}
              onClick={clearPendingOAuth}
              className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-white"
            >
              Create an account
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative flex min-h-dvh items-center justify-center bg-[#24262c] px-4 text-white">
      <div className="flex flex-col items-center gap-4 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#18c930]" />
        <p className="text-[0.95rem] font-medium text-white/80">Signing you in with Google...</p>
      </div>
    </section>
  );
};

export default AuthCallbackPage;

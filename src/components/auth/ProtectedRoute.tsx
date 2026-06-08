import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { getDashboardPath, normalizeUserRole, type UserRole } from "@/types/auth";
import SubscriptionGuard from "./SubscriptionGuard";

interface ProtectedRouteProps {
  children: ReactNode;
  role?: UserRole;
  /**
   * When false, the route does NOT enforce an active client
   * subscription. This is needed for the subscription page itself and
   * any pages that should be reachable before checkout is complete.
   *
   * Defaults to true so every dashboard route is locked by default.
   */
  requireSubscription?: boolean;
}

const ProtectedRoute = ({ children, role, requireSubscription = true }: ProtectedRouteProps) => {
  const { isLoading, user, profile, isClientAwaitingSubscription } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="shevify-sans flex min-h-screen items-center justify-center bg-[#ecf2f9] px-6 text-[#1f2e3a]">
        <div className="header-support-font rounded-lg border border-[#c9d5e3] bg-white px-5 py-3 text-sm font-semibold shadow-sm">
          Loading workspace...
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login?mode=signin" replace state={{ from: location.pathname }} />;
  }

  const effectiveRole = normalizeUserRole(profile?.role ?? user.user_metadata?.role);

  if (profile?.is_suspended) {
    return <Navigate to="/login?mode=signin&suspended=1" replace />;
  }

  if (role && effectiveRole !== role) {
    return <Navigate to={getDashboardPath(effectiveRole)} replace />;
  }

  // Editors and reviewers are system owners and should never be blocked
  // by the subscription check. Only clients need a paid subscription
  // before they can use the dashboard.
  const isClient = effectiveRole === "client";
  const shouldEnforceSubscription = requireSubscription && isClient;

  if (shouldEnforceSubscription && isClientAwaitingSubscription) {
    // Send the user to the subscription page so they can complete
    // payment. We do not render anything from the original route while
    // the redirect is in flight.
    return <Navigate to="/dashboard/client/subscription?reason=subscription_required" replace />;
  }

  if (shouldEnforceSubscription) {
    return <SubscriptionGuard>{children}</SubscriptionGuard>;
  }

  return <>{children}</>;
};

export default ProtectedRoute;

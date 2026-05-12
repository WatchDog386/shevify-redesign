import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { getDashboardPath, normalizeUserRole, type UserRole } from "@/types/auth";

interface ProtectedRouteProps {
  children: ReactNode;
  role?: UserRole;
}

const ProtectedRoute = ({ children, role }: ProtectedRouteProps) => {
  const { isLoading, user, profile } = useAuth();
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

  return <>{children}</>;
};

export default ProtectedRoute;

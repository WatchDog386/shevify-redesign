import { lazy, Suspense, useEffect, useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import OpeningSplash from "@/components/OpeningSplash";
import PageTransition from "@/components/PageTransition";
import { AnimatePresence, useReducedMotion } from "framer-motion";
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import Index from "./pages/Index";

const ServicesPage = lazy(() => import("./pages/Services"));
const HowItWorksPage = lazy(() => import("./pages/HowItWorks"));
const PricingPage = lazy(() => import("./pages/Pricing"));
const FAQPage = lazy(() => import("./pages/FAQ"));
const ContactPage = lazy(() => import("./pages/Contact"));
const WhyPage = lazy(() => import("./pages/Why"));
const VideoShowcasePage = lazy(() => import("./pages/VideoShowcase"));
const LoginPage = lazy(() => import("./pages/Login"));
const SignUpPage = lazy(() => import("./pages/SignUp"));
const AuthCallbackPage = lazy(() => import("./pages/AuthCallback"));
const PrivacyPolicyPage = lazy(() => import("./pages/PrivacyPolicy"));
const TermsOfServicePage = lazy(() => import("./pages/TermsOfService"));
const ScheduleDemoPage = lazy(() => import("./pages/ScheduleDemo"));
const GoodsPage = lazy(() => import("./pages/Goods"));
const SuccessStoriesPage = lazy(() => import("./pages/SuccessStories"));
const NotFound = lazy(() => import("./pages/NotFound"));
const ClientDashboard = lazy(() => import("./pages/dashboard/ClientDashboard"));
const UsersPage = lazy(() => import("./pages/dashboard/UsersPage"));
const BillingPage = lazy(() => import("./pages/dashboard/BillingPage"));
const SubscriptionPage = lazy(() => import("./pages/dashboard/client/SubscriptionPage"));
const RequestsPage = lazy(() => import("./pages/dashboard/RequestsPage"));
const AnalyticsPage = lazy(() => import("./pages/dashboard/AnalyticsPage"));
const ClientMessagesPage = lazy(() => import("./pages/dashboard/client/ClientMessagesPage"));
const ClientFeedbackPage = lazy(() => import("./pages/dashboard/client/ClientFeedbackPage"));
const ClientUploadFootagePage = lazy(() => import("./pages/dashboard/client/ClientUploadFootagePage"));
const ClientProgressPage = lazy(() => import("./pages/dashboard/client/ClientProgressPage"));
const ProfilePage = lazy(() => import("./pages/dashboard/ProfilePage"));
const ReviewerDashboard = lazy(() => import("./pages/dashboard/ReviewerDashboard"));
const ReviewerUsersPage = lazy(() => import("./pages/dashboard/ReviewerUsersPage"));
const ReviewerProjectsPage = lazy(() => import("./pages/dashboard/ReviewerProjectsPage"));
const EditorOverviewPage = lazy(() => import("./pages/dashboard/editor/EditorOverviewPage"));
const EditorAssignmentsPage = lazy(() => import("./pages/dashboard/editor/EditorAssignmentsPage"));
const EditorMessagesPage = lazy(() => import("./pages/dashboard/editor/EditorMessagesPage"));
const EditorFeedbackPage = lazy(() => import("./pages/dashboard/editor/EditorFeedbackPage"));

import YoutubeAdModal from "./components/YoutubeAdModal";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { clearPendingOAuth, getPostAuthDestination, readPendingOAuth } from "@/lib/oauthRedirect";

const queryClient = new QueryClient();
const appPreloadDurationMs = 900;

const EditorDashboardRedirect = () => {
  const location = useLocation();
  const tab = new URLSearchParams(location.search).get("tab");

  if (tab === "overview") {
    return <Navigate to="/dashboard/editor/overview" replace />;
  }

  if (tab === "messages" || tab === "communication") {
    return <Navigate to="/dashboard/editor/messages" replace />;
  }

  if (tab === "assignments") {
    return <Navigate to="/dashboard/editor/assignments" replace />;
  }

  if (tab === "feedback") {
    return <Navigate to="/dashboard/editor/feedback" replace />;
  }

  return <Navigate to="/dashboard/editor/overview" replace />;
};

const ClientDashboardRedirect = () => {
  const location = useLocation();
  const tab = new URLSearchParams(location.search).get("tab");

  if (tab === "projects") {
    return <Navigate to="/dashboard/client/reports" replace />;
  }

  if (tab === "messages") {
    return <Navigate to="/dashboard/client/messages" replace />;
  }

  if (tab === "feedback") {
    return <Navigate to="/dashboard/client/feedback" replace />;
  }

  if (tab === "progress") {
    return <Navigate to="/dashboard/client/reports" replace />;
  }

  return <ClientDashboard />;
};

const ReviewerDashboardRedirect = () => {
  const location = useLocation();
  const tab = new URLSearchParams(location.search).get("tab");

  if (tab === "editors") {
    return <Navigate to="/dashboard/reviewer/editors" replace />;
  }

  if (tab === "queue") {
    return <Navigate to="/dashboard/reviewer/queue" replace />;
  }

  if (tab === "audit") {
    return <Navigate to="/dashboard/reviewer/audit" replace />;
  }

  if (tab === "users") {
    return <Navigate to="/dashboard/reviewer/users" replace />;
  }

  if (tab === "assign") {
    return <Navigate to="/dashboard/reviewer/assign" replace />;
  }

  if (tab === "projects") {
    return <Navigate to="/dashboard/reviewer/projects" replace />;
  }

  return <Navigate to="/dashboard/reviewer/queue" replace />;
};

const DashboardRedirect = () => {
  const { profile } = useAuth();

  if (!profile) {
    return <Navigate to="/login" replace />;
  }

  switch (profile.role) {
    case "client":
      return <Navigate to="/dashboard/client" replace />;
    case "reviewer":
      return <Navigate to="/dashboard/reviewer" replace />;
    case "editor":
      return <Navigate to="/dashboard/editor" replace />;
    default:
      return <Navigate to="/dashboard/client" replace />;
  }
};

/**
 * Finishes "Continue with Google" wherever Supabase lands the user (normally
 * /auth/callback, but the site root if the callback URL isn't on Supabase's
 * redirect allow-list): once the profile is loaded, continue to checkout or
 * the dashboard exactly like the email flow.
 */
const OAuthRedirect = () => {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!user || !profile) return;
    if (location.pathname === "/auth/callback") return; // handled by the page itself
    const pending = readPendingOAuth();
    if (!pending) return;
    clearPendingOAuth();
    navigate(getPostAuthDestination(profile, pending.checkoutQuery), { replace: true });
  }, [user, profile, navigate, location.pathname]);

  return null;
};

/** Like <Navigate>, but keeps the query string (e.g. ?plan=gold&billing=monthly). */
const RedirectKeepingSearch = ({ to }: { to: string }) => {
  const location = useLocation();
  return <Navigate to={`${to}${location.search}`} replace />;
};

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><Index /></PageTransition>} />
        <Route path="/services" element={<PageTransition><Suspense fallback={null}><ServicesPage /></Suspense></PageTransition>} />
        <Route path="/service" element={<Navigate to="/services" replace />} />
        <Route path="/our-services" element={<Navigate to="/services" replace />} />
        <Route path="/how-it-works" element={<PageTransition><Suspense fallback={null}><HowItWorksPage /></Suspense></PageTransition>} />
        <Route path="/pricing" element={<PageTransition><Suspense fallback={null}><PricingPage /></Suspense></PageTransition>} />
        <Route path="/portfolio" element={<PageTransition><Suspense fallback={null}><VideoShowcasePage /></Suspense></PageTransition>} />
        <Route path="/goods" element={<PageTransition><Suspense fallback={null}><GoodsPage /></Suspense></PageTransition>} />
        <Route path="/success-stories" element={<PageTransition><Suspense fallback={null}><WhyPage /></Suspense></PageTransition>} />
        <Route path="/success-stories/all" element={<PageTransition><Suspense fallback={null}><SuccessStoriesPage /></Suspense></PageTransition>} />
        <Route path="/schedule-demo" element={<PageTransition><Suspense fallback={null}><ScheduleDemoPage /></Suspense></PageTransition>} />
        <Route path="/faq" element={<PageTransition><Suspense fallback={null}><FAQPage /></Suspense></PageTransition>} />
        <Route path="/contact" element={<PageTransition><Suspense fallback={null}><ContactPage /></Suspense></PageTransition>} />
        <Route path="/login" element={<PageTransition><Suspense fallback={null}><LoginPage /></Suspense></PageTransition>} />
        <Route path="/signup" element={<PageTransition><Suspense fallback={null}><SignUpPage /></Suspense></PageTransition>} />
        <Route path="/auth/callback" element={<Suspense fallback={null}><AuthCallbackPage /></Suspense>} />
        <Route path="/privacy-policy" element={<PageTransition><Suspense fallback={null}><PrivacyPolicyPage /></Suspense></PageTransition>} />
        <Route path="/terms" element={<PageTransition><Suspense fallback={null}><TermsOfServicePage /></Suspense></PageTransition>} />
          <Route path="/policy" element={<Navigate to="/privacy-policy" replace />} />
          <Route path="/privacy" element={<Navigate to="/privacy-policy" replace />} />
          <Route path="/terms-of-service" element={<Navigate to="/terms" replace />} />
          <Route path="/terms-and-conditions" element={<Navigate to="/terms" replace />} />
          <Route
            path="/dashboard/client"
            element={
              <ProtectedRoute role="client">
                <ClientDashboardRedirect />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/client/subscription"
            element={
              <ProtectedRoute role="client" requireSubscription={false}>
                <PageTransition><Suspense fallback={null}><SubscriptionPage /></Suspense></PageTransition>
              </ProtectedRoute>
            }
          />
          <Route path="/subscription" element={<RedirectKeepingSearch to="/dashboard/client/subscription" />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardRedirect />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/users"
            element={
              <ProtectedRoute role="reviewer">
                <PageTransition><Suspense fallback={null}><UsersPage /></Suspense></PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/billing"
            element={
              <ProtectedRoute role="reviewer">
                <PageTransition><Suspense fallback={null}><BillingPage /></Suspense></PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/requests"
            element={
              <ProtectedRoute role="reviewer">
                <PageTransition><Suspense fallback={null}><RequestsPage /></Suspense></PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/analytics"
            element={
              <ProtectedRoute role="reviewer">
                <PageTransition><Suspense fallback={null}><AnalyticsPage /></Suspense></PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/client/overview"
            element={
              <ProtectedRoute role="client">
                <Navigate to="/dashboard/client" replace />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/client/messages"
            element={
              <ProtectedRoute role="client">
                <PageTransition><Suspense fallback={null}><ClientMessagesPage /></Suspense></PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/client/feedback"
            element={
              <ProtectedRoute role="client">
                <PageTransition><Suspense fallback={null}><ClientFeedbackPage /></Suspense></PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/client/upload"
            element={
              <ProtectedRoute role="client">
                <PageTransition><Suspense fallback={null}><ClientUploadFootagePage /></Suspense></PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/client/reports"
            element={
              <ProtectedRoute role="client">
                <PageTransition><Suspense fallback={null}><ClientProgressPage /></Suspense></PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/client/progress"
            element={
              <ProtectedRoute role="client">
                <Navigate to="/dashboard/client/reports" replace />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/client/profile"
            element={
              <ProtectedRoute role="client">
                <Navigate to="/dashboard/account" replace />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/account"
            element={
              <ProtectedRoute>
                <PageTransition><Suspense fallback={null}><ProfilePage /></Suspense></PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/reviewer"
            element={
              <ProtectedRoute role="reviewer">
                <ReviewerDashboardRedirect />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/reviewer/queue"
            element={
              <ProtectedRoute role="reviewer">
                <ReviewerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/reviewer/assign"
            element={
              <ProtectedRoute role="reviewer">
                <ReviewerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/reviewer/editors"
            element={
              <ProtectedRoute role="reviewer">
                <ReviewerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/reviewer/users"
            element={
              <ProtectedRoute role="reviewer">
                <PageTransition><Suspense fallback={null}><ReviewerUsersPage /></Suspense></PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/reviewer/audit"
            element={
              <ProtectedRoute role="reviewer">
                <ReviewerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/reviewer/projects"
            element={
              <ProtectedRoute role="reviewer">
                <PageTransition><Suspense fallback={null}><ReviewerProjectsPage /></Suspense></PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/editor"
            element={
              <ProtectedRoute role="editor">
                <EditorDashboardRedirect />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/editor/overview"
            element={
              <ProtectedRoute role="editor">
                <PageTransition><Suspense fallback={null}><EditorOverviewPage /></Suspense></PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/editor/assignments"
            element={
              <ProtectedRoute role="editor">
                <PageTransition><Suspense fallback={null}><EditorAssignmentsPage /></Suspense></PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/editor/messages"
            element={
              <ProtectedRoute role="editor">
                <PageTransition><Suspense fallback={null}><EditorMessagesPage /></Suspense></PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/editor/communication"
            element={
              <ProtectedRoute role="editor">
                <Navigate to="/dashboard/editor/messages" replace />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/editor/timeline"
            element={
              <ProtectedRoute role="editor">
                <Navigate to="/dashboard/editor/overview" replace />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/editor/feedback"
            element={
              <ProtectedRoute role="editor">
                <PageTransition><Suspense fallback={null}><EditorFeedbackPage /></Suspense></PageTransition>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<PageTransition><Suspense fallback={null}><NotFound /></Suspense></PageTransition>} />
        </Routes>
      </AnimatePresence>
  );
};

const App = () => {
  const shouldReduceMotion = useReducedMotion();
  const [showPreloader, setShowPreloader] = useState(!shouldReduceMotion);

  useEffect(() => {
    if (shouldReduceMotion) {
      setShowPreloader(false);
      return;
    }

    setShowPreloader(true);

    const timeoutId = window.setTimeout(() => {
      setShowPreloader(false);
    }, appPreloadDurationMs);

    return () => window.clearTimeout(timeoutId);
  }, [shouldReduceMotion]);

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} storageKey="theme">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter future={{ v7_relativeSplatPath: true, v7_startTransition: true }}>
            <AuthProvider>
              <OAuthRedirect />
              <AnimatedRoutes />

              <AnimatePresence mode="wait">
                {showPreloader && <OpeningSplash key="app-opening-splash" />}
              </AnimatePresence>
            </AuthProvider>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
};

export default App;

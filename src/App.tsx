import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import OpeningSplash from "@/components/OpeningSplash";
import { AnimatePresence, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import Index from "./pages/Index";
import ServicesPage from "./pages/Services";
import HowItWorksPage from "./pages/HowItWorks";
import PricingPage from "./pages/Pricing";
import FAQPage from "./pages/FAQ";
import ContactPage from "./pages/Contact";
import WhyPage from "./pages/Why";
import VideoShowcasePage from "./pages/VideoShowcase";
import LoginPage from "./pages/Login";
import SignUpPage from "./pages/SignUp";
import PrivacyPolicyPage from "./pages/PrivacyPolicy";
import TermsOfServicePage from "./pages/TermsOfService";
import ClientDashboard from "./pages/dashboard/ClientDashboard";
import UsersPage from "./pages/dashboard/UsersPage";
import BillingPage from "./pages/dashboard/BillingPage";
import SubscriptionPage from "./pages/dashboard/client/SubscriptionPage";
import RequestsPage from "./pages/dashboard/RequestsPage";
import AnalyticsPage from "./pages/dashboard/AnalyticsPage";
import ClientMessagesPage from "./pages/dashboard/client/ClientMessagesPage";
import ClientFeedbackPage from "./pages/dashboard/client/ClientFeedbackPage";
import ClientUploadFootagePage from "./pages/dashboard/client/ClientUploadFootagePage";
import ClientProgressPage from "./pages/dashboard/client/ClientProgressPage";
import ProfilePage from "./pages/dashboard/ProfilePage";
import ReviewerDashboard from "./pages/dashboard/ReviewerDashboard";
import ReviewerUsersPage from "./pages/dashboard/ReviewerUsersPage";
import ReviewerProjectsPage from "./pages/dashboard/ReviewerProjectsPage";
import EditorOverviewPage from "./pages/dashboard/editor/EditorOverviewPage";
import EditorAssignmentsPage from "./pages/dashboard/editor/EditorAssignmentsPage";
import EditorMessagesPage from "./pages/dashboard/editor/EditorMessagesPage";
import EditorFeedbackPage from "./pages/dashboard/editor/EditorFeedbackPage";
import ScheduleDemoPage from "./pages/ScheduleDemo";
import NotFound from "./pages/NotFound";

import YoutubeAdModal from "./components/YoutubeAdModal";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { AuthProvider, useAuth } from "@/context/AuthContext";

const queryClient = new QueryClient();
const appPreloadDurationMs = 1900;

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

const AnimatedRoutes = () => {
  const location = useLocation();
  // Removed YoutubeAdModal from global render; will be handled in Index.tsx

  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Index />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/service" element={<Navigate to="/services" replace />} />
        <Route path="/our-services" element={<Navigate to="/services" replace />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/portfolio" element={<VideoShowcasePage />} />
        <Route path="/success-stories" element={<WhyPage />} />
        <Route path="/schedule-demo" element={<ScheduleDemoPage />} />
        <Route path="/faq" element={<FAQPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsOfServicePage />} />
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
              <SubscriptionPage />
            </ProtectedRoute>
          }
        />
        <Route path="/subscription" element={<Navigate to="/dashboard/client/subscription" replace />} />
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
              <UsersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/billing"
          element={
            <ProtectedRoute role="reviewer">
              <BillingPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/requests"
          element={
            <ProtectedRoute role="reviewer">
              <RequestsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/analytics"
          element={
            <ProtectedRoute role="reviewer">
              <AnalyticsPage />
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
              <ClientMessagesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/client/feedback"
          element={
            <ProtectedRoute role="client">
              <ClientFeedbackPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/client/upload"
          element={
            <ProtectedRoute role="client">
              <ClientUploadFootagePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/client/reports"
          element={
            <ProtectedRoute role="client">
              <ClientProgressPage />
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
              <ProfilePage />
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
              <ReviewerUsersPage />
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
              <ReviewerProjectsPage />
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
              <EditorOverviewPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/editor/assignments"
          element={
            <ProtectedRoute role="editor">
              <EditorAssignmentsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/editor/messages"
          element={
            <ProtectedRoute role="editor">
              <EditorMessagesPage />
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
              <EditorFeedbackPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
    </>
  );
};

const App = () => {
  const shouldReduceMotion = useReducedMotion();
  const [showPreloader, setShowPreloader] = useState(!shouldReduceMotion);
  const [canRenderRoutes, setCanRenderRoutes] = useState(shouldReduceMotion);

  useEffect(() => {
    if (shouldReduceMotion) {
      setShowPreloader(false);
      setCanRenderRoutes(true);
      return;
    }

    setShowPreloader(true);
    setCanRenderRoutes(false);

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
              <AnimatePresence mode="wait" onExitComplete={() => setCanRenderRoutes(true)}>
                {showPreloader && <OpeningSplash key="app-opening-splash" />}
              </AnimatePresence>

              {canRenderRoutes && <AnimatedRoutes />}
            </AuthProvider>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
};

export default App;

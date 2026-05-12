import { FormEvent, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";

const LoginPage = () => {
  const [showNotice, setShowNotice] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [feedbackTone, setFeedbackTone] = useState<"success" | "error" | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const redirectTimerRef = useRef<number | null>(null);

  // const { session, profile, isLoading, signIn, signUp } = useAuth();

  // No signup mode

  // No role logic needed

  useEffect(() => {
    setShowNotice(true);
  }, []);

  useEffect(() => {
    setShowPassword(false);
  }, []);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  // Remove auto-redirect for session/profile

  const redirectToExternalDashboard = (role: "editor" | "reviewer") => {
    setFeedbackTone("success");
    setFormMessage("Login successful. Redirecting to your dashboard...");
    setIsRedirecting(true);
    if (redirectTimerRef.current !== null) {
      window.clearTimeout(redirectTimerRef.current);
    }
    redirectTimerRef.current = window.setTimeout(() => {
      if (role === "editor") {
        window.location.href = "https://www.shevify.com/editor-dashboard/";
      } else {
        window.location.href = "https://www.shevify.com/reviewer-dashboard/";
      }
    }, 900);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    window.location.href = "https://www.shevify.com/login/";
  };

  const inputClassName =
    "h-10 w-full rounded-none border border-[#b8bcc1] bg-[#e8ebee] px-3 text-[0.9rem] text-[#1f1f1f] outline-none focus:border-[#8f949a]";
  const labelClassName =
    "header-support-font text-[1.16rem] font-medium text-[#24272c] sm:text-[1.28rem] md:text-[1.38rem]";
  const rowClassName = "grid items-center gap-2 md:grid-cols-[150px_minmax(0,1fr)] md:gap-4";

  const noticeText = "Sign in as Editor or Reviewer. No sign up.";

  useEffect(() => {
    window.location.replace("https://www.shevify.com/login/");
  }, []);
  return null;
};

export default LoginPage;

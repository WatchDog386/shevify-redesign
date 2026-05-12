import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  Calendar,
  Camera,
  CreditCard,
  KeyRound,
  Mail,
  MessageCircle,
  Plus,
  Save,
  Search,
  Sparkles,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ShevifyLogoIcon from "@/components/ShevifyLogoIcon";
import { useAuth } from "@/context/AuthContext";
import { normalizeAvatarUrl } from "@/lib/avatarUrl";
import { getPayments, updateMyProfile, uploadProfileAvatar, type PaymentRecord } from "@/lib/dashboardApi";
import { supabase } from "@/lib/supabase";
import { getDashboardPath, normalizeUserRole, type UserRole } from "@/types/auth";

interface UnifiedProfileLayoutProps {
  roleOverride?: UserRole;
}

const roleBadgeMap: Record<UserRole, string> = {
  client: "bg-[#2b4a6f] text-white",
  reviewer: "bg-[#22648b] text-white",
  editor: "bg-[#4f3a88] text-white",
};

const roleLabelMap: Record<UserRole, string> = {
  client: "Client",
  reviewer: "Reviewer",
  editor: "Editor",
};

const roleSectionMap: Record<UserRole, string> = {
  client: "Customers",
  reviewer: "Review",
  editor: "Studio",
};

const roleWorkspaceMap: Record<UserRole, string> = {
  client: "Client Workspace",
  reviewer: "Reviewer Command",
  editor: "Editor Studio",
};

const metricLabelByRole: Record<UserRole, string> = {
  client: "Projects This Month",
  reviewer: "Reviews This Month",
  editor: "Deliveries This Month",
};

const donutPalette = ["#f08080", "#f6d16f", "#76d0a0", "#66aadf"];

const profileMenuByRole: Record<UserRole, Array<{ path: string; label: string }>> = {
  client: [
    { path: "/dashboard/client", label: "Dashboard" },
    { path: "/dashboard/client/messages", label: "Messages" },
    { path: "/dashboard/client/feedback", label: "Feedback" },
    { path: "/dashboard/client/upload", label: "Post Footage" },
    { path: "/dashboard/client/reports", label: "View Reports" },
    { path: "/dashboard/account", label: "My Profile" },
  ],
  reviewer: [
    { path: "/dashboard/reviewer/queue", label: "Dashboard" },
    { path: "/dashboard/reviewer/editors", label: "Editors" },
    { path: "/dashboard/reviewer/audit", label: "Audit Trail" },
    { path: "/dashboard/reviewer/users", label: "Users" },
    { path: "/dashboard/reviewer/assign", label: "Assign" },
    { path: "/dashboard/reviewer/projects", label: "Projects" },
    { path: "/dashboard/account", label: "Profile" },
  ],
  editor: [
    { path: "/dashboard/editor/overview", label: "Dashboard" },
    { path: "/dashboard/editor/assignments", label: "Assignments" },
    { path: "/dashboard/editor/messages", label: "Messages" },
    { path: "/dashboard/editor/feedback", label: "Feedback" },
    { path: "/dashboard/account", label: "Profile" },
  ],
};

const quickCreatePathByRole: Record<UserRole, string> = {
  client: "/dashboard/client/upload",
  reviewer: "/dashboard/reviewer/assign",
  editor: "/dashboard/editor/assignments",
};

const UnifiedProfileLayout = ({ roleOverride }: UnifiedProfileLayoutProps) => {
  const { profile, user, session, refreshProfile, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const role = roleOverride ?? normalizeUserRole(profile?.role ?? user?.user_metadata?.role);

  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [email, setEmail] = useState(profile?.email ?? user?.email ?? "");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState(profile?.avatar_url ?? "");
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isNoticeOpen, setIsNoticeOpen] = useState(false);
  const searchPanelRef = useRef<HTMLDivElement | null>(null);
  const noticePanelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setFullName(profile?.full_name ?? "");
    setEmail(profile?.email ?? user?.email ?? "");

    if (!avatarFile) {
      setAvatarPreviewUrl(profile?.avatar_url ?? "");
    }
  }, [profile?.full_name, profile?.email, profile?.avatar_url, user?.email, avatarFile]);

  useEffect(() => {
    return () => {
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
      }
    };
  }, [localPreviewUrl]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;

      if (searchPanelRef.current && !searchPanelRef.current.contains(target)) {
        setIsSearchFocused(false);
      }

      if (noticePanelRef.current && !noticePanelRef.current.contains(target)) {
        setIsNoticeOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  useEffect(() => {
    setIsSearchFocused(false);
    setIsNoticeOpen(false);
    setSearchQuery("");
  }, [location.pathname]);

  useEffect(() => {
    const loadPayments = async () => {
      if (!session?.access_token || role !== "client") {
        return;
      }

      try {
        const response = await getPayments(session.access_token);
        setPayments(response.slice(0, 6));
      } catch {
        setPayments([]);
      }
    };

    void loadPayments();
  }, [role, session?.access_token]);

  const completionScore = useMemo(() => {
    let score = 42;

    if (fullName.trim()) {
      score += 20;
    }

    if (email.trim()) {
      score += 18;
    }

    if (avatarPreviewUrl) {
      score += 20;
    }

    return Math.min(100, score);
  }, [fullName, email, avatarPreviewUrl]);

  const revenueThisMonth = useMemo(() => {
    return payments.reduce((total, payment) => total + payment.amount_cents, 0) / 100;
  }, [payments]);

  const workloadThisMonth = useMemo(() => {
    if (payments.length > 0) {
      return payments.length + 15;
    }

    return role === "client" ? 14 : role === "reviewer" ? 23 : 17;
  }, [payments.length, role]);

  const monthlyChartGroups = useMemo(() => {
    if (role === "reviewer") {
      return [
        { month: "March", bars: [92, 108, 86, 98] },
        { month: "April", bars: [72, 88, 64, 76] },
        { month: "May", bars: [110, 134, 92, 82] },
      ];
    }

    if (role === "editor") {
      return [
        { month: "March", bars: [82, 96, 78, 88] },
        { month: "April", bars: [66, 84, 60, 72] },
        { month: "May", bars: [102, 120, 86, 74] },
      ];
    }

    return [
      { month: "March", bars: [96, 112, 82, 92] },
      { month: "April", bars: [74, 90, 62, 78] },
      { month: "May", bars: [108, 130, 88, 72] },
    ];
  }, [role]);

  const revenueDonutGradient = "conic-gradient(#f28c8c 0deg 108deg, #f2d57f 108deg 188deg, #7acfa2 188deg 276deg, #6eb3e5 276deg 360deg)";
  const classesDonutGradient = "conic-gradient(#f2d57f 0deg 94deg, #f28c8c 94deg 198deg, #6eb3e5 198deg 286deg, #7acfa2 286deg 360deg)";
  const revenueDisplayValue = Math.max(1, Math.round(revenueThisMonth || (role === "client" ? 486 : 162)));
  const workloadDisplayValue = role === "client" ? 21 : Math.max(1, workloadThisMonth);

  const activeWorkstreams = useMemo(() => {
    if (role === "reviewer") {
      return ["Audit Queue", "Priority Assignments", "Editor QA"];
    }

    if (role === "editor") {
      return ["Timeline Assembly", "Color Grade", "Sound Polish"];
    }

    return ["Client Requests", "Asset Uploads", "Delivery Tracking"];
  }, [role]);

  const recentMilestones = useMemo(() => {
    return [
      { label: activeWorkstreams[0], day: "Thu", date: "29 May" },
      { label: activeWorkstreams[1], day: "Wed", date: "28 May" },
      { label: activeWorkstreams[2], day: "Sun", date: "5 May" },
    ];
  }, [activeWorkstreams]);

  const timelineEntries = useMemo(() => {
    const defaultEntries = [
      { title: "Project Activity", detail: "Client request updated", when: "May 15 - 7 PM", icon: Calendar },
      { title: "Milestone Added", detail: "Editorial handoff scheduled", when: "May 5 - 7 PM", icon: Calendar },
      { title: "Payment Logged", detail: "$200.00", when: "", icon: CreditCard },
      { title: "Received Message", detail: "Re: Postpidia delivery timeline", when: "", icon: Mail },
      { title: "Sent Update", detail: "Re: review notes", when: "May 6 - 8 PM", icon: MessageCircle },
    ];

    if (payments.length === 0) {
      return defaultEntries;
    }

    const paymentEntries = payments.slice(0, 5).map((payment) => ({
      title: payment.status === "paid" ? "Payment Confirmed" : "Payment Pending",
      detail: payment.request_title,
      when: `${(payment.amount_cents / 100).toFixed(2)} ${payment.currency}`,
      icon: CreditCard,
    }));

    return paymentEntries;
  }, [payments]);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        const result = reader.result;

        if (typeof result !== "string") {
          reject(new Error("Could not read image file"));
          return;
        }

        const payload = result.includes(",") ? result.split(",").pop() : result;

        if (!payload) {
          reject(new Error("Could not decode image file"));
          return;
        }

        resolve(payload);
      };

      reader.onerror = () => reject(new Error("Could not read image file"));
      reader.readAsDataURL(file);
    });
  };

  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextFile = event.target.files?.[0];

    if (!nextFile) {
      return;
    }

    if (!nextFile.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }

    if (nextFile.size > 4 * 1024 * 1024) {
      setError("Image must be 4MB or less.");
      return;
    }

    if (localPreviewUrl) {
      URL.revokeObjectURL(localPreviewUrl);
    }

    const preview = URL.createObjectURL(nextFile);
    setLocalPreviewUrl(preview);
    setAvatarFile(nextFile);
    setAvatarPreviewUrl(preview);
    setError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!session?.access_token) {
      return;
    }

    if (newPassword && newPassword !== confirmPassword) {
      setError("Password confirmation does not match.");
      return;
    }

    if (newPassword && newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    const currentFullName = profile?.full_name ?? "";
    const currentEmail = profile?.email ?? user?.email ?? "";
    const shouldUpdateName = fullName.trim() !== currentFullName;
    const shouldUpdateEmail = email.trim() && email.trim() !== currentEmail;
    const shouldUpdatePassword = Boolean(newPassword);
    const shouldUpdateAvatar = Boolean(avatarFile);

    if (!shouldUpdateName && !shouldUpdateEmail && !shouldUpdatePassword && !shouldUpdateAvatar) {
      setMessage("No changes to save.");
      setError(null);
      return;
    }

    setIsSaving(true);
    setError(null);
    setMessage(null);

    try {
      if (shouldUpdateName) {
        await updateMyProfile(session.access_token, { full_name: fullName.trim() });
      }

      if (shouldUpdateEmail) {
        const { error: emailError } = await supabase.auth.updateUser({ email: email.trim() });

        if (emailError) {
          throw new Error(emailError.message);
        }

        await updateMyProfile(session.access_token, { email: email.trim() });
      }

      if (shouldUpdatePassword) {
        const { error: passwordError } = await supabase.auth.updateUser({ password: newPassword });

        if (passwordError) {
          throw new Error(passwordError.message);
        }

        setNewPassword("");
        setConfirmPassword("");
      }

      if (shouldUpdateAvatar && avatarFile) {
        const avatarBase64 = await fileToBase64(avatarFile);
        const uploadResponse = await uploadProfileAvatar(session.access_token, {
          file_name: avatarFile.name,
          content_type: avatarFile.type,
          data_base64: avatarBase64,
        });
        const avatarUrl = normalizeAvatarUrl(uploadResponse.avatar_url);

        if (!avatarUrl) {
          throw new Error("Could not build a public avatar URL.");
        }

        if (localPreviewUrl) {
          URL.revokeObjectURL(localPreviewUrl);
          setLocalPreviewUrl(null);
        }

        setAvatarFile(null);
        setAvatarPreviewUrl(avatarUrl);
      }

      await refreshProfile();

      if (shouldUpdateEmail) {
        setMessage("Profile updated. Check your email inbox to confirm the new address.");
      } else {
        setMessage("Profile updated successfully.");
      }
    } catch (caughtError) {
      const nextError = caughtError instanceof Error ? caughtError.message : "Could not update profile";
      setError(nextError);
    } finally {
      setIsSaving(false);
    }
  };

  const firstName = profile?.full_name?.trim().split(/\s+/)[0] ?? "User";
  const profileId = (profile?.id ?? user?.id ?? "").slice(0, 8).toUpperCase();
  const dashboardPath = getDashboardPath(role);
  const quickCreatePath = quickCreatePathByRole[role] ?? dashboardPath;
  const normalizedPathname = location.pathname.replace(/\/+$/, "") || "/";
  const filteredProfileMenu = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const roleMenu = profileMenuByRole[role];

    if (!query) {
      return roleMenu.slice(0, 6);
    }

    return roleMenu.filter((item) => item.label.toLowerCase().includes(query) || item.path.toLowerCase().includes(query));
  }, [role, searchQuery]);

  const notifications = useMemo(() => {
    return timelineEntries.slice(0, 4).map((entry) => ({
      title: entry.title,
      detail: entry.detail,
      when: entry.when,
    }));
  }, [timelineEntries]);

  return (
    <div className="shevify-sans min-h-screen bg-[#e8ebef] text-[#1f2b37]">
      <header className="border-b border-[#17324d] bg-[#0b1b2c] px-3 py-2.5 sm:px-6">
        <div className="flex w-full items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-[#dce5ef]">
            <span className="header-support-font text-xs font-semibold uppercase tracking-[0.08em] text-[#9eb4ca]">{roleSectionMap[role]}</span>
            <span className="text-[#4f6982]">|</span>
            <span className="header-display-font text-sm font-semibold text-white">Profile</span>
          </div>

          <div className="hidden flex-1 items-center justify-center px-3 lg:flex">
            <div ref={searchPanelRef} className="relative w-full max-w-[440px]">
              <label className="flex w-full items-center gap-2 border border-[#2b4359] bg-[#13283c] px-3 py-1.5 text-[#9fb1c3]">
                <Search className="h-4 w-4" />
                <input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && filteredProfileMenu.length > 0) {
                      event.preventDefault();
                      navigate(filteredProfileMenu[0].path);
                    }
                  }}
                  className="header-support-font w-full bg-transparent text-xs font-semibold text-[#d3deea] outline-none placeholder:text-[#7f95ab]"
                  placeholder="Search projects, users, or tasks..."
                />
              </label>

              {isSearchFocused && filteredProfileMenu.length > 0 && (
                <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 border border-[#2b4359] bg-[#0f2234] p-1.5 shadow-[0_10px_22px_rgba(8,18,28,0.5)]">
                  {filteredProfileMenu.map((item) => (
                    <button
                      key={item.path}
                      type="button"
                      onClick={() => {
                        navigate(item.path);
                      }}
                      className="header-support-font flex w-full items-center rounded-sm px-2.5 py-2 text-left text-xs font-semibold text-[#d4e1ee] hover:bg-[#17354d]"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={dashboardPath}
              className="header-support-font inline-flex items-center gap-1 border border-[#33506a] bg-[#173148] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.07em] text-[#d6e6f6] hover:bg-[#1b3953]"
            >
              Back
            </Link>
            <button
              type="button"
              onClick={() => navigate(quickCreatePath)}
              className="header-support-font inline-flex items-center gap-1 border border-[#27445f] bg-[#173148] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.07em] text-[#d6e6f6]"
            >
              <Plus className="h-3.5 w-3.5" />
              New
            </button>
            <div ref={noticePanelRef} className="relative">
              <button
                type="button"
                onClick={() => setIsNoticeOpen((prev) => !prev)}
                className="inline-flex h-8 w-8 items-center justify-center border border-[#27445f] bg-[#173148] text-[#c6d8ea]"
              >
                <Bell className="h-4 w-4" />
              </button>

              {isNoticeOpen && (
                <div className="absolute right-0 top-[calc(100%+6px)] z-30 w-[280px] border border-[#2b4359] bg-[#0f2234] p-2 shadow-[0_10px_22px_rgba(8,18,28,0.5)]">
                  <p className="header-support-font mb-1.5 px-1 text-[0.62rem] font-bold uppercase tracking-[0.08em] text-[#8fb0cd]">Notifications</p>
                  {notifications.map((item) => (
                    <div key={`${item.title}-${item.detail}`} className="mb-1 border border-[#27435a] bg-[#132c42] px-2.5 py-2 last:mb-0">
                      <p className="header-support-font text-[0.7rem] font-bold uppercase tracking-[0.08em] text-[#dce8f4]">{item.title}</p>
                      <p className="header-support-font mt-0.5 text-xs font-semibold text-[#9eb4c8]">{item.detail}</p>
                      {item.when && <p className="header-support-font mt-0.5 text-[0.64rem] font-semibold text-[#7f96aa]">{item.when}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                void signOut();
              }}
              className="header-support-font inline-flex items-center border border-[#4d2f2f] bg-[#5f3434] px-2.5 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.08em] text-[#ffdede] hover:bg-[#6b3a3a]"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <div className="flex w-full items-start">
        <aside className="hidden w-[268px] shrink-0 flex-col border-r border-[#17324d] bg-[#0b1b2c] text-[#d6e7f4] shadow-[4px_0_18px_rgba(7,15,24,0.22)] lg:sticky lg:top-[57px] lg:flex lg:min-h-[calc(100vh-57px)]">
          <div className="border-b border-[#1f3b58] px-5 py-4">
            <Link to="/" className="header-display-font inline-flex items-center gap-2 text-[1.35rem] font-bold text-white">
              <ShevifyLogoIcon className="h-7 w-7" />
              Shevify
            </Link>
            <p className="header-support-font mt-1 text-[0.66rem] font-bold uppercase tracking-[0.15em] text-[#8faccc]">{roleWorkspaceMap[role]}</p>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-4">
            {profileMenuByRole[role].map((item) => {
              const itemPath = item.path.replace(/\/+$/, "") || "/";
              const active = itemPath === normalizedPathname;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`header-support-font mb-1.5 flex items-center rounded-md border px-3 py-2.5 text-sm font-semibold transition-colors ${
                    active
                      ? "border-[#1a7db2] bg-[#146ea2] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
                      : "border-transparent text-[#c8d7e6] hover:border-[#2b4359] hover:bg-[#13283c] hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="header-support-font mx-4 mt-auto mb-4 inline-flex rounded-md border border-[#33506a] bg-[#12293d] px-2.5 py-1.5 text-[0.64rem] font-bold uppercase tracking-[0.08em] text-[#dce7f3]">
            {roleWorkspaceMap[role]}
          </div>
        </aside>

        <main className="w-full min-w-0 flex-1 px-3 py-4 sm:px-6 lg:px-7">
        {error && (
          <div className="mb-3 border border-[#d0a6a6] bg-[#f1dddd] px-4 py-2.5 text-sm font-semibold text-[#842d2d]">{error}</div>
        )}
        {message && (
          <div className="mb-3 border border-[#a6d0b8] bg-[#e4f4eb] px-4 py-2.5 text-sm font-semibold text-[#24684b]">{message}</div>
        )}

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_290px] 2xl:grid-cols-[minmax(0,1fr)_320px] xl:items-start">
          <section className="border border-[#d6dde5] bg-white p-5 shadow-[0_12px_20px_rgba(17,31,45,0.08)]">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e6ecf2] pb-4">
              <div className="flex items-start gap-3">
                <div className="h-20 w-20 overflow-hidden rounded-full border-2 border-[#d5e0ea] bg-[#d8e3ef]">
                  {avatarPreviewUrl ? (
                    <img src={avatarPreviewUrl} alt="Profile" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs font-bold text-[#395872]">{firstName.slice(0, 2).toUpperCase()}</div>
                  )}
                </div>

                <div>
                  <h1 className="header-display-font text-[1.9rem] font-semibold leading-tight text-[#2a3440]">{profile?.full_name ?? "Profile Name"}</h1>
                  <p className="header-support-font mt-1 text-sm font-semibold text-[#5a6a78]">{profile?.email ?? user?.email ?? "No email"}</p>
                  <p className="header-support-font mt-1 text-xs font-semibold uppercase tracking-[0.08em] text-[#7f8d9b]">#{profileId || "00000000"}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="header-support-font border border-[#98b2c9] bg-[#e7eff7] px-2 py-0.5 text-[0.64rem] font-bold uppercase tracking-[0.08em] text-[#3f5b75]">
                      Shevify
                    </span>
                    <span className={`header-support-font px-2 py-0.5 text-[0.64rem] font-bold uppercase tracking-[0.08em] ${roleBadgeMap[role]}`}>
                      {roleLabelMap[role]}
                    </span>
                  </div>
                </div>
              </div>

              <label className="header-support-font inline-flex cursor-pointer items-center gap-2 border border-[#3f6282] bg-[#4f7aa0] px-3 py-2 text-[0.68rem] font-bold uppercase tracking-[0.08em] text-white hover:bg-[#456f93]">
                <Camera className="h-4 w-4" />
                Change Photo
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
              </label>
            </div>

            <div className="mt-5 grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
              <div className="grid gap-3">
                <article className="border border-[#d8dee6] bg-[#f9fbfe]">
                  <div className="border-b border-[#9cb1c4] bg-[#3f5870] px-3 py-2">
                    <p className="header-support-font text-[0.65rem] font-bold uppercase tracking-[0.08em] text-white">Active Workstreams</p>
                  </div>
                  <ul className="px-3 py-3">
                    {activeWorkstreams.map((course, index) => (
                      <li key={course} className="header-support-font mb-2 flex items-center justify-between gap-2 text-sm font-semibold text-[#475766] last:mb-0">
                        <span className="flex items-center gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#6aa3d1]" />
                          {course}
                        </span>
                        <span className={`h-1.5 w-9 rounded-full ${index === 0 ? "bg-[#f07f7f]" : index === 1 ? "bg-[#6bb3df]" : "bg-[#79ca9a]"}`} />
                      </li>
                    ))}
                  </ul>
                </article>

                <article className="border border-[#d8dee6] bg-[#f9fbfe]">
                  <div className="border-b border-[#9cb1c4] bg-[#3f5870] px-3 py-2">
                    <p className="header-support-font text-[0.65rem] font-bold uppercase tracking-[0.08em] text-white">Recent Milestones</p>
                  </div>
                  <ul className="px-3 py-3">
                    {recentMilestones.map((entry) => (
                      <li key={entry.label} className="mb-2 grid grid-cols-[1fr_auto_auto] items-center gap-2 text-xs last:mb-0">
                        <span className="header-support-font flex items-center gap-2 font-semibold text-[#4a5967]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#6ab5db]" />
                          {entry.label}
                        </span>
                        <span className="header-support-font font-semibold text-[#768695]">{entry.day}</span>
                        <span className="header-support-font font-semibold text-[#768695]">{entry.date}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <article className="border border-[#e0e6ed] bg-white p-3">
                  <p className="header-support-font text-[0.62rem] font-bold uppercase tracking-[0.08em] text-[#7f91a0]">Revenue In This Month</p>
                  <div className="mt-3 flex justify-center">
                    <div
                      className="flex h-40 w-40 items-center justify-center rounded-full"
                      style={{
                        background: revenueDonutGradient,
                      }}
                    >
                      <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white shadow-[inset_0_0_0_1px_rgba(190,201,212,0.65)]">
                        <span className="header-display-font text-[1.8rem] font-semibold text-[#4b5a67]">{revenueDisplayValue}</span>
                        <span className="header-support-font text-[0.56rem] font-bold uppercase tracking-[0.08em] text-[#93a2af]">Dollars</span>
                      </div>
                    </div>
                  </div>
                </article>

                <article className="border border-[#e0e6ed] bg-white p-3">
                  <p className="header-support-font text-[0.62rem] font-bold uppercase tracking-[0.08em] text-[#7f91a0]">{metricLabelByRole[role]}</p>
                  <div className="mt-3 flex justify-center">
                    <div
                      className="flex h-40 w-40 items-center justify-center rounded-full"
                      style={{
                        background: classesDonutGradient,
                      }}
                    >
                      <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white shadow-[inset_0_0_0_1px_rgba(190,201,212,0.65)]">
                        <span className="header-display-font text-[1.8rem] font-semibold text-[#4b5a67]">{workloadDisplayValue}</span>
                        <span className="header-support-font text-[0.56rem] font-bold uppercase tracking-[0.08em] text-[#93a2af]">Items</span>
                      </div>
                    </div>
                  </div>
                </article>

                <article className="border border-[#e0e6ed] bg-[#fcfdff] p-3 sm:col-span-2">
                  <p className="header-support-font text-[0.62rem] font-bold uppercase tracking-[0.08em] text-[#7f91a0]">Shevify Monthly Throughput</p>
                  <div className="mt-3 grid grid-cols-[28px_1fr] gap-2">
                    <div className="flex h-[138px] flex-col justify-between pb-1">
                      <span className="header-support-font text-[0.56rem] font-bold text-[#9cadba]">150</span>
                      <span className="header-support-font text-[0.56rem] font-bold text-[#9cadba]">100</span>
                      <span className="header-support-font text-[0.56rem] font-bold text-[#9cadba]">50</span>
                    </div>
                    <div>
                      <div className="relative h-[138px] border-b border-[#e1e7ee]">
                        <div className="absolute left-0 right-0 top-[32%] border-t border-[#edf2f7]" />
                        <div className="absolute left-0 right-0 top-[64%] border-t border-[#edf2f7]" />

                        <div className="absolute inset-0 flex items-end justify-between px-1">
                          {monthlyChartGroups.map((group) => (
                            <div key={group.month} className="flex w-[78px] items-end justify-center gap-1.5">
                              {group.bars.map((height, barIndex) => (
                                <div
                                  key={`${group.month}-${barIndex}`}
                                  className={`w-[11px] rounded-t ${
                                    barIndex === 0
                                      ? "bg-[#79cc9b]"
                                      : barIndex === 1
                                        ? "bg-[#f28595]"
                                        : barIndex === 2
                                          ? "bg-[#f0cf75]"
                                          : "bg-[#73b8e8]"
                                  }`}
                                  style={{ height: `${height}px` }}
                                />
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="mt-2 flex justify-between px-2">
                        {monthlyChartGroups.map((group) => (
                          <span
                            key={`${group.month}-label`}
                            className="header-support-font w-[78px] text-center text-[0.6rem] font-bold uppercase tracking-[0.06em] text-[#96a5b4]"
                          >
                            {group.month}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              </div>
            </div>

            <form className="mt-4 border border-[#d9e0e8] bg-[#f8fafd] p-4" onSubmit={handleSubmit}>
              <div className="mb-3 flex items-center gap-2 text-[#4e6378]">
                <Sparkles className="h-4 w-4" />
                <p className="header-support-font text-[0.66rem] font-bold uppercase tracking-[0.09em]">Profile Controls</p>
              </div>

              <div className="grid gap-3 lg:grid-cols-2">
                <input
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  className="header-support-font border border-[#ccd6df] bg-white px-3 py-2 text-sm font-semibold text-[#283847]"
                  placeholder="Full name"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="header-support-font border border-[#ccd6df] bg-white px-3 py-2 text-sm font-semibold text-[#283847]"
                  placeholder="Email"
                />
                <input
                  type="password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  className="header-support-font border border-[#ccd6df] bg-white px-3 py-2 text-sm font-semibold text-[#283847]"
                  placeholder="New password"
                />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="header-support-font border border-[#ccd6df] bg-white px-3 py-2 text-sm font-semibold text-[#283847]"
                  placeholder="Confirm password"
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <p className="header-support-font text-xs font-semibold text-[#5e6f7f]">Completion score: {completionScore}%</p>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="header-support-font inline-flex items-center gap-2 border border-[#3f6282] bg-[#4f7aa0] px-4 py-2 text-[0.68rem] font-bold uppercase tracking-[0.08em] text-white disabled:opacity-60"
                >
                  {isSaving ? <KeyRound className="h-4 w-4" /> : <Save className="h-4 w-4" />}
                  {isSaving ? "Saving..." : "Save Profile"}
                </button>
              </div>
            </form>
          </section>

          <aside className="border border-[#d6dde5] bg-white p-4 shadow-[0_10px_18px_rgba(17,31,45,0.06)]">
            <div className="grid gap-3">
              {timelineEntries.map((entry, index) => {
                const Icon = entry.icon;

                return (
                  <article
                    key={`${entry.title}-${index}`}
                    className="border-b border-[#edf1f5] pb-3 last:border-b-0 last:pb-0"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 rounded-full border border-[#d0dae4] bg-[#f4f8fc] p-1.5 text-[#5a7085]">
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <div>
                        <p className="header-support-font text-xs font-bold uppercase tracking-[0.08em] text-[#5a7085]">{entry.title}</p>
                        <p className="header-support-font mt-1 text-sm font-semibold text-[#2f3f4e]">{entry.detail}</p>
                        {entry.when && <p className="header-support-font mt-0.5 text-[0.68rem] font-semibold text-[#8a98a6]">{entry.when}</p>}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </aside>
        </div>
        </main>
      </div>
    </div>
  );
};

export default UnifiedProfileLayout;
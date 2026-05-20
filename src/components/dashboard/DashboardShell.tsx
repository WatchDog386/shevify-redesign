import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { type UserRole } from "@/types/auth";
import {
  Search,
  Bell,
  Menu,
  X,
  LayoutDashboard,
  MessageSquare,
  ClipboardCheck,
  CreditCard,
  Upload,
  BarChart3,
  User,
  ListChecks,
  FolderKanban,
  Users,
  ShieldCheck,
  UserCog,
} from "lucide-react";

interface DashboardShellProps {
  role: UserRole;
  title?: string;
  subtitle?: string;
  stats?: Array<{ label: string; value: string; change?: string }>; // preserved for compatibility
  children: React.ReactNode;
  hideWorkspaceHeader?: boolean;
  removeContentFrame?: boolean;
  mobileStatsMode?: "hidden" | "compact";
}

type NavItem = {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  iconTone: string;
};

const navByRole: Record<UserRole, NavItem[]> = {
  client: [
    { label: "Overview", path: "/dashboard/client", icon: LayoutDashboard, iconTone: "text-cyan-300" },
    { label: "Subscription", path: "/dashboard/client/subscription", icon: CreditCard, iconTone: "text-amber-300" },
    { label: "Messages", path: "/dashboard/client/messages", icon: MessageSquare, iconTone: "text-sky-300" },
    { label: "Feedback", path: "/dashboard/client/feedback", icon: ClipboardCheck, iconTone: "text-emerald-300" },
    { label: "Post Footage", path: "/dashboard/client/upload", icon: Upload, iconTone: "text-amber-300" },
    { label: "Reports", path: "/dashboard/client/reports", icon: BarChart3, iconTone: "text-violet-300" },
    { label: "Profile", path: "/dashboard/account", icon: User, iconTone: "text-rose-300" },
  ],
  editor: [
    { label: "Overview", path: "/dashboard/editor/overview", icon: LayoutDashboard, iconTone: "text-blue-300" },
    { label: "Assignments", path: "/dashboard/editor/assignments", icon: ListChecks, iconTone: "text-indigo-300" },
    { label: "Messages", path: "/dashboard/editor/messages", icon: MessageSquare, iconTone: "text-teal-300" },
    { label: "Feedback", path: "/dashboard/editor/feedback", icon: ClipboardCheck, iconTone: "text-green-300" },
    { label: "Profile", path: "/dashboard/account", icon: User, iconTone: "text-pink-300" },
  ],
  reviewer: [
    { label: "Dashboard", path: "/dashboard/reviewer/queue", icon: LayoutDashboard, iconTone: "text-cyan-300" },
    { label: "Assign", path: "/dashboard/reviewer/assign", icon: ListChecks, iconTone: "text-orange-300" },
    { label: "Editors", path: "/dashboard/reviewer/editors", icon: UserCog, iconTone: "text-lime-300" },
    { label: "Projects", path: "/dashboard/reviewer/projects", icon: FolderKanban, iconTone: "text-fuchsia-300" },
    { label: "Users", path: "/dashboard/reviewer/users", icon: Users, iconTone: "text-amber-300" },
    { label: "Audit", path: "/dashboard/reviewer/audit", icon: ShieldCheck, iconTone: "text-red-300" },
    { label: "Profile", path: "/dashboard/account", icon: User, iconTone: "text-violet-300" },
  ],
};

const roleLabel: Record<UserRole, string> = {
  client: "Client",
  editor: "Editor",
  reviewer: "Reviewer",
};

const DashboardShell = ({
  role,
  title,
  subtitle,
  stats,
  children,
  hideWorkspaceHeader,
  removeContentFrame,
  mobileStatsMode = "hidden",
}: DashboardShellProps) => {
  const navigate = useNavigate();
  const { signOut, profile } = useAuth();
  const location = useLocation();
  const isDark = true;
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const displayName = useMemo(() => profile?.full_name ?? profile?.email ?? "User", [profile]);
  const initials = useMemo(() => {
    const source = profile?.full_name ?? profile?.email ?? "SO";
    return source
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }, [profile?.email, profile?.full_name]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/login?mode=signin", { replace: true });
  };

  const navItems = navByRole[role];

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const isActivePath = (path: string) => {
    const current = location.pathname;

    if (path === "/dashboard/client") {
      return current === "/dashboard/client" || current === "/dashboard/client/overview";
    }

    if (path === "/dashboard/editor/overview") {
      return current === "/dashboard/editor" || current === "/dashboard/editor/overview";
    }

    if (path === "/dashboard/reviewer/queue") {
      return current === "/dashboard/reviewer" || current === "/dashboard/reviewer/queue";
    }

    return current === path || current.startsWith(`${path}/`);
  };

  const showPageHeader = Boolean(title || subtitle || (stats?.length ?? 0) > 0);
  const contentPaddingClass = removeContentFrame ? "px-3 sm:px-7" : "px-3 sm:px-5 py-5 sm:py-8";

  return (
    <div className={`min-h-screen flex ${isDark ? "bg-[#090f1c] text-white" : "bg-[#f2f6ff] text-[#0f172a]"}`}>
      <aside className={`hidden md:flex w-64 min-h-screen flex-col border-r ${isDark ? "bg-[#0b2342] text-white border-[#1f3f68]" : "bg-[#dfe9ff] text-[#0f172a] border-[#c8d8f4]"}`}>
        <div className="px-6 py-6 flex items-center justify-center">
          <button
            type="button"
            onClick={() => navigate("/dashboard", { replace: false })}
            className={`flex items-center justify-center ${isDark ? "text-white" : "text-[#0f172a]"}`}
            aria-label="Go to dashboard"
          >
            <span className={`text-3xl font-bold tracking-tight ${isDark ? "text-white" : "text-[#0f172a]"}`}>Shevify</span>
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {navItems.map((item) => {
            const active = isActivePath(item.path);
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center justify-start gap-3 rounded-xl px-4 py-2.5 text-left text-[15px] font-semibold transition ${
                  active
                    ? isDark
                      ? "bg-white/10 text-white border border-white/15"
                      : "bg-white text-[#0f172a] border border-[#c8d8f4]"
                    : isDark
                      ? "text-white/70 hover:text-white hover:bg-white/5"
                      : "text-[#334155] hover:text-[#0f172a] hover:bg-white/70"
                }`}
              >
                <span className="inline-flex w-7 items-center justify-center">
                  <Icon className={`h-5 w-5 shrink-0 ${item.iconTone}`} />
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="px-4 py-6">
          <div className={`text-sm font-medium ${isDark ? "text-white" : "text-[#0f172a]"}`}>{displayName}</div>
          <div className={`text-xs mb-3 ${isDark ? "text-white/60" : "text-[#475569]"}`}>{roleLabel[role]}</div>
          <button
            onClick={handleSignOut}
            className={`w-full rounded-xl border px-3 py-2 text-[13px] font-semibold ${
              isDark
                ? "border-white/10 bg-[#122944] text-white hover:bg-[#163556]"
                : "border-[#bfd0ef] bg-white text-[#0f172a] hover:bg-[#f8fbff]"
            }`}
          >
            Sign out
          </button>
        </div>
      </aside>

      <main className={`flex-1 overflow-x-hidden ${isDark ? "bg-[#090f1c]" : "bg-[#f2f6ff]"}`}>
        <div className={`sticky top-0 z-30 border-b px-3 py-3 md:hidden ${isDark ? "border-white/10 bg-[#090f1c]/95 backdrop-blur" : "border-[#c8d8f4] bg-[#f2f6ff]/95 backdrop-blur"}`}>
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigate("/dashboard", { replace: false })}
              className={`text-lg font-bold tracking-tight ${isDark ? "text-white" : "text-[#0f172a]"}`}
              aria-label="Go to dashboard"
            >
              Shevify
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold ${
                  isDark
                    ? "border-white/15 bg-[#122944] text-white hover:bg-[#163556]"
                    : "border-[#c8d8f4] bg-white text-[#0f172a] hover:bg-[#f8fbff]"
                }`}
                aria-label={isMobileMenuOpen ? "Hide menu" : "Show menu"}
                aria-expanded={isMobileMenuOpen}
                aria-controls="dashboard-mobile-menu"
              >
                {isMobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                Menu
              </button>
              <button className={`grid h-10 w-10 place-items-center rounded-xl border ${isDark ? "border-white/10 bg-[#122944] text-white/80 hover:bg-[#163556]" : "border-[#c8d8f4] bg-white text-[#334155] hover:bg-[#f8fbff]"}`}>
                <Bell className="h-4 w-4" />
              </button>
            </div>
          </div>

          {isMobileMenuOpen && (
            <div
              id="dashboard-mobile-menu"
              className={`mt-3 rounded-2xl border p-3 shadow-[0_12px_24px_rgba(0,0,0,0.2)] ${isDark ? "border-white/10 bg-[#0b2342]" : "border-[#c8d8f4] bg-white"}`}
            >
              <div className="mb-3 flex items-center gap-3 px-1">
                <div className="grid h-9 w-9 place-items-center rounded-full bg-[#b7ff4a] text-[10px] font-semibold text-black">{initials}</div>
                <div className="min-w-0">
                  <div className={`truncate text-[13px] font-medium ${isDark ? "text-white" : "text-[#0f172a]"}`}>{displayName}</div>
                  <div className={`text-[11px] ${isDark ? "text-white/50" : "text-[#64748b]"}`}>{roleLabel[role]}</div>
                </div>
              </div>

              <nav className="space-y-2">
                {navItems.map((item) => {
                  const active = isActivePath(item.path);
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.path}
                      type="button"
                      onClick={() => navigate(item.path)}
                      className={`w-full flex items-center justify-start gap-3 rounded-xl px-3 py-2.5 text-left text-[14px] font-semibold transition ${
                        active
                          ? isDark
                            ? "bg-white/10 text-white border border-white/15"
                            : "bg-white text-[#0f172a] border border-[#c8d8f4]"
                          : isDark
                            ? "text-white/80 hover:text-white hover:bg-white/5"
                            : "text-[#334155] hover:text-[#0f172a] hover:bg-[#f8fbff]"
                      }`}
                    >
                      <span className="inline-flex w-6 items-center justify-center">
                        <Icon className={`h-4 w-4 shrink-0 ${item.iconTone}`} />
                      </span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              <button
                onClick={handleSignOut}
                className={`mt-3 w-full rounded-xl border px-3 py-2 text-[13px] font-semibold ${
                  isDark
                    ? "border-white/10 bg-[#122944] text-white hover:bg-[#163556]"
                    : "border-[#bfd0ef] bg-white text-[#0f172a] hover:bg-[#f8fbff]"
                }`}
              >
                Sign out
              </button>
            </div>
          )}
        </div>

        {!hideWorkspaceHeader && (
          <header className="hidden md:flex items-center justify-between px-4 sm:px-5 py-3">
            <div className="flex items-center gap-3">
              <span className={`rounded-full border px-3 py-1 text-[12px] ${isDark ? "border-white/10 bg-white/5 text-white/65" : "border-[#c8d8f4] bg-white text-[#475569]"}`}>
                {roleLabel[role]}
              </span>
            </div>

            <div className="flex items-center gap-3 sm:gap-4">
              <div className={`hidden md:flex items-center gap-2 rounded-xl border px-3 py-2 w-[260px] text-sm ${isDark ? "border-white/10 bg-[#122944] text-white/65" : "border-[#c8d8f4] bg-white text-[#64748b]"}`}>
                <Search className={`h-4 w-4 ${isDark ? "text-white/55" : "text-[#64748b]"}`} />
                <input
                  placeholder="Search..."
                  className={`w-full bg-transparent text-sm outline-none ${isDark ? "text-white/85 placeholder:text-white/35" : "text-[#0f172a] placeholder:text-[#94a3b8]"}`}
                />
              </div>
              <button className={`grid h-10 w-10 place-items-center rounded-xl border ${isDark ? "border-white/10 bg-[#122944] text-white/80 hover:bg-[#163556]" : "border-[#c8d8f4] bg-white text-[#334155] hover:bg-[#f8fbff]"}`}>
                <Bell className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-[#b7ff4a] text-[11px] font-semibold text-black">{initials}</div>
                <div className="hidden sm:block leading-tight">
                  <div className={`text-[13px] font-medium truncate max-w-[160px] ${isDark ? "text-white" : "text-[#0f172a]"}`}>{displayName}</div>
                  <div className={`text-[11px] ${isDark ? "text-white/45" : "text-[#64748b]"}`}>{roleLabel[role]}</div>
                </div>
              </div>
            </div>
          </header>
        )}

        <div className={contentPaddingClass}>
          {showPageHeader && (
            <section className="mb-6">
              {(title || subtitle) && (
                <div>
                  {title && <h1 className={`text-[24px] sm:text-[30px] font-medium tracking-tight ${isDark ? "text-white" : "text-[#0f172a]"}`}>{title}</h1>}
                  {subtitle && <p className={`mt-1 text-[14px] ${isDark ? "text-[#8da0b3]" : "text-[#64748b]"}`}>{subtitle}</p>}
                </div>
              )}

              {(stats?.length ?? 0) > 0 && (
                <>
                  <div className={`${mobileStatsMode === "compact" ? "mt-4 grid grid-cols-2 gap-2 md:hidden" : "hidden"}`}>
                    {stats!.map((item) => (
                      <article
                        key={`mobile-${item.label}-${item.value}`}
                        className={`min-w-0 rounded-2xl border px-3 py-3 ${
                          isDark
                            ? "border-white/10 bg-[#121a28] shadow-[0_10px_22px_rgba(0,0,0,0.18)]"
                            : "border-[#d7e3f8] bg-white shadow-[0_10px_22px_rgba(15,23,42,0.08)]"
                        }`}
                      >
                        <div className={`text-[10px] font-semibold uppercase leading-tight tracking-[0.08em] ${isDark ? "text-[#a4b4c5]" : "text-[#64748b]"}`}>{item.label}</div>
                        <div className={`mt-1 text-[18px] font-semibold leading-none tracking-tight ${isDark ? "text-white" : "text-[#0f172a]"}`}>{item.value}</div>
                        {item.change && <div className={`mt-1 text-[10px] leading-tight ${isDark ? "text-[#8da0b3]" : "text-[#64748b]"}`}>{item.change}</div>}
                      </article>
                    ))}
                  </div>

                  <div className={`mt-6 hidden gap-4 md:grid lg:grid-cols-4 ${mobileStatsMode === "compact" ? "md:mt-6" : ""}`}>
                  {stats!.map((item) => (
                    <article
                      key={`${item.label}-${item.value}`}
                      className={`rounded-2xl border px-5 py-5 ${
                        isDark
                          ? "border-white/10 bg-[#121a28] shadow-[0_10px_22px_rgba(0,0,0,0.22)]"
                          : "border-[#d7e3f8] bg-white shadow-[0_10px_22px_rgba(15,23,42,0.08)]"
                      }`}
                    >
                      <div className={`text-[12px] tracking-[0.08em] uppercase ${isDark ? "text-[#a4b4c5]" : "text-[#64748b]"}`}>{item.label}</div>
                      <div className={`mt-3 text-[32px] leading-none tracking-tight ${isDark ? "text-white" : "text-[#0f172a]"}`}>{item.value}</div>
                      {item.change && <div className={`mt-3 text-[12px] ${isDark ? "text-[#8da0b3]" : "text-[#64748b]"}`}>{item.change}</div>}
                    </article>
                  ))}
                </div>
                </>
              )}
            </section>
          )}

          {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardShell;

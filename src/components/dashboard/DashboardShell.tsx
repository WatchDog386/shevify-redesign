import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { type UserRole } from "@/types/auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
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
  LogOut,
  ChevronDown,
  Lock,
} from "lucide-react";

interface DashboardShellProps {
  role: UserRole;
  title?: string;
  subtitle?: string;
  stats?: Array<{ label: string; value: string; change?: string }>;
  children: React.ReactNode;
  hideWorkspaceHeader?: boolean;
  removeContentFrame?: boolean;
  mobileStatsMode?: "hidden" | "compact";
  blockNavigation?: boolean;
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
  blockNavigation = false,
}: DashboardShellProps) => {
  const navigate = useNavigate();
  const { signOut, profile } = useAuth();
  const location = useLocation();
  const isDark = true;
  const [navBlocked, setNavBlocked] = useState(false);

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

  const showSidebar = true;
  const showMobileMenu = true;
  const navItems = showSidebar ? navByRole[role] : [];

  const isActivePath = (path: string) => {
    const current = location.pathname;
    if (path === "/dashboard/client") return current === "/dashboard/client" || current === "/dashboard/client/overview";
    if (path === "/dashboard/editor/overview") return current === "/dashboard/editor" || current === "/dashboard/editor/overview";
    if (path === "/dashboard/reviewer/queue") return current === "/dashboard/reviewer" || current === "/dashboard/reviewer/queue";
    return current === path || current.startsWith(`${path}/`);
  };

  const handleNavigate = (path: string) => {
    if (blockNavigation) {
      setNavBlocked(true);
      return;
    }
    navigate(path);
  };

  const showPageHeader = Boolean(title || subtitle || (stats?.length ?? 0) > 0);
  const contentPaddingClass = removeContentFrame ? "px-3 sm:px-7" : "px-3 sm:px-5 py-5 sm:py-8";

  return (
    <div className={`min-h-screen flex ${isDark ? "bg-[#090f1c] text-white" : "bg-[#f2f6ff] text-[#0f172a]"}`}>
      {showSidebar && (
        <aside className={`hidden md:flex w-64 min-h-screen flex-col border-r ${isDark ? "bg-[#0b2342] text-white border-[#1f3f68]" : "bg-[#dfe9ff] text-[#0f172a] border-[#c8d8f4]"}`}>
          <div className="px-6 py-6 flex items-center justify-center">
            <span className={`text-3xl font-bold tracking-tight ${isDark ? "text-white" : "text-[#0f172a]"}`}>Shevify</span>
          </div>
          <nav className="flex-1 px-4 py-6 space-y-2">
            {navItems.map((item) => {
              const active = isActivePath(item.path);
              const Icon = item.icon;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNavigate(item.path)}
                  className={`w-full flex items-center justify-start gap-3 rounded-xl px-4 py-2.5 text-left text-[15px] font-semibold transition ${
                    active ? "bg-white/10 text-white border border-white/15" : "text-white/70 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Icon className={`h-5 w-5 shrink-0 ${item.iconTone}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
          <div className="border-t border-white/10 p-4">
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="w-full flex items-center justify-start gap-3 rounded-xl px-4 py-2.5 text-left text-[15px] font-semibold text-white/70 transition hover:bg-red-500/10 hover:text-red-300"
            >
              <LogOut className="h-5 w-5 shrink-0 text-red-400" />
              <span>Sign out</span>
            </button>
          </div>
        </aside>
      )}

      <main className={`flex-1 overflow-x-hidden ${isDark ? "bg-[#090f1c]" : "bg-[#f2f6ff]"}`}>
        {showMobileMenu && (
          <div className="sticky top-0 z-30 border-b px-3 py-3 md:hidden border-white/10 bg-[#090f1c]/95 backdrop-blur">
            <div className="flex items-center justify-between gap-3">
              <span className="text-lg font-bold tracking-tight text-white">Shevify</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-[#122944] text-red-400"
                  aria-label="Sign out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
                <button className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-[#122944] text-white/80">
                  <Bell className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {!hideWorkspaceHeader && (
          <header className="hidden md:flex items-center justify-between px-4 sm:px-5 py-3">
            <span className={`rounded-full border px-3 py-1 text-[12px] border-white/10 bg-white/5 text-white/65`}>
              {roleLabel[role]}
            </span>
            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-2 rounded-xl border border-white/10 bg-[#122944] px-3 py-2 w-[260px] text-sm text-white/65">
                <Search className="h-4 w-4 text-white/55" />
                <input placeholder="Search..." className="w-full bg-transparent text-sm outline-none text-white/85 placeholder:text-white/35" />
              </div>
              <button className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-[#122944] text-white/80">
                <Bell className="h-4 w-4" />
              </button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button type="button" className="flex items-center gap-3 rounded-xl outline-none">
                    <div className="grid h-10 w-10 place-items-center rounded-full bg-[#b7ff4a] text-[11px] font-semibold text-black">{initials}</div>
                    <div className="hidden sm:block leading-tight text-left">
                      <div className="text-[13px] font-medium truncate max-w-[160px] text-white">{displayName}</div>
                      <div className="text-[11px] text-white/45">{roleLabel[role]}</div>
                    </div>
                    <ChevronDown className="hidden sm:block h-4 w-4 text-white/50" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 border-white/10 bg-[#0e1524] text-white shadow-[0_16px_40px_rgba(0,0,0,0.5)]">
                  <DropdownMenuLabel className="text-xs text-white/60">{displayName}</DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-white/10" />
                  <DropdownMenuItem onClick={() => navigate("/dashboard/account")} className="cursor-pointer focus:bg-white/5 focus:text-white">
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-white/10" />
                  <DropdownMenuItem onClick={() => void handleSignOut()} className="cursor-pointer text-red-400 focus:bg-red-500/10 focus:text-red-400">
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>
        )}

        <div className={contentPaddingClass}>
          <section className="mb-6">
            <h2 className="text-[22px] sm:text-[26px] font-semibold tracking-tight bg-gradient-to-r from-[#b7ff4a] to-[#27d17f] bg-clip-text text-transparent">
              Welcome back, {displayName}
            </h2>
            <p className="mt-1 text-[13px] text-[#8da0b3]">
              You're in your {roleLabel[role].toLowerCase()} workspace. Here's what's waiting for you today.
            </p>
          </section>

          {showPageHeader && (
            <section className="mb-6">
              {(title || subtitle) && (
                <div>
                  {title && <h1 className="text-[24px] sm:text-[30px] font-medium tracking-tight text-white">{title}</h1>}
                  {subtitle && <p className="mt-1 text-[14px] text-[#8da0b3]">{subtitle}</p>}
                </div>
              )}
              {(stats?.length ?? 0) > 0 && (
                <div className="mt-6 hidden gap-4 md:grid lg:grid-cols-4">
                  {stats!.map((item) => (
                    <article key={item.label} className="rounded-2xl border border-white/10 bg-[#121a28] px-5 py-5">
                      <div className="text-[12px] uppercase text-[#a4b4c5]">{item.label}</div>
                      <div className="mt-3 text-[32px] leading-none tracking-tight text-white">{item.value}</div>
                      {item.change && <div className="mt-3 text-[12px] text-[#8da0b3]">{item.change}</div>}
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}
          {children}
        </div>
      </main>

      <Dialog open={navBlocked} onOpenChange={setNavBlocked}>
        <DialogContent className="sm:max-w-md border-[#1f3f68] bg-[#0e1524] text-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-white">
              <Lock className="h-5 w-5 text-amber-400" />
              Payment required
            </DialogTitle>
            <DialogDescription className="text-white/70">
              You need to complete your subscription payment before you can access your dashboard.
              Please complete the payment on this page to unlock the full client workspace.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <button
              type="button"
              onClick={() => setNavBlocked(false)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[linear-gradient(135deg,#b7ff4a_0%,#d8ff86_100%)] px-5 py-2.5 text-sm font-semibold text-black"
            >
              Continue to payment
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DashboardShell;

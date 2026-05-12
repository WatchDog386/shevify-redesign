import { useEffect, useMemo, useRef, useState } from "react";
import {
  BarChart3,
  Bell,
  ClipboardList,
  FileSearch,
  FolderKanban,
  LayoutDashboard,
  MessageSquare,
  Plus,
  Search,
  Star,
  UploadCloud,
  UserCircle2,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ShevifyLogoIcon from "@/components/ShevifyLogoIcon";
import { useAuth } from "@/context/AuthContext";
import { type UserRole } from "@/types/auth";

interface DashboardStat {
  label: string;
  value: string;
  change?: string;
}

interface DashboardShellProps {
  role: UserRole;
  title: string;
  subtitle: string;
  stats: DashboardStat[];
  children: React.ReactNode;
  hideWorkspaceHeader?: boolean;
  removeContentFrame?: boolean;
}

const roleDisplayMap: Record<
  UserRole,
  {
    section: string;
    workspace: string;
    badge: string;
  }
> = {
  client: {
    section: "Customers",
    workspace: "Client Workspace",
    badge: "bg-[#2b4a6f] text-white",
  },
  reviewer: {
    section: "Review",
    workspace: "Reviewer Command",
    badge: "bg-[#22648b] text-white",
  },
  editor: {
    section: "Studio",
    workspace: "Editor Studio",
    badge: "bg-[#4f3a88] text-white",
  },
};

const menuByRole: Record<UserRole, Array<{ path: string; label: string; icon: LucideIcon }>> = {
  client: [
    { path: "/dashboard/client", label: "Dashboard", icon: LayoutDashboard },
    { path: "/dashboard/client/messages", label: "Messages", icon: MessageSquare },
    { path: "/dashboard/client/feedback", label: "Feedback", icon: Star },
    { path: "/dashboard/client/upload", label: "Post Footage", icon: UploadCloud },
    { path: "/dashboard/client/reports", label: "View Reports", icon: BarChart3 },
    { path: "/dashboard/account", label: "My Profile", icon: UserCircle2 },
  ],
  reviewer: [
    { path: "/dashboard/reviewer/queue", label: "Dashboard", icon: LayoutDashboard },
    { path: "/dashboard/reviewer/editors", label: "Editors", icon: Users },
    { path: "/dashboard/reviewer/audit", label: "Audit Trail", icon: FileSearch },
    { path: "/dashboard/reviewer/users", label: "Users", icon: Users },
    { path: "/dashboard/reviewer/assign", label: "Assign", icon: ClipboardList },
    { path: "/dashboard/reviewer/projects", label: "Projects", icon: FolderKanban },
    { path: "/dashboard/account", label: "Profile", icon: UserCircle2 },
  ],
  editor: [
    { path: "/dashboard/editor/overview", label: "Dashboard", icon: LayoutDashboard },
    { path: "/dashboard/editor/assignments", label: "Assignments", icon: ClipboardList },
    { path: "/dashboard/editor/messages", label: "Messages", icon: MessageSquare },
    { path: "/dashboard/editor/feedback", label: "Feedback", icon: Star },
    { path: "/dashboard/account", label: "Profile", icon: UserCircle2 },
  ],
};

const quickCreatePathByRole: Record<UserRole, string> = {
  client: "/dashboard/client/upload",
  reviewer: "/dashboard/reviewer/assign",
  editor: "/dashboard/editor/assignments",
};

const DashboardShell = ({
  role,
  title,
  subtitle,
  stats,
  children,
  hideWorkspaceHeader = false,
  removeContentFrame = false,
}: DashboardShellProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const roleDisplay = roleDisplayMap[role];
  const normalizedPathname = location.pathname.replace(/\/+$/, "") || "/";
  const dashboardPath = menuByRole[role][0]?.path ?? "/dashboard/account";
  const quickCreatePath = quickCreatePathByRole[role] ?? dashboardPath;
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isNoticeOpen, setIsNoticeOpen] = useState(false);
  const searchPanelRef = useRef<HTMLDivElement | null>(null);
  const noticePanelRef = useRef<HTMLDivElement | null>(null);

  const filteredMenuItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const roleMenu = menuByRole[role];

    if (!query) {
      return roleMenu.slice(0, 6);
    }

    return roleMenu.filter((item) => item.label.toLowerCase().includes(query) || item.path.toLowerCase().includes(query));
  }, [role, searchQuery]);

  const notifications = useMemo(() => {
    if (stats.length > 0) {
      return stats.slice(0, 3).map((stat) => ({
        title: stat.label,
        detail: stat.change ?? "Current snapshot",
      }));
    }

    return [
      { title: "Workspace Online", detail: "All services are operating normally" },
      { title: "No Pending Alerts", detail: "You are all caught up" },
    ];
  }, [stats]);

  const isNavItemActive = (itemPath: string) => {
    const [itemPathname] = itemPath.split("?");
    const normalizedItemPathname = itemPathname.replace(/\/+$/, "") || "/";

    return normalizedItemPathname === normalizedPathname;
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/login?mode=signin", { replace: true });
  };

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

  return (
    <div className="shevify-sans min-h-screen bg-[#e8ebef] text-[#1f2b37]">
      <header className="border-b border-[#17324d] bg-[#0b1b2c] px-3 py-2.5 sm:px-6">
        <div className="flex w-full items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-[#dce5ef]">
            <span className="header-support-font text-xs font-semibold uppercase tracking-[0.08em] text-[#9eb4ca]">{roleDisplay.section}</span>
            <span className="text-[#4f6982]">|</span>
            <span className="header-display-font text-sm font-semibold text-white">{title}</span>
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
                    if (event.key === "Enter" && filteredMenuItems.length > 0) {
                      event.preventDefault();
                      navigate(filteredMenuItems[0].path);
                    }
                  }}
                  className="header-support-font w-full bg-transparent text-xs font-semibold text-[#d3deea] outline-none placeholder:text-[#7f95ab]"
                  placeholder="Search workspace..."
                />
              </label>

              {isSearchFocused && filteredMenuItems.length > 0 && (
                <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 border border-[#2b4359] bg-[#0f2234] p-1.5 shadow-[0_10px_22px_rgba(8,18,28,0.5)]">
                  {filteredMenuItems.map((item) => {
                    const NavIcon = item.icon;

                    return (
                      <button
                        key={item.path}
                        type="button"
                        onClick={() => {
                          navigate(item.path);
                        }}
                        className="header-support-font flex w-full items-center gap-2 rounded-sm px-2.5 py-2 text-left text-xs font-semibold text-[#d4e1ee] hover:bg-[#17354d]"
                      >
                        <NavIcon className="h-3.5 w-3.5" />
                        {item.label}
                      </button>
                    );
                  })}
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
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                void handleSignOut();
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
            <p className="header-support-font mt-1 text-[0.66rem] font-bold uppercase tracking-[0.15em] text-[#8faccc]">{roleDisplay.workspace}</p>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-4">
            {menuByRole[role].map((item) => {
              const active = isNavItemActive(item.path);
              const NavIcon = item.icon;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`header-support-font mb-1.5 flex items-center gap-2 rounded-md border px-3 py-2.5 text-sm font-semibold transition-colors ${
                    active
                      ? "border-[#1a7db2] bg-[#146ea2] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
                      : "border-transparent text-[#c8d7e6] hover:border-[#2b4359] hover:bg-[#13283c] hover:text-white"
                  }`}
                >
                  <NavIcon className="h-4.5 w-4.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className={`header-support-font mx-4 mt-auto mb-4 inline-flex rounded-md border border-[#33506a] px-2.5 py-1.5 text-[0.64rem] font-bold uppercase tracking-[0.08em] ${roleDisplay.badge}`}>
            {roleDisplay.workspace}
          </div>
        </aside>

        <main className="w-full min-w-0 flex-1 px-3 py-4 sm:px-6 lg:px-7">
          {removeContentFrame ? (
            <section className="grid gap-4">{children}</section>
          ) : (
            <section className="border border-[#d6dde5] bg-white p-5 shadow-[0_12px_20px_rgba(17,31,45,0.08)]">
              {!hideWorkspaceHeader && (
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e6ecf2] pb-4">
                  <div>
                    <p className="header-support-font text-[0.66rem] font-bold uppercase tracking-[0.09em] text-[#5a6a78]">Workspace View</p>
                    <h1 className="header-display-font text-[1.75rem] font-semibold leading-tight text-[#2a3440]">{title}</h1>
                    <p className="header-support-font mt-1 text-sm font-semibold text-[#5a6a78]">{subtitle}</p>
                  </div>
                  <span className={`header-support-font px-2 py-0.5 text-[0.64rem] font-bold uppercase tracking-[0.08em] ${roleDisplay.badge}`}>{role}</span>
                </div>
              )}

              {stats.length > 0 && (
                <section className={`${hideWorkspaceHeader ? "mt-0" : "mt-4"} grid gap-3 sm:grid-cols-2 xl:grid-cols-4`}>
                  {stats.map((stat) => (
                    <article key={stat.label} className="border border-[#e0e6ed] bg-[#fcfdff] p-3">
                      <p className="header-support-font text-[0.62rem] font-bold uppercase tracking-[0.08em] text-[#7f91a0]">{stat.label}</p>
                      <p className="header-display-font mt-1 text-[1.55rem] font-semibold leading-none text-[#4b5a67]">{stat.value}</p>
                      <p className="header-support-font mt-2 text-xs font-semibold text-[#7f8f9d]">{stat.change ?? "Current snapshot"}</p>
                    </article>
                  ))}
                </section>
              )}

              <section className={`${stats.length > 0 ? "mt-4" : "mt-0"} grid gap-4`}>{children}</section>
            </section>
          )}
        </main>
      </div>
    </div>
  );
};

export default DashboardShell;

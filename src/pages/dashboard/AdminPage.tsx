import { Bell, LayoutDashboard, Users, CreditCard, Flag, BarChart3, Search, MoreHorizontal } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const kpis = [
  { label: "ACTIVE USERS", value: "3,389", delta: "+12.4%", hint: "vs last 30d" },
  { label: "VIDEOS RENDERED", value: "48,201", delta: "+6.8%", hint: "vs last 30d" },
  { label: "STORAGE USED", value: "184 TB", delta: "+3.1%", hint: "vs last 30d" },
  { label: "MRR", value: "$112,611", delta: "+11.9%", hint: "vs last 30d" },
];

const tabs = [
  { label: "Users", icon: Users, active: false },
  { label: "Billing", icon: CreditCard, active: false },
  { label: "Analytics", icon: BarChart3, active: false },
  { label: "Moderation", icon: Flag, active: true },
];

const moderationItems = [
  { id: "v_8821", title: "Untitled Cut — vlog_oct.mp4", reason: "Copyrighted audio", user: "mira@vlog.de", time: "2h ago", severity: "high" },
  { id: "v_8807", title: "Wedding Highlight v3", reason: "User flag — spam", user: "noor@brand.io", time: "5h ago", severity: "medium" },
  { id: "v_8790", title: "Product Launch Teaser", reason: "Automated: nudity model", user: "ava@kino.co", time: "1d ago", severity: "medium" },
];

const AdminPage = () => {
  const { profile } = useAuth();
  const initials = (profile?.full_name ?? profile?.email ?? "SO").split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen bg-[#090c11] text-white overflow-auto">
      <header className="flex items-center justify-between px-4 sm:px-5 py-3">
        <div className="flex items-center gap-3">
          <div className="text-[18px] font-semibold tracking-tight">Admin Console</div>
          <span className="rounded-full border border-white/10 bg-white/3 px-3 py-1 text-[12px] text-white/55">Demo</span>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden md:flex items-center gap-2 rounded-xl border border-white/10 bg-[#10151c] px-3 py-2 w-[260px] text-sm text-white/45">
            <Search className="h-4 w-4" />
            <span>Search...</span>
          </div>
          <button className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-[#10151c] text-white/80">
            <Bell className="h-4.5 w-4.5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-full bg-[#b7ff4a] text-[11px] font-semibold text-black">{initials}</div>
            <div className="leading-tight">
              <div className="text-[13px] font-medium text-white">Sam O'Neil</div>
              <div className="text-[11px] text-white/45">Operator</div>
            </div>
          </div>
        </div>
      </header>

      <main className="px-6 sm:px-8 py-6 sm:py-8 min-h-[calc(100vh-4rem)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-[28px] sm:text-[34px] font-medium tracking-tight text-white">Platform overview</h1>
            <p className="mt-1 text-[14px] text-[#7f8a97]">Everything happening across KINO/CUT, at a glance.</p>
          </div>

          <button className="mt-1 rounded-xl bg-[#b7ff4a] px-5 py-3 text-[14px] font-medium text-black shadow-[0_8px_18px_rgba(183,255,74,0.2)] hover:bg-[#c4ff67]">
            Invite admin
          </button>
        </div>

        <section className="mt-10 grid gap-4 lg:grid-cols-4">
          {kpis.map((card) => (
            <article key={card.label} className="rounded-2xl border border-white/8 bg-[#12161d] px-5 py-5 shadow-[0_10px_22px_rgba(0,0,0,0.2)]">
              <div className="text-[12px] tracking-[0.08em] text-[#98a3b0]">{card.label}</div>
              <div className="mt-3 text-[32px] leading-none tracking-tight text-white">{card.value}</div>
              <div className="mt-3 text-[12px] text-[#4fe18f]"><span className="font-medium">{card.delta}</span> <span className="text-[#7f8a97] ml-1">{card.hint}</span></div>
            </article>
          ))}
        </section>

        <div className="mt-8 inline-flex rounded-2xl border border-white/8 bg-[#0f141b] p-1 shadow-[0_8px_18px_rgba(0,0,0,0.2)]">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.label}
                className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-[13px] font-medium transition ${tab.active ? "bg-[#131923] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)]" : "text-[#98a3b0] hover:text-white"}`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <section className="mt-8 space-y-3">
          {moderationItems.map((item) => (
            <article key={item.id} className="flex items-center gap-4 rounded-2xl border border-white/8 bg-[#12161d] px-5 py-5 shadow-[0_10px_22px_rgba(0,0,0,0.2)]">
              <span className={`h-2.5 w-2.5 rounded-full ${item.severity === "high" ? "bg-[#ff5252]" : "bg-[#ffbb2f]"}`} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="truncate text-[16px] font-semibold text-white">{item.title}</span>
                  <span className="rounded-full border border-white/10 bg-black/20 px-2 py-0.5 text-[11px] font-semibold text-white/85">{item.id}</span>
                </div>
                <div className="mt-1 text-[12px] text-[#8f98a3]">{item.reason} · reported by {item.user} · {item.time}</div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button className="rounded-xl border border-white/10 bg-[#0e131a] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#111821]">
                  Review
                </button>
                <button className="rounded-xl bg-[#ff4b54] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#ff5d65]">
                  Remove
                </button>
              </div>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
};

export default AdminPage;

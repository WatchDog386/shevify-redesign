import DashboardShell from "@/components/dashboard/DashboardShell";
import { useState, useMemo, useEffect } from "react";
import { Activity, ClipboardList, AlertTriangle, Users } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getManagedUsers, setManagedUserSuspended, deleteManagedUser } from "@/lib/dashboardSupabase";

type UserRow = {
  id: string;
  name: string;
  email: string;
  role: string;
  plan?: string;
  status: "Active" | "Suspended" | "Invited";
  joined?: string;
};

const sampleUsers: UserRow[] = [
  { id: "1", name: "Ava Martin", email: "ava@kino.co", role: "User", plan: "Pro", status: "Active", joined: "2025-08-12" },
  { id: "2", name: "Leo Tanaka", email: "leo@studio.tv", role: "Editor", plan: "—", status: "Active", joined: "2025-06-03" },
  { id: "3", name: "Noor Hassan", email: "noor@brand.io", role: "User", plan: "Studio", status: "Active", joined: "2025-09-21" },
  { id: "4", name: "Diego Rivera", email: "diego@cut.fm", role: "Editor", plan: "—", status: "Active", joined: "2025-04-17" },
  { id: "5", name: "Mira Köhler", email: "mira@vlog.de", role: "User", plan: "Starter", status: "Suspended", joined: "2025-11-02" },
  { id: "6", name: "Sam O'Neil", email: "sam@reel.ai", role: "Admin", plan: "—", status: "Active", joined: "2024-12-09" },
];

const StatusPill = ({ status }: { status: UserRow["status"] }) => {
  const className = useMemo(() => {
    switch (status) {
      case "Active":
        return "text-emerald-400";
      case "Suspended":
        return "text-rose-400";
      default:
        return "text-white/55";
    }
  }, [status]);

  return <span className={className}>{status}</span>;
};

const UsersPage = () => {
  const { session } = useAuth();
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState<UserRow[]>(sampleUsers);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!session?.access_token) return;
      setIsLoading(true);
      try {
        const res = await getManagedUsers(session.access_token);
        setUsers(
          res.users.map((u) => ({
            id: u.id,
            name: u.full_name ?? "",
            email: u.email ?? "",
            role: u.role === "editor" ? "Editor" : u.role === "reviewer" ? "Editor" : "User",
            plan: undefined,
            status: u.is_suspended ? "Suspended" : "Active",
            joined: u.created_at ?? undefined,
          })),
        );
        setError(null);
      } catch (err) {
        setError((err as Error)?.message ?? String(err));
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, [session]);

  const filtered = useMemo(() => {
    if (!query) return users;
    const q = query.toLowerCase();
    return users.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
  }, [query, users]);

  return (
    <DashboardShell role="reviewer" title="Users" subtitle="Manage application users">
      <div className="w-full p-2 md:p-3 text-white bg-transparent min-h-[calc(100vh-4rem)] overflow-visible">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-white">Users</h2>
            <p className="text-[11px] text-[#7f8a97] mt-0.5">Manage application users and access controls.</p>
          </div>
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <button className="rounded-xl bg-[#b7ff4a] px-4 py-2 text-[13px] font-medium text-black shadow-[0_8px_18px_rgba(183,255,74,0.14)] hover:bg-[#c4ff67]">+ Invite user</button>
          </div>
        </div>

        {/* Top stat cards to match reviewer UI */}
        <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total Users", value: `${users.length}`, icon: Activity, tone: "bg-cyan-600 text-white" },
            { label: "Editors", value: `${users.filter(u => u.role === 'Editor').length}`, icon: ClipboardList, tone: "bg-emerald-600 text-white" },
            { label: "Suspended", value: `${users.filter(u => u.status === 'Suspended').length}`, icon: AlertTriangle, tone: "bg-amber-500 text-slate-900" },
            { label: "Admins", value: `${users.filter(u => u.role === 'Admin').length}`, icon: Users, tone: "bg-rose-600 text-white" },
          ].map((card) => {
            const Icon = card.icon as any;
            return (
              <article key={card.label} className={`relative overflow-hidden rounded-lg shadow-sm transition-shadow hover:shadow-md ${card.tone}`}>
                <div className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs opacity-80">{card.label}</div>
                      <div className="text-2xl font-semibold mt-1">{card.value}</div>
                    </div>
                    <div className="opacity-80">
                      <Icon className="h-6 w-6" />
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-6">
          <div className="rounded-2xl border border-white/8 bg-[#12161d] text-white overflow-hidden shadow-[0_10px_22px_rgba(0,0,0,0.2)]">
            <div className="overflow-x-auto">
              <div className="min-w-[760px]">
                <div className="grid grid-cols-6 gap-4 px-6 py-3 text-xs text-white/55 border-b border-white/8 bg-[#0f141b]">
                  <div className="col-span-2">Member</div>
                  <div>Role</div>
                  <div>Plan</div>
                  <div>Status</div>
                  <div className="text-right">Joined</div>
                </div>

                <div>
              {isLoading && <div className="px-6 py-4 text-white/55">Loading users...</div>}
              {error && <div className="px-6 py-4 text-rose-300">{error}</div>}
              {filtered.map((u) => (
                <div key={u.id} className="grid grid-cols-6 gap-4 px-6 py-4 items-center border-b border-white/8 hover:bg-white/5">
                  <div className="col-span-2">
                    <div className="font-medium text-white">{u.name}</div>
                    <div className="text-xs text-white/55">{u.email}</div>
                  </div>

                  <div>
                    <div className="inline-block rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/85">{u.role}</div>
                  </div>

                  <div className="text-sm text-white/55">{u.plan ?? "—"}</div>

                  <div>
                    <StatusPill status={u.status} />
                  </div>

                  <div className="text-right text-sm text-white/55 flex items-center justify-end gap-3">
                    <div>{u.joined}</div>
                    <button
                      onClick={async () => {
                        if (!session?.access_token) return;
                        try {
                          await setManagedUserSuspended(session.access_token, u.id, u.status !== "Suspended");
                          setUsers((prev) => prev.map((p) => (p.id === u.id ? { ...p, status: p.status === "Suspended" ? "Active" : "Suspended" } : p)));
                        } catch (err) {
                          console.error(err);
                        }
                      }}
                      className="text-sm text-white/65 hover:text-white"
                    >
                      {u.status === "Suspended" ? "Unsuspend" : "Suspend"}
                    </button>
                    <button
                      onClick={async () => {
                        if (!session?.access_token) return;
                        try {
                          await deleteManagedUser(session.access_token, u.id);
                          setUsers((prev) => prev.filter((p) => p.id !== u.id));
                        } catch (err) {
                          console.error(err);
                        }
                      }}
                      className="text-sm text-rose-600 hover:text-rose-800"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
};

export default UsersPage;

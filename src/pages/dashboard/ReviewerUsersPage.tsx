import { FormEvent, useEffect, useMemo, useState } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import {
  createManagedUser,
  deleteManagedUser,
  getManagedUsers,
  setManagedUserSuspended,
  type ManagedUserRecord,
  type ManagedUserRoleCounts,
} from "@/lib/dashboardApi";

type CreateRole = "client" | "reviewer" | "editor";

const emptyCounts: ManagedUserRoleCounts = {
  client: 0,
  reviewer: 0,
  editor: 0,
  suspended: 0,
  total: 0,
};

const rolePill: Record<CreateRole, string> = {
  client: "bg-cyan-500/10 text-cyan-200 border border-cyan-500/20",
  reviewer: "bg-blue-500/10 text-blue-200 border border-blue-500/20",
  editor: "bg-violet-500/10 text-violet-200 border border-violet-500/20",
};

const ReviewerUsersPage = () => {
  const { session, profile } = useAuth();
  const [users, setUsers] = useState<ManagedUserRecord[]>([]);
  const [counts, setCounts] = useState<ManagedUserRoleCounts>(emptyCounts);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<CreateRole>("client");
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [activeUserId, setActiveUserId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const load = async (accessToken: string) => {
    const response = await getManagedUsers(accessToken);
    setUsers(response.users);
    setCounts(response.role_counts);
  };

  useEffect(() => {
    const bootstrap = async () => {
      if (!session?.access_token) {
        return;
      }

      setIsLoading(true);

      try {
        await load(session.access_token);
        setError(null);
      } catch (caughtError) {
        const message = caughtError instanceof Error ? caughtError.message : "Unable to load users";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    void bootstrap();
  }, [session?.access_token]);

  const stats = useMemo(
    () => [
      { label: "Total Users", value: `${counts.total}`, change: "All roles" },
      { label: "Clients", value: `${counts.client}`, change: "Client accounts" },
      { label: "Reviewers", value: `${counts.reviewer}`, change: "Reviewer accounts" },
      { label: "Editors", value: `${counts.editor}`, change: "Editor accounts" },
      { label: "Suspended", value: `${counts.suspended}`, change: "Access disabled" },
    ],
    [counts],
  );

  const handleCreateUser = async (event: FormEvent) => {
    event.preventDefault();

    if (!session?.access_token) {
      return;
    }

    setIsCreating(true);

    try {
      await createManagedUser(session.access_token, {
        email: email.trim(),
        full_name: name.trim(),
        role,
        password,
      });
      await load(session.access_token);
      setActionMessage("User created successfully.");
      setError(null);
      setName("");
      setEmail("");
      setPassword("");
      setRole("client");
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Could not create user";
      setError(message);
    } finally {
      setIsCreating(false);
    }
  };

  const handleSuspendToggle = async (user: ManagedUserRecord) => {
    if (!session?.access_token) {
      return;
    }

    setActiveUserId(user.id);

    try {
      await setManagedUserSuspended(session.access_token, user.id, !user.is_suspended);
      await load(session.access_token);
      setActionMessage(user.is_suspended ? "User reactivated." : "User suspended.");
      setError(null);
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Could not update user status";
      setError(message);
    } finally {
      setActiveUserId(null);
    }
  };

  const handleDeleteUser = async (user: ManagedUserRecord) => {
    if (!session?.access_token) {
      return;
    }

    const shouldDelete = window.confirm(`Delete ${user.full_name ?? user.email ?? "this user"}? This cannot be undone.`);

    if (!shouldDelete) {
      return;
    }

    setActiveUserId(user.id);

    try {
      await deleteManagedUser(session.access_token, user.id);
      await load(session.access_token);
      setActionMessage("User deleted.");
      setError(null);
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Could not delete user";
      setError(message);
    } finally {
      setActiveUserId(null);
    }
  };

  return (
    <DashboardShell
      role="reviewer"
      title="Reviewer Users"
      subtitle="See user counts by role and manage access"
      stats={stats}
    >
      <section className="grid gap-4 xl:grid-cols-[1.1fr_1.9fr]">
        <article className="overflow-hidden rounded-2xl border border-white/8 bg-[#12161d] shadow-[0_10px_22px_rgba(0,0,0,0.2)]">
          <header className="border-b border-white/8 px-4 py-4">
            <h3 className="text-[16px] font-semibold text-white">Add User</h3>
          </header>

          <form onSubmit={handleCreateUser} className="grid gap-3 p-4">
            <label className="grid gap-1">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Full Name</span>
              <input
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="rounded-xl border border-white/10 bg-[#10151c] px-3 py-2 text-sm text-white/85 outline-none placeholder:text-white/35"
                placeholder="Jane Doe"
              />
            </label>

            <label className="grid gap-1">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Email</span>
              <input
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="rounded-xl border border-white/10 bg-[#10151c] px-3 py-2 text-sm text-white/85 outline-none placeholder:text-white/35"
                placeholder="user@company.com"
              />
            </label>

            <label className="grid gap-1">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Password</span>
              <input
                required
                type="password"
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="rounded-xl border border-white/10 bg-[#10151c] px-3 py-2 text-sm text-white/85 outline-none placeholder:text-white/35"
                placeholder="Minimum 8 characters"
              />
            </label>

            <label className="grid gap-1">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Role</span>
              <select
                value={role}
                onChange={(event) => setRole(event.target.value as CreateRole)}
                className="rounded-xl border border-white/10 bg-[#10151c] px-3 py-2 text-sm text-white/85 outline-none"
              >
                <option value="client">Client</option>
                <option value="reviewer">Reviewer</option>
                <option value="editor">Editor</option>
              </select>
            </label>

            <button
              type="submit"
              disabled={isCreating}
              className="rounded-xl bg-[#b7ff4a] px-4 py-2 text-[13px] font-medium text-black shadow-[0_8px_18px_rgba(183,255,74,0.2)] hover:bg-[#c4ff67] disabled:opacity-60"
            >
              {isCreating ? "Creating" : "Add User"}
            </button>
          </form>
        </article>

        <article className="overflow-hidden rounded-2xl border border-white/8 bg-[#12161d] shadow-[0_10px_22px_rgba(0,0,0,0.2)]">
          <header className="flex items-center justify-between border-b border-white/8 px-4 py-4">
            <h3 className="text-[16px] font-semibold text-white">Users and Roles</h3>
            <div className="text-xs font-semibold text-white/55">{users.length} records</div>
          </header>

          {error && (
            <div className="border-b border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-medium text-rose-200">
              {error}
            </div>
          )}
          {actionMessage && (
            <div className="border-b border-emerald-500/25 bg-emerald-500/10 px-4 py-2 text-xs font-medium text-emerald-200">
              {actionMessage}
            </div>
          )}

          <div className="md:hidden space-y-3 p-4">
            {isLoading && (
              <div className="rounded-xl border border-white/10 bg-[#10151c] px-4 py-4 text-sm text-white/55">Loading users...</div>
            )}

            {!isLoading && users.length === 0 && (
              <div className="rounded-xl border border-white/10 bg-[#10151c] px-4 py-4 text-sm text-white/55">No users found.</div>
            )}

            {!isLoading &&
              users.map((user) => {
                const isSelf = user.id === profile?.id;

                return (
                  <article key={user.id} className="rounded-xl border border-white/10 bg-[#10151c] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">{user.full_name ?? "Unknown User"}</p>
                        <p className="mt-1 truncate text-xs text-white/55">{user.email ?? "No email"}</p>
                      </div>
                      <span className={`header-support-font inline-flex px-2 py-1 text-[0.65rem] font-bold uppercase tracking-wide ${rolePill[user.role]}`}>
                        {user.role}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          user.is_suspended ? "bg-rose-500/10 text-rose-200 border border-rose-500/20" : "bg-emerald-500/10 text-emerald-200 border border-emerald-500/20"
                        }`}
                      >
                        {user.is_suspended ? "Suspended" : "Active"}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={activeUserId === user.id || isSelf}
                        onClick={() => void handleSuspendToggle(user)}
                        className="rounded-xl border border-white/10 bg-[#0f141b] px-3 py-2 text-[11px] font-semibold text-white hover:bg-[#111821] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {user.is_suspended ? "Unsuspend" : "Suspend"}
                      </button>
                      <button
                        type="button"
                        disabled={activeUserId === user.id || isSelf}
                        onClick={() => void handleDeleteUser(user)}
                        className="rounded-xl bg-[#ff4b54] px-3 py-2 text-[11px] font-semibold text-white hover:bg-[#ff5d65] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                );
              })}
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse">
              <thead className="bg-[#0f141b]">
                <tr>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Name</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Email</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Role</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Status</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading && (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-sm text-white/55">
                      Loading users...
                    </td>
                  </tr>
                )}

                {!isLoading && users.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-sm text-white/55">
                      No users found.
                    </td>
                  </tr>
                )}

                {!isLoading &&
                  users.map((user) => {
                    const isSelf = user.id === profile?.id;

                    return (
                      <tr key={user.id} className="border-t border-white/8 even:bg-[#10151c]">
                        <td className="px-4 py-3">
                          <p className="text-sm font-semibold text-white">{user.full_name ?? "Unknown User"}</p>
                        </td>
                        <td className="px-4 py-3 text-sm text-white/55">{user.email ?? "No email"}</td>
                        <td className="px-4 py-3">
                          <span className={`header-support-font inline-flex px-2 py-1 text-[0.65rem] font-bold uppercase tracking-wide ${rolePill[user.role]}`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              user.is_suspended ? "bg-rose-500/10 text-rose-200 border border-rose-500/20" : "bg-emerald-500/10 text-emerald-200 border border-emerald-500/20"
                            }`}
                          >
                            {user.is_suspended ? "Suspended" : "Active"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={activeUserId === user.id || isSelf}
                              onClick={() => void handleSuspendToggle(user)}
                              className="rounded-xl border border-white/10 bg-[#10151c] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#111821] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {user.is_suspended ? "Unsuspend" : "Suspend"}
                            </button>
                            <button
                              type="button"
                              disabled={activeUserId === user.id || isSelf}
                              onClick={() => void handleDeleteUser(user)}
                              className="rounded-xl bg-[#ff4b54] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#ff5d65] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </article>
      </section>
    </DashboardShell>
  );
};

export default ReviewerUsersPage;

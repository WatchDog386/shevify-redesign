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
  client: "bg-[#17a2b8] text-white",
  reviewer: "bg-[#3c8dbc] text-white",
  editor: "bg-[#6f42c1] text-white",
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
        <article className="border border-[#b8bcc1] bg-[#e8ebee] shadow-[0_8px_14px_rgba(0,0,0,0.07)]">
          <header className="border-b border-[#c5cad0] bg-[#dfe3e7] px-4 py-3">
            <h3 className="header-display-font text-[1.02rem] font-semibold text-[#1f2d3d]">Add User</h3>
          </header>

          <form onSubmit={handleCreateUser} className="grid gap-3 p-4">
            <label className="grid gap-1">
              <span className="header-support-font text-xs font-bold uppercase tracking-[0.08em] text-[#4d5965]">Full Name</span>
              <input
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="header-support-font border border-[#b8bcc1] bg-white px-3 py-2 text-sm text-[#1f2d3d]"
                placeholder="Jane Doe"
              />
            </label>

            <label className="grid gap-1">
              <span className="header-support-font text-xs font-bold uppercase tracking-[0.08em] text-[#4d5965]">Email</span>
              <input
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="header-support-font border border-[#b8bcc1] bg-white px-3 py-2 text-sm text-[#1f2d3d]"
                placeholder="user@company.com"
              />
            </label>

            <label className="grid gap-1">
              <span className="header-support-font text-xs font-bold uppercase tracking-[0.08em] text-[#4d5965]">Password</span>
              <input
                required
                type="password"
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="header-support-font border border-[#b8bcc1] bg-white px-3 py-2 text-sm text-[#1f2d3d]"
                placeholder="Minimum 8 characters"
              />
            </label>

            <label className="grid gap-1">
              <span className="header-support-font text-xs font-bold uppercase tracking-[0.08em] text-[#4d5965]">Role</span>
              <select
                value={role}
                onChange={(event) => setRole(event.target.value as CreateRole)}
                className="header-support-font border border-[#b8bcc1] bg-white px-3 py-2 text-sm font-semibold text-[#1f2d3d]"
              >
                <option value="client">Client</option>
                <option value="reviewer">Reviewer</option>
                <option value="editor">Editor</option>
              </select>
            </label>

            <button
              type="submit"
              disabled={isCreating}
              className="header-support-font border border-[#3c8dbc] bg-[#3c8dbc] px-3 py-2 text-xs font-bold uppercase tracking-[0.08em] text-white disabled:opacity-60"
            >
              {isCreating ? "Creating" : "Add User"}
            </button>
          </form>
        </article>

        <article className="border border-[#b8bcc1] bg-[#e8ebee] shadow-[0_8px_14px_rgba(0,0,0,0.07)]">
          <header className="flex items-center justify-between border-b border-[#c5cad0] bg-[#dfe3e7] px-4 py-3">
            <h3 className="header-display-font text-[1.02rem] font-semibold text-[#1f2d3d]">Users and Roles</h3>
            <div className="header-support-font text-xs font-semibold text-[#4d5965]">{users.length} records</div>
          </header>

          {error && (
            <div className="header-support-font border-b border-[#d6b4b4] bg-[#e7d6d6] px-4 py-2 text-xs font-semibold text-[#8d3131]">
              {error}
            </div>
          )}
          {actionMessage && (
            <div className="header-support-font border-b border-[#9cc8b7] bg-[#e5f4ee] px-4 py-2 text-xs font-semibold text-[#1f7a5f]">
              {actionMessage}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse">
              <thead className="bg-[#dde2e7]">
                <tr>
                  <th className="header-support-font px-4 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Name</th>
                  <th className="header-support-font px-4 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Email</th>
                  <th className="header-support-font px-4 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Role</th>
                  <th className="header-support-font px-4 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Status</th>
                  <th className="header-support-font px-4 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading && (
                  <tr>
                    <td colSpan={5} className="header-support-font px-4 py-6 text-center text-sm font-semibold text-[#5f7385]">
                      Loading users...
                    </td>
                  </tr>
                )}

                {!isLoading && users.length === 0 && (
                  <tr>
                    <td colSpan={5} className="header-support-font px-4 py-6 text-center text-sm font-semibold text-[#5f7385]">
                      No users found.
                    </td>
                  </tr>
                )}

                {!isLoading &&
                  users.map((user) => {
                    const isSelf = user.id === profile?.id;

                    return (
                      <tr key={user.id} className="border-t border-[#cfd5db] even:bg-[#edf0f3]">
                        <td className="px-4 py-3">
                          <p className="header-support-font text-sm font-bold text-[#001f3f]">{user.full_name ?? "Unknown User"}</p>
                        </td>
                        <td className="header-support-font px-4 py-3 text-sm font-semibold text-[#1f2d3d]">{user.email ?? "No email"}</td>
                        <td className="px-4 py-3">
                          <span className={`header-support-font inline-flex px-2 py-1 text-[0.65rem] font-bold uppercase tracking-wide ${rolePill[user.role]}`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`header-support-font inline-flex px-2 py-1 text-[0.65rem] font-bold uppercase tracking-wide ${
                              user.is_suspended ? "bg-[#dc3545] text-white" : "bg-[#28a745] text-white"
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
                              className="header-support-font border border-[#6c757d] bg-[#6c757d] px-2 py-1 text-[0.66rem] font-bold uppercase tracking-[0.08em] text-white disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {user.is_suspended ? "Unsuspend" : "Suspend"}
                            </button>
                            <button
                              type="button"
                              disabled={activeUserId === user.id || isSelf}
                              onClick={() => void handleDeleteUser(user)}
                              className="header-support-font border border-[#dc3545] bg-[#dc3545] px-2 py-1 text-[0.66rem] font-bold uppercase tracking-[0.08em] text-white disabled:cursor-not-allowed disabled:opacity-60"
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

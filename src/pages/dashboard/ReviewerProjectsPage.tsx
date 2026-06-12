import { useEffect, useMemo, useState } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import { getReviewerProjects, type ReviewerProjectMetrics, type ReviewerProjectRecord } from "@/lib/dashboardApi";

type AssignmentFilter = "all" | "assigned" | "unassigned";
type UploadFilter = "all" | "uploaded" | "not_uploaded";
type ReviewFilter = "all" | "reviewed" | "not_reviewed";

const emptyMetrics: ReviewerProjectMetrics = {
  total: 0,
  assigned: 0,
  unassigned: 0,
  uploaded: 0,
  reviewed: 0,
};

const statusPillMap: Record<string, string> = {
  submitted: "bg-[#17a2b8] text-white",
  assigned: "bg-[#6c757d] text-white",
  in_edit: "bg-[#6f42c1] text-white",
  in_review: "bg-[#007bff] text-white",
  revision_requested: "bg-[#ffc107] text-[#1f2d3d]",
  delivered: "bg-[#28a745] text-white",
};

const formatDate = (value?: string | null): string => {
  if (!value) {
    return "No due date";
  }

  return new Date(value).toLocaleDateString();
};

const ReviewerProjectsPage = () => {
  const { session } = useAuth();
  const [projects, setProjects] = useState<ReviewerProjectRecord[]>([]);
  const [metrics, setMetrics] = useState<ReviewerProjectMetrics>(emptyMetrics);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [assignmentFilter, setAssignmentFilter] = useState<AssignmentFilter>("all");
  const [uploadFilter, setUploadFilter] = useState<UploadFilter>("all");
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>("all");

  useEffect(() => {
    const bootstrap = async () => {
      if (!session?.access_token) {
        return;
      }

      setIsLoading(true);

      try {
        const response = await getReviewerProjects(session.access_token);
        setProjects(response.projects);
        setMetrics(response.metrics);
        setError(null);
      } catch (caughtError) {
        const message = caughtError instanceof Error ? caughtError.message : "Unable to load projects";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    void bootstrap();
  }, [session?.access_token]);

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const normalizedSearch = search.trim().toLowerCase();
      const matchesSearch =
        !normalizedSearch ||
        project.title.toLowerCase().includes(normalizedSearch) ||
        project.id.toLowerCase().includes(normalizedSearch) ||
        project.client_name.toLowerCase().includes(normalizedSearch);

      const matchesAssignment = assignmentFilter === "all" || project.assignment_state === assignmentFilter;
      const matchesUpload =
        uploadFilter === "all" ||
        (uploadFilter === "uploaded" && project.is_uploaded) ||
        (uploadFilter === "not_uploaded" && !project.is_uploaded);
      const matchesReview =
        reviewFilter === "all" ||
        (reviewFilter === "reviewed" && project.is_reviewed) ||
        (reviewFilter === "not_reviewed" && !project.is_reviewed);

      return matchesSearch && matchesAssignment && matchesUpload && matchesReview;
    });
  }, [assignmentFilter, projects, reviewFilter, search, uploadFilter]);

  const stats = useMemo(
    () => [
      { label: "Total Projects", value: `${metrics.total}`, change: "All tracked requests" },
      { label: "Assigned", value: `${metrics.assigned}`, change: "Assigned to editors" },
      { label: "Unassigned", value: `${metrics.unassigned}`, change: "Needs assignment" },
      { label: "Reviewed", value: `${metrics.reviewed}`, change: "Feedback recorded" },
    ],
    [metrics],
  );

  return (
    <DashboardShell
      role="reviewer"
      title="Reviewer Projects"
      subtitle="Track uploaded, reviewed, assigned, and unassigned projects"
      stats={stats}
    >
      <article className="overflow-hidden rounded-2xl border border-white/8 bg-[#12161d] shadow-[0_10px_22px_rgba(0,0,0,0.2)]">
        <header className="border-b border-white/8 px-4 py-4">
          <h3 className="text-[16px] font-semibold text-white">Project Overview</h3>
        </header>

        <div className="grid gap-2 border-b border-white/8 bg-[#0f141b] p-3 md:grid-cols-4">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="rounded-xl border border-white/10 bg-[#10151c] px-3 py-2 text-sm text-white/85 outline-none placeholder:text-white/35"
            placeholder="Search by id, title, client"
          />

          <select
            value={assignmentFilter}
            onChange={(event) => setAssignmentFilter(event.target.value as AssignmentFilter)}
            className="rounded-xl border border-white/10 bg-[#10151c] px-3 py-2 text-sm text-white/85 outline-none"
          >
            <option value="all">All assignments</option>
            <option value="assigned">Assigned</option>
            <option value="unassigned">Unassigned</option>
          </select>

          <select
            value={uploadFilter}
            onChange={(event) => setUploadFilter(event.target.value as UploadFilter)}
            className="rounded-xl border border-white/10 bg-[#10151c] px-3 py-2 text-sm text-white/85 outline-none"
          >
            <option value="all">All upload states</option>
            <option value="uploaded">Uploaded</option>
            <option value="not_uploaded">Not uploaded</option>
          </select>

          <select
            value={reviewFilter}
            onChange={(event) => setReviewFilter(event.target.value as ReviewFilter)}
            className="rounded-xl border border-white/10 bg-[#10151c] px-3 py-2 text-sm text-white/85 outline-none"
          >
            <option value="all">All review states</option>
            <option value="reviewed">Reviewed</option>
            <option value="not_reviewed">Not reviewed</option>
          </select>
        </div>

        {error && (
          <div className="border-b border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-medium text-rose-200">
            {error}
          </div>
        )}

        <div className="md:hidden space-y-3 p-3">
          {isLoading && (
            <div className="rounded-xl border border-white/10 bg-[#10151c] px-4 py-4 text-sm text-white/55">Loading projects...</div>
          )}

          {!isLoading && filteredProjects.length === 0 && (
            <div className="rounded-xl border border-white/10 bg-[#10151c] px-4 py-4 text-sm text-white/55">No projects match the current filters.</div>
          )}

          {!isLoading &&
            filteredProjects.map((project) => (
              <article key={project.id} className="rounded-xl border border-white/10 bg-[#10151c] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{project.id}</p>
                    <p className="mt-1 text-xs text-white/45">{project.title}</p>
                  </div>
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusPillMap[project.status] ?? "bg-white/5 text-white/65 border border-white/10"}`}
                  >
                    {project.status.replace(/_/g, " ")}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-white/70">
                  <div>
                    <span className="text-white/45">Client: </span>
                    <span>{project.client_name}</span>
                  </div>
                  <div>
                    <span className="text-white/45">Editor: </span>
                    <span>{project.editor_name ?? "Unassigned"}</span>
                  </div>
                  <div>
                    <span className="text-white/45">Uploads: </span>
                    <span>{project.uploaded_count}</span>
                  </div>
                  <div>
                    <span className="text-white/45">Due: </span>
                    <span>{formatDate(project.due_at)}</span>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      project.assignment_state === "assigned" ? "bg-emerald-500/10 text-emerald-200 border border-emerald-500/20" : "bg-rose-500/10 text-rose-200 border border-rose-500/20"
                    }`}
                  >
                    {project.assignment_state}
                  </span>
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      project.is_reviewed ? "bg-blue-500/10 text-blue-200 border border-blue-500/20" : "bg-white/5 text-white/65 border border-white/10"
                    }`}
                  >
                    {project.is_reviewed ? "Reviewed" : "Not reviewed"}
                  </span>
                </div>
              </article>
            ))}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse">
            <thead className="bg-[#0f141b]">
              <tr>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Project</th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Client</th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Editor</th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Assignment</th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Uploads</th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Reviewed</th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Status</th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">Due</th>
              </tr>
            </thead>

            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={8} className="px-4 py-6 text-center text-sm text-white/55">
                    Loading projects...
                  </td>
                </tr>
              )}

              {!isLoading && filteredProjects.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-6 text-center text-sm text-white/55">
                    No projects match the current filters.
                  </td>
                </tr>
              )}

              {!isLoading &&
                filteredProjects.map((project) => (
                  <tr key={project.id} className="border-t border-white/8 even:bg-[#10151c]">
                    <td className="px-4 py-3">
                      <p className="text-sm font-semibold text-white">{project.id}</p>
                      <p className="text-xs text-white/45">{project.title}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-white/55">{project.client_name}</td>
                    <td className="px-4 py-3 text-sm text-white/55">{project.editor_name ?? "Unassigned"}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          project.assignment_state === "assigned" ? "bg-emerald-500/10 text-emerald-200 border border-emerald-500/20" : "bg-rose-500/10 text-rose-200 border border-rose-500/20"
                        }`}
                      >
                        {project.assignment_state}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-white/55">
                      {project.uploaded_count}
                      {project.latest_upload_status ? ` (${project.latest_upload_status})` : ""}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          project.is_reviewed ? "bg-blue-500/10 text-blue-200 border border-blue-500/20" : "bg-white/5 text-white/65 border border-white/10"
                        }`}
                      >
                        {project.is_reviewed ? "Yes" : "No"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusPillMap[project.status] ?? "bg-white/5 text-white/65 border border-white/10"}`}
                      >
                        {project.status.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-white/55">{formatDate(project.due_at)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </article>
    </DashboardShell>
  );
};

export default ReviewerProjectsPage;

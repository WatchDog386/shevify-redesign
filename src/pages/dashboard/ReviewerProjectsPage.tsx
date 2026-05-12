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
      <article className="border border-[#b8bcc1] bg-[#e8ebee] shadow-[0_8px_14px_rgba(0,0,0,0.07)]">
        <header className="border-b border-[#c5cad0] bg-[#dfe3e7] px-4 py-3">
          <h3 className="header-display-font text-[1.02rem] font-semibold text-[#1f2d3d]">Project Overview</h3>
        </header>

        <div className="grid gap-2 border-b border-[#cfd5db] bg-[#edf0f3] p-3 md:grid-cols-4">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="header-support-font border border-[#b8bcc1] bg-white px-3 py-2 text-sm text-[#1f2d3d]"
            placeholder="Search by id, title, client"
          />

          <select
            value={assignmentFilter}
            onChange={(event) => setAssignmentFilter(event.target.value as AssignmentFilter)}
            className="header-support-font border border-[#b8bcc1] bg-white px-3 py-2 text-sm font-semibold text-[#1f2d3d]"
          >
            <option value="all">All assignments</option>
            <option value="assigned">Assigned</option>
            <option value="unassigned">Unassigned</option>
          </select>

          <select
            value={uploadFilter}
            onChange={(event) => setUploadFilter(event.target.value as UploadFilter)}
            className="header-support-font border border-[#b8bcc1] bg-white px-3 py-2 text-sm font-semibold text-[#1f2d3d]"
          >
            <option value="all">All upload states</option>
            <option value="uploaded">Uploaded</option>
            <option value="not_uploaded">Not uploaded</option>
          </select>

          <select
            value={reviewFilter}
            onChange={(event) => setReviewFilter(event.target.value as ReviewFilter)}
            className="header-support-font border border-[#b8bcc1] bg-white px-3 py-2 text-sm font-semibold text-[#1f2d3d]"
          >
            <option value="all">All review states</option>
            <option value="reviewed">Reviewed</option>
            <option value="not_reviewed">Not reviewed</option>
          </select>
        </div>

        {error && (
          <div className="header-support-font border-b border-[#d6b4b4] bg-[#e7d6d6] px-4 py-2 text-xs font-semibold text-[#8d3131]">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse">
            <thead className="bg-[#dde2e7]">
              <tr>
                <th className="header-support-font px-4 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Project</th>
                <th className="header-support-font px-4 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Client</th>
                <th className="header-support-font px-4 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Editor</th>
                <th className="header-support-font px-4 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Assignment</th>
                <th className="header-support-font px-4 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Uploads</th>
                <th className="header-support-font px-4 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Reviewed</th>
                <th className="header-support-font px-4 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Status</th>
                <th className="header-support-font px-4 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#6e8193]">Due</th>
              </tr>
            </thead>

            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={8} className="header-support-font px-4 py-6 text-center text-sm font-semibold text-[#5f7385]">
                    Loading projects...
                  </td>
                </tr>
              )}

              {!isLoading && filteredProjects.length === 0 && (
                <tr>
                  <td colSpan={8} className="header-support-font px-4 py-6 text-center text-sm font-semibold text-[#5f7385]">
                    No projects match the current filters.
                  </td>
                </tr>
              )}

              {!isLoading &&
                filteredProjects.map((project) => (
                  <tr key={project.id} className="border-t border-[#cfd5db] even:bg-[#edf0f3]">
                    <td className="px-4 py-3">
                      <p className="header-support-font text-sm font-bold text-[#001f3f]">{project.id}</p>
                      <p className="header-support-font text-xs font-semibold text-[#5f7385]">{project.title}</p>
                    </td>
                    <td className="header-support-font px-4 py-3 text-sm font-semibold text-[#1f2d3d]">{project.client_name}</td>
                    <td className="header-support-font px-4 py-3 text-sm font-semibold text-[#1f2d3d]">{project.editor_name ?? "Unassigned"}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`header-support-font inline-flex px-2 py-1 text-[0.65rem] font-bold uppercase tracking-wide ${
                          project.assignment_state === "assigned" ? "bg-[#28a745] text-white" : "bg-[#dc3545] text-white"
                        }`}
                      >
                        {project.assignment_state}
                      </span>
                    </td>
                    <td className="header-support-font px-4 py-3 text-sm font-semibold text-[#1f2d3d]">
                      {project.uploaded_count}
                      {project.latest_upload_status ? ` (${project.latest_upload_status})` : ""}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`header-support-font inline-flex px-2 py-1 text-[0.65rem] font-bold uppercase tracking-wide ${
                          project.is_reviewed ? "bg-[#3c8dbc] text-white" : "bg-[#6c757d] text-white"
                        }`}
                      >
                        {project.is_reviewed ? "Yes" : "No"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`header-support-font inline-flex px-2 py-1 text-[0.65rem] font-bold uppercase tracking-wide ${
                          statusPillMap[project.status] ?? "bg-[#6c757d] text-white"
                        }`}
                      >
                        {project.status.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="header-support-font px-4 py-3 text-sm font-semibold text-[#1f2d3d]">{formatDate(project.due_at)}</td>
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

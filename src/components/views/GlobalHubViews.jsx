import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Filter,
  FolderKanban,
  Plus,
  Search,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { PRIORITIES, TEAMS, todayISO, uid } from "../../services/storageService";
import { Avatar } from "../common/Avatar";
import { PriorityBadge } from "../common/PriorityBadge";
import { StatusPill } from "../common/StatusPill";

export function GlobalHubViews() {
  const {
    globalSection,
    spaces,
    tasks,
    employees,
    reports,
    currentUser,
    selectSpace,
    setSelectedTaskId,
    openCreateModal,
    toggleStarSpace,
    saveEmployee,
  } = useWorkspace();

  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [filterQuery, setFilterQuery] = useState("");
  const [newMemberOpen, setNewMemberOpen] = useState(false);
  const [memberName, setMemberName] = useState("");
  const [memberRole, setMemberRole] = useState("");
  const [memberTeam, setMemberTeam] = useState(TEAMS[0]);

  const spacesMap = useMemo(() => new Map(spaces.map((s) => [s.id, s])), [spaces]);
  const employeesMap = useMemo(() => new Map(employees.map((e) => [e.id, e])), [employees]);
  const today = todayISO();

  const myTasks = useMemo(
    () => tasks.filter((t) => t.assigneeId === currentUser?.id && t.status !== "Done"),
    [currentUser, tasks]
  );

  const filteredAllTasks = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    return tasks.filter((t) => {
      if (filterStatus !== "all" && t.status !== filterStatus) return false;
      if (filterPriority !== "all" && t.priority !== filterPriority) return false;
      if (
        q &&
        !t.title?.toLowerCase().includes(q) &&
        !t.key?.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [filterPriority, filterQuery, filterStatus, tasks]);

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!memberName.trim()) return;
    await saveEmployee({
      id: uid("emp"),
      name: memberName.trim(),
      role: memberRole.trim() || "Engineer",
      team: memberTeam,
      pin: "1111",
      avatarColor: "from-[#579DFF] to-indigo-600",
      categories: ["Development", "Bug Fix", "Review"],
    });
    setMemberName("");
    setMemberRole("");
    setNewMemberOpen(false);
  };

  if (globalSection === "for-you") {
    const cadenceSpaces = spaces.filter((s) => s.cadence || s.seoReport === "Pending" || s.status === "Site Down");

    return (
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-[20px] font-bold text-[#DEE4EA]">
              <Sparkles className="h-5 w-5 text-[#579DFF]" />
              For You — {currentUser?.name}
            </h1>
            <p className="text-[13px] text-[#8C9BAB]">
              Your assigned work items, recurring client cadences &amp; priority follow-ups
            </p>
          </div>
          <button
            type="button"
            onClick={() => openCreateModal({ assigneeId: currentUser?.id })}
            className="inline-flex items-center gap-1.5 rounded bg-[#579DFF] px-3 py-1.5 text-[13px] font-bold text-[#1D2125] hover:bg-[#85B8FF]"
          >
            <Plus className="h-4 w-4" /> New Task
          </button>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-lg border border-[#38414A] bg-[#22272B] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-bold text-[#DEE4EA]">
                Assigned to Me ({myTasks.length})
              </h2>
            </div>
            {myTasks.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#8C9BAB]">
                You have no open assigned items.
              </div>
            ) : (
              <div className="space-y-2">
                {myTasks.map((t) => {
                  const sp = spacesMap.get(t.spaceId);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        selectSpace(t.spaceId);
                        setSelectedTaskId(t.id);
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded border border-[#2C333A] bg-[#1D2125] px-3 py-2 text-left hover:bg-[#282E33]"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <PriorityBadge priority={t.priority} />
                          <span className="font-mono text-[11px] font-semibold text-[#579DFF] tabular-nums">
                            {t.key}
                          </span>
                          <span className="truncate text-[13px] font-medium text-[#DEE4EA]">
                            {t.title}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#8C9BAB]">{sp?.name}</div>
                      </div>
                      <StatusPill status={t.status} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-lg border border-[#38414A] bg-[#22272B] p-4 space-y-3">
            <h2 className="text-[14px] font-bold text-[#DEE4EA]">
              Today&apos;s Cadence &amp; Action Alerts ({cadenceSpaces.length})
            </h2>
            <div className="space-y-2">
              {cadenceSpaces.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => selectSpace(sp.id, "board")}
                  className="flex w-full items-center justify-between gap-2 rounded border border-[#2C333A] bg-[#1D2125] px-3 py-2.5 text-left hover:bg-[#282E33]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-[#579DFF]">
                        {sp.key}
                      </span>
                      <span className="truncate text-[13px] font-semibold text-[#DEE4EA]">
                        {sp.name}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#8C9BAB] truncate">
                      {sp.status === "Site Down"
                        ? sp.remarks || "Site not working"
                        : sp.cadence || "SEO Report Pending"}
                    </div>
                  </div>
                  <StatusPill
                    status={sp.status === "Site Down" ? "Site Down" : sp.seoReport === "Pending" ? "Pending" : sp.status}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (globalSection === "recent" || globalSection === "starred") {
    const list =
      globalSection === "starred"
        ? spaces.filter((s) => s.starred)
        : spaces.slice(0, 8);
    return (
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-5">
        <div>
          <h1 className="flex items-center gap-2 text-[20px] font-bold text-[#DEE4EA]">
            {globalSection === "starred" ? (
              <Star className="h-5 w-5 text-[#F5CD47] fill-current" />
            ) : (
              <Clock className="h-5 w-5 text-[#579DFF]" />
            )}
            {globalSection === "starred" ? "Starred Spaces" : "Recent Spaces & Activity"}
          </h1>
          <p className="text-[13px] text-[#8C9BAB]">
            Jump directly back into active project boards
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((sp) => (
            <div
              key={sp.id}
              className="rounded-lg border border-[#38414A] bg-[#22272B] p-4 hover:bg-[#282E33] transition-colors flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => selectSpace(sp.id, "board")}
                  className="flex items-center gap-2.5 text-left min-w-0"
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded text-xs font-extrabold text-white ${
                      sp.color || "bg-[#579DFF]"
                    }`}
                  >
                    {sp.key}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[14px] font-bold text-[#DEE4EA]">
                      {sp.name}
                    </div>
                    <div className="truncate text-[11px] text-[#8C9BAB]">{sp.niche}</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => toggleStarSpace(sp.id)}
                  className="text-[#F5CD47] p-1"
                  aria-label="Toggle star"
                >
                  <Star className={`h-4 w-4 ${sp.starred ? "fill-current" : "text-[#8C9BAB]"}`} />
                </button>
              </div>
              <div className="flex items-center justify-between border-t border-[#2C333A] pt-2.5 text-[11px] text-[#8C9BAB]">
                <span>{tasks.filter((t) => t.spaceId === sp.id).length} work items</span>
                <button
                  type="button"
                  onClick={() => selectSpace(sp.id, "board")}
                  className="font-semibold text-[#579DFF] hover:underline"
                >
                  Open Board →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (globalSection === "filters") {
    return (
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-[20px] font-bold text-[#DEE4EA]">
              <Filter className="h-5 w-5 text-[#579DFF]" />
              Cross-Space Issue Search &amp; Filters
            </h1>
            <p className="text-[13px] text-[#8C9BAB]">
              Query work items across all {spaces.length} spaces
            </p>
          </div>
          <span className="text-[12px] font-semibold text-[#8C9BAB] tabular-nums">
            {filteredAllTasks.length} matching items
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-64">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8C9BAB]" />
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Search key or title..."
              className="h-8 w-full rounded border border-[#38414A] bg-[#22272B] pl-8 pr-2.5 text-[13px] text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="h-8 rounded border border-[#38414A] bg-[#22272B] px-2.5 text-[12px] text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="In Review">In Review</option>
            <option value="Done">Done</option>
          </select>
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="h-8 rounded border border-[#38414A] bg-[#22272B] px-2.5 text-[12px] text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
          >
            <option value="all">All Priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[#38414A] bg-[#22272B]">
          <table className="w-full min-w-[700px] text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#2C333A] bg-[#1D2125] text-[11px] font-bold uppercase tracking-wider text-[#8C9BAB]">
                <th className="px-3 py-2.5">Key</th>
                <th className="px-3 py-2.5">Summary</th>
                <th className="px-3 py-2.5">Space</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5">Assignee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2C333A]">
              {filteredAllTasks.map((t) => {
                const sp = spacesMap.get(t.spaceId);
                const emp = employeesMap.get(t.assigneeId);
                return (
                  <tr
                    key={t.id}
                    onClick={() => {
                      selectSpace(t.spaceId);
                      setSelectedTaskId(t.id);
                    }}
                    className="cursor-pointer hover:bg-[#282E33]"
                  >
                    <td className="px-3 py-2 font-mono text-[12px] font-semibold text-[#579DFF] tabular-nums">
                      {t.key}
                    </td>
                    <td className="px-3 py-2 font-medium text-[#DEE4EA]">
                      <div className="flex items-center gap-2">
                        <PriorityBadge priority={t.priority} />
                        <span className="truncate">{t.title}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2 text-[12px] text-[#8C9BAB]">{sp?.name}</td>
                    <td className="px-3 py-2">
                      <StatusPill status={t.status} />
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2 text-[12px] text-[#B6C2CF]">
                        <Avatar user={emp} size="xs" />
                        <span>{emp?.name || "Unassigned"}</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (globalSection === "dashboards") {
    const totalDone = tasks.filter((t) => t.status === "Done").length;
    const totalOverdue = tasks.filter(
      (t) => t.dueDate && t.dueDate < today && t.status !== "Done"
    ).length;

    return (
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-5">
        <div>
          <h1 className="flex items-center gap-2 text-[20px] font-bold text-[#DEE4EA]">
            <FolderKanban className="h-5 w-5 text-[#579DFF]" />
            Executive Operations Dashboard
          </h1>
          <p className="text-[13px] text-[#8C9BAB]">
            Cross-space delivery metrics and recent daily work logs
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-lg border border-[#38414A] bg-[#22272B] p-4">
            <div className="text-[11px] font-bold uppercase text-[#8C9BAB]">Total Spaces</div>
            <div className="mt-1 text-2xl font-extrabold text-[#DEE4EA] tabular-nums">
              {spaces.length}
            </div>
          </div>
          <div className="rounded-lg border border-[#38414A] bg-[#22272B] p-4">
            <div className="text-[11px] font-bold uppercase text-[#8C9BAB]">Total Work Items</div>
            <div className="mt-1 text-2xl font-extrabold text-[#579DFF] tabular-nums">
              {tasks.length}
            </div>
          </div>
          <div className="rounded-lg border border-[#38414A] bg-[#22272B] p-4">
            <div className="text-[11px] font-bold uppercase text-[#8C9BAB]">Completed</div>
            <div className="mt-1 text-2xl font-extrabold text-[#4BCE97] tabular-nums">
              {totalDone}
            </div>
          </div>
          <div className="rounded-lg border border-[#38414A] bg-[#22272B] p-4">
            <div className="text-[11px] font-bold uppercase text-[#8C9BAB]">Overdue</div>
            <div className="mt-1 text-2xl font-extrabold text-[#F87168] tabular-nums">
              {totalOverdue}
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-[#38414A] bg-[#22272B] p-5 space-y-3">
          <h2 className="text-[14px] font-bold text-[#DEE4EA]">
            Recent Daily Work Reports ({reports.length} stored)
          </h2>
          {reports.length === 0 ? (
            <div className="text-xs text-[#8C9BAB]">No daily report logs recorded yet.</div>
          ) : (
            <div className="space-y-2">
              {reports.slice(0, 6).map((r) => {
                const emp = employeesMap.get(r.employeeId);
                return (
                  <div
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#2C333A] bg-[#1D2125] px-3.5 py-2.5 text-[12px]"
                  >
                    <div className="flex items-center gap-2.5">
                      <Avatar user={emp} size="sm" />
                      <div>
                        <div className="font-bold text-[#DEE4EA]">{emp?.name || r.employeeId}</div>
                        <div className="text-[11px] text-[#8C9BAB]">{r.workPlanned || "Daily log"}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 tabular-nums text-[#8C9BAB]">
                      <span>{r.date}</span>
                      <span className="font-bold text-[#4BCE97]">{r.workingHours}h</span>
                      <span className="inline-flex items-center gap-1 text-[#579DFF]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {(r.tasks || []).length} tasks
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Teams view
  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-[20px] font-bold text-[#DEE4EA]">
            <Users className="h-5 w-5 text-[#579DFF]" />
            Team Directory ({employees.length})
          </h1>
          <p className="text-[13px] text-[#8C9BAB]">
            Manage team members, roles, and active workload
          </p>
        </div>
        <button
          type="button"
          onClick={() => setNewMemberOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded bg-[#579DFF] px-3 py-1.5 text-[13px] font-bold text-[#1D2125] hover:bg-[#85B8FF]"
        >
          <Plus className="h-4 w-4" /> Add Member
        </button>
      </div>

      {newMemberOpen && (
        <form
          onSubmit={handleAddMember}
          className="rounded-lg border border-[#38414A] bg-[#22272B] p-4 grid gap-3 sm:grid-cols-4 items-end"
        >
          <div>
            <label className="block text-[11px] font-bold uppercase text-[#8C9BAB] mb-1">
              Name
            </label>
            <input
              type="text"
              required
              value={memberName}
              onChange={(e) => setMemberName(e.target.value)}
              placeholder="Full name"
              className="h-8 w-full rounded border border-[#38414A] bg-[#1D2125] px-2.5 text-[13px] text-[#DEE4EA]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-[#8C9BAB] mb-1">
              Role
            </label>
            <input
              type="text"
              value={memberRole}
              onChange={(e) => setMemberRole(e.target.value)}
              placeholder="e.g., Frontend Engineer"
              className="h-8 w-full rounded border border-[#38414A] bg-[#1D2125] px-2.5 text-[13px] text-[#DEE4EA]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-[#8C9BAB] mb-1">
              Team
            </label>
            <select
              value={memberTeam}
              onChange={(e) => setMemberTeam(e.target.value)}
              className="h-8 w-full rounded border border-[#38414A] bg-[#1D2125] px-2 text-[13px] text-[#DEE4EA]"
            >
              {TEAMS.map((tm) => (
                <option key={tm} value={tm}>
                  {tm}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="h-8 flex-1 rounded bg-[#579DFF] text-[12px] font-bold text-[#1D2125] hover:bg-[#85B8FF]"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setNewMemberOpen(false)}
              className="h-8 rounded border border-[#38414A] px-3 text-[12px] text-[#B6C2CF] hover:bg-[#282E33]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {employees.map((emp) => {
          const empTasks = tasks.filter((t) => t.assigneeId === emp.id);
          const openCount = empTasks.filter((t) => t.status !== "Done").length;
          return (
            <div
              key={emp.id}
              className="rounded-lg border border-[#38414A] bg-[#22272B] p-4 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar user={emp} size="lg" />
                    <div className="min-w-0">
                      <div className="truncate text-[14px] font-bold text-[#DEE4EA]">{emp.name}</div>
                      <div className="truncate text-[12px] text-[#579DFF] font-medium">{emp.role}</div>
                    </div>
                  </div>
                  {emp.isAdmin && (
                    <span className="rounded bg-[#1C2B41] border border-[#579DFF]/40 px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#579DFF] shrink-0">
                      Main Admin
                    </span>
                  )}
                </div>
                {emp.bio && (
                  <p className="text-[12px] leading-relaxed text-[#8C9BAB] line-clamp-2">
                    {emp.bio}
                  </p>
                )}
              </div>
              <div className="flex items-center justify-between border-t border-[#2C333A] pt-2.5 text-[12px] text-[#8C9BAB] tabular-nums">
                <span>{emp.team || "SEO"}</span>
                <span className="font-semibold text-[#579DFF]">{openCount} open items</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

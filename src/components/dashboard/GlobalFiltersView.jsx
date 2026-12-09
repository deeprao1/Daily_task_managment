import React, { useMemo, useState } from "react";
import { Filter, Search, X } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { PRIORITIES, todayISO } from "../../services/storageService";
import { Avatar } from "../common/Avatar";
import { PriorityBadge } from "../common/PriorityBadge";
import { StatusPill } from "../common/StatusPill";

export function GlobalFiltersView() {
  const {
    spaces,
    tasks,
    employees,
    customLabels,
    selectSpace,
    setSelectedTaskId,
  } = useWorkspace();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [labelFilter, setLabelFilter] = useState("all");
  const [dueFilter, setDueFilter] = useState("all");

  const spacesMap = useMemo(() => new Map(spaces.map((s) => [s.id, s])), [spaces]);
  const employeesMap = useMemo(() => new Map(employees.map((e) => [e.id, e])), [employees]);
  const today = todayISO();

  const allLabels = useMemo(() => {
    const set = new Set(customLabels);
    tasks.forEach((t) => (t.labels || []).forEach((l) => set.add(l)));
    return Array.from(set);
  }, [customLabels, tasks]);

  const filteredTasks = useMemo(() => {
    const q = query.trim().toLowerCase();
    const weekOut = new Date();
    weekOut.setDate(weekOut.getDate() + 7);
    const weekISO = weekOut.toISOString().slice(0, 10);

    return tasks.filter((t) => {
      if (statusFilter !== "all" && t.status !== statusFilter) return false;
      if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
      if (assigneeFilter === "unassigned" && t.assigneeId) return false;
      if (assigneeFilter !== "all" && assigneeFilter !== "unassigned" && t.assigneeId !== assigneeFilter) {
        return false;
      }
      if (labelFilter !== "all" && !(t.labels || []).includes(labelFilter)) return false;
      if (dueFilter === "overdue" && (!t.dueDate || t.dueDate >= today || t.status === "Done")) return false;
      if (dueFilter === "today" && t.dueDate !== today) return false;
      if (dueFilter === "week" && (!t.dueDate || t.dueDate < today || t.dueDate > weekISO)) return false;
      if (q) {
        const sp = spacesMap.get(t.spaceId);
        const hay = [t.key, t.title, t.description, sp?.name, ...(t.labels || [])]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    assigneeFilter,
    dueFilter,
    labelFilter,
    priorityFilter,
    query,
    spacesMap,
    statusFilter,
    tasks,
    today,
  ]);

  const hasFilters = Boolean(
    query.trim() ||
      statusFilter !== "all" ||
      priorityFilter !== "all" ||
      assigneeFilter !== "all" ||
      labelFilter !== "all" ||
      dueFilter !== "all"
  );

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-[20px] font-bold text-[#DEE4EA]">
            <Filter className="h-5 w-5 text-[#579DFF]" />
            Cross-Project Task Filters
          </h1>
          <p className="text-[13px] text-[#8C9BAB]">
            Filter ALL work items across all {spaces.length} projects
          </p>
        </div>
        <span className="text-[12px] font-semibold text-[#8C9BAB] tabular-nums">
          {filteredTasks.length} of {tasks.length} tasks
        </span>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[#2C333A] bg-[#161A1D] p-3">
        <div className="relative w-56">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8C9BAB]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search key, title, project..."
            className="h-8 w-full rounded border border-[#38414A] bg-[#22272B] pl-8 pr-2.5 text-[12px] text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter status"
          className="h-8 rounded border border-[#38414A] bg-[#22272B] px-2.5 text-[12px] text-[#DEE4EA]"
        >
          <option value="all">Status: All</option>
          <option value="To Do">To Do</option>
          <option value="In Progress">In Progress</option>
          <option value="In Review">In Review</option>
          <option value="Done">Done</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          aria-label="Filter priority"
          className="h-8 rounded border border-[#38414A] bg-[#22272B] px-2.5 text-[12px] text-[#DEE4EA]"
        >
          <option value="all">Priority: All</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <select
          value={assigneeFilter}
          onChange={(e) => setAssigneeFilter(e.target.value)}
          aria-label="Filter assignee"
          className="h-8 rounded border border-[#38414A] bg-[#22272B] px-2.5 text-[12px] text-[#DEE4EA]"
        >
          <option value="all">Assignee: All</option>
          <option value="unassigned">Unassigned</option>
          {employees.map((emp) => (
            <option key={emp.id} value={emp.id}>
              {emp.name}
            </option>
          ))}
        </select>

        <select
          value={labelFilter}
          onChange={(e) => setLabelFilter(e.target.value)}
          aria-label="Filter label or service"
          className="h-8 rounded border border-[#38414A] bg-[#22272B] px-2.5 text-[12px] text-[#DEE4EA]"
        >
          <option value="all">Label / Service: All</option>
          {allLabels.map((lbl) => (
            <option key={lbl} value={lbl}>
              {lbl}
            </option>
          ))}
        </select>

        <select
          value={dueFilter}
          onChange={(e) => setDueFilter(e.target.value)}
          aria-label="Filter due date"
          className="h-8 rounded border border-[#38414A] bg-[#22272B] px-2.5 text-[12px] text-[#DEE4EA]"
        >
          <option value="all">Due Date: Any</option>
          <option value="overdue">Overdue</option>
          <option value="today">Due Today</option>
          <option value="week">Due Within 7 Days</option>
        </select>

        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setStatusFilter("all");
              setPriorityFilter("all");
              setAssigneeFilter("all");
              setLabelFilter("all");
              setDueFilter("all");
            }}
            className="inline-flex h-8 items-center gap-1 rounded px-2 text-[12px] font-semibold text-[#579DFF] hover:bg-[#1C2B41]"
          >
            <X className="h-3.5 w-3.5" /> Reset
          </button>
        )}
      </div>

      {/* Results Table */}
      <div className="overflow-x-auto rounded-lg border border-[#38414A] bg-[#22272B]">
        <table className="w-full min-w-[760px] text-left text-[13px]">
          <thead>
            <tr className="border-b border-[#2C333A] bg-[#1D2125] text-[11px] font-bold uppercase tracking-wider text-[#8C9BAB]">
              <th className="px-3 py-2.5">Key</th>
              <th className="px-3 py-2.5">Summary</th>
              <th className="px-3 py-2.5">Space</th>
              <th className="px-3 py-2.5">Status</th>
              <th className="px-3 py-2.5">Due Date</th>
              <th className="px-3 py-2.5">Assignee</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2C333A]">
            {filteredTasks.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-xs text-[#8C9BAB]">
                  No tasks match your filters.
                </td>
              </tr>
            ) : (
              filteredTasks.map((t) => {
                const sp = spacesMap.get(t.spaceId);
                const emp = employeesMap.get(t.assigneeId);
                const overdue = t.dueDate && t.dueDate < today && t.status !== "Done";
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
                    <td
                      className={`px-3 py-2 text-[12px] tabular-nums ${
                        overdue ? "text-[#F87168] font-bold" : "text-[#8C9BAB]"
                      }`}
                    >
                      {t.dueDate || "—"}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2 text-[12px] text-[#B6C2CF]">
                        <Avatar user={emp} size="xs" />
                        <span>{emp?.name || "Unassigned"}</span>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

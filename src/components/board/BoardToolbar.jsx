import React, { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Filter, Layers, Search, UserX, X } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { PRIORITIES } from "../../services/storageService";
import { Avatar } from "../common/Avatar";

export function BoardToolbar() {
  const {
    employees,
    activeSpace,
    activeSpaceTasks,
    customLabels,
    boardSearch,
    setBoardSearch,
    assigneeFilter,
    setAssigneeFilter,
    priorityFilter,
    setPriorityFilter,
    labelFilter,
    setLabelFilter,
    epicFilter,
    setEpicFilter,
    dueFilter,
    setDueFilter,
    groupBy,
    setGroupBy,
    clearBoardFilters,
  } = useWorkspace();

  const [filterOpen, setFilterOpen] = useState(false);
  const [groupOpen, setGroupOpen] = useState(false);
  const filterRef = useRef(null);
  const groupRef = useRef(null);

  useEffect(() => {
    const onDown = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) setFilterOpen(false);
      if (groupRef.current && !groupRef.current.contains(e.target)) setGroupOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const availableLabels = useMemo(() => {
    const set = new Set(customLabels || []);
    activeSpaceTasks.forEach((t) => (t.labels || []).forEach((l) => set.add(l)));
    return Array.from(set);
  }, [activeSpaceTasks, customLabels]);

  const activeFilterCount =
    (priorityFilter !== "all" ? 1 : 0) +
    (labelFilter !== "all" ? 1 : 0) +
    (epicFilter !== "all" ? 1 : 0) +
    (dueFilter !== "all" ? 1 : 0);

  const hasAnyFilter = Boolean(boardSearch.trim() || assigneeFilter || activeFilterCount > 0);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-[#2C333A]/60 bg-[#1D2125]">
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Search board */}
        <div className="relative w-48 sm:w-56">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8C9BAB]" />
          <input
            type="text"
            value={boardSearch}
            onChange={(e) => setBoardSearch(e.target.value)}
            placeholder="Search board"
            className="h-8 w-full rounded border border-[#38414A] bg-[#22272B] pl-8 pr-7 text-[13px] text-[#DEE4EA] placeholder:text-[#8C9BAB] focus:border-[#579DFF] focus:outline-none"
          />
          {boardSearch && (
            <button
              type="button"
              onClick={() => setBoardSearch("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#8C9BAB] hover:text-[#DEE4EA]"
              aria-label="Clear board search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Assignee Avatar Filter Pills */}
        <div className="flex items-center -space-x-1 pl-1">
          {employees.map((emp) => {
            const active = assigneeFilter === emp.id;
            return (
              <button
                key={emp.id}
                type="button"
                onClick={() => setAssigneeFilter(active ? null : emp.id)}
                className={`relative rounded-full transition-transform hover:z-10 hover:scale-105 focus:outline-none ${
                  active ? "z-10 scale-105" : "opacity-85 hover:opacity-100"
                }`}
                title={`Filter by ${emp.name}`}
                aria-label={`Filter by ${emp.name}`}
              >
                <Avatar user={emp} size="md" ring={active} />
              </button>
            );
          })}
          <button
            type="button"
            onClick={() =>
              setAssigneeFilter(assigneeFilter === "unassigned" ? null : "unassigned")
            }
            className={`ml-2 flex h-7 w-7 items-center justify-center rounded-full border transition-all ${
              assigneeFilter === "unassigned"
                ? "border-[#579DFF] bg-[#1C2B41] text-[#579DFF] ring-2 ring-[#579DFF]/40"
                : "border-[#38414A] bg-[#22272B] text-[#8C9BAB] hover:text-[#DEE4EA] hover:bg-[#282E33]"
            }`}
            title="Filter unassigned"
            aria-label="Filter unassigned"
          >
            <UserX className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Filter Dropdown */}
        <div ref={filterRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setFilterOpen((v) => !v);
              setGroupOpen(false);
            }}
            className={`inline-flex h-8 items-center gap-1.5 rounded border px-2.5 text-[12px] font-semibold transition-colors ${
              activeFilterCount > 0 || filterOpen
                ? "border-[#579DFF] bg-[#1C2B41] text-[#579DFF]"
                : "border-[#38414A] bg-[#22272B] text-[#B6C2CF] hover:bg-[#282E33] hover:text-[#DEE4EA]"
            }`}
          >
            <Filter className="h-3.5 w-3.5" />
            <span>Filter</span>
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-[#579DFF] px-1.5 py-0.2 text-[10px] font-bold text-[#1D2125] tabular-nums">
                {activeFilterCount}
              </span>
            )}
            <ChevronDown className="h-3.5 w-3.5" />
          </button>

          {filterOpen && (
            <div className="absolute left-0 top-9 z-40 w-72 rounded-lg border border-[#38414A] bg-[#22272B] p-3 shadow-jira-modal space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#8C9BAB]">
                  Filter Issues
                </span>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setPriorityFilter("all");
                      setLabelFilter("all");
                      setEpicFilter("all");
                      setDueFilter("all");
                    }}
                    className="text-[11px] font-semibold text-[#579DFF] hover:text-[#85B8FF]"
                  >
                    Reset
                  </button>
                )}
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#8C9BAB]">Priority</label>
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="h-8 w-full rounded border border-[#38414A] bg-[#1D2125] px-2 text-xs text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
                >
                  <option value="all">All priorities</option>
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#8C9BAB]">
                  Label / Service
                </label>
                <select
                  value={labelFilter}
                  onChange={(e) => setLabelFilter(e.target.value)}
                  className="h-8 w-full rounded border border-[#38414A] bg-[#1D2125] px-2 text-xs text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
                >
                  <option value="all">All labels</option>
                  {availableLabels.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#8C9BAB]">
                  Epic / Parent
                </label>
                <select
                  value={epicFilter}
                  onChange={(e) => setEpicFilter(e.target.value)}
                  className="h-8 w-full rounded border border-[#38414A] bg-[#1D2125] px-2 text-xs text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
                >
                  <option value="all">All epics</option>
                  {(activeSpace?.epics || []).map((ep) => (
                    <option key={ep.id} value={ep.id}>
                      {ep.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#8C9BAB]">Due Date</label>
                <select
                  value={dueFilter}
                  onChange={(e) => setDueFilter(e.target.value)}
                  className="h-8 w-full rounded border border-[#38414A] bg-[#1D2125] px-2 text-xs text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
                >
                  <option value="all">Any due date</option>
                  <option value="overdue">Overdue</option>
                  <option value="week">Due within 7 days</option>
                  <option value="nodate">No due date</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {hasAnyFilter && (
          <button
            type="button"
            onClick={clearBoardFilters}
            className="inline-flex h-8 items-center gap-1 rounded px-2 text-[12px] font-semibold text-[#579DFF] hover:bg-[#1C2B41] transition-colors"
          >
            <X className="h-3.5 w-3.5" />
            Clear filters
          </button>
        )}
      </div>

      {/* Right: Group Dropdown */}
      <div ref={groupRef} className="relative">
        <button
          type="button"
          onClick={() => {
            setGroupOpen((v) => !v);
            setFilterOpen(false);
          }}
          className={`inline-flex h-8 items-center gap-1.5 rounded border px-2.5 text-[12px] font-semibold transition-colors ${
            groupBy !== "none"
              ? "border-[#579DFF] bg-[#1C2B41] text-[#579DFF]"
              : "border-[#38414A] bg-[#22272B] text-[#B6C2CF] hover:bg-[#282E33] hover:text-[#DEE4EA]"
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>Group: {groupBy === "none" ? "None" : groupBy.charAt(0).toUpperCase() + groupBy.slice(1)}</span>
          <ChevronDown className="h-3.5 w-3.5" />
        </button>

        {groupOpen && (
          <div className="absolute right-0 top-9 z-40 w-44 rounded-lg border border-[#38414A] bg-[#22272B] p-1.5 shadow-jira-modal">
            {[
              { id: "none", label: "None" },
              { id: "assignee", label: "Assignee" },
              { id: "priority", label: "Priority" },
              { id: "epic", label: "Epic" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setGroupBy(opt.id);
                  setGroupOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded px-2.5 py-1.5 text-left text-[12px] font-medium transition-colors ${
                  groupBy === opt.id
                    ? "bg-[#1C2B41] text-[#579DFF]"
                    : "text-[#B6C2CF] hover:bg-[#282E33] hover:text-[#DEE4EA]"
                }`}
              >
                <span>{opt.label}</span>
                {groupBy === opt.id && <span className="h-1.5 w-1.5 rounded-full bg-[#579DFF]" />}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

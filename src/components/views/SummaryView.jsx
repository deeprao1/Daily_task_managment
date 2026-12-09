import React, { useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Clock, Layers } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { useToast } from "../../context/ToastContext";
import { PRIORITIES, todayISO } from "../../services/storageService";
import { can } from "../../utils/permissions";
import { Avatar } from "../common/Avatar";
import { PriorityBadge } from "../common/PriorityBadge";

function KpiCard({ label, value, sub, tone = "blue", icon: Icon }) {
  const toneColors = {
    blue: "text-[#579DFF] bg-[#1C2B41] border-[#579DFF]/30",
    green: "text-[#4BCE97] bg-[#1C3329] border-[#4BCE97]/30",
    amber: "text-[#F5CD47] bg-[#332E1B] border-[#F5CD47]/30",
    red: "text-[#F87168] bg-[#42221F] border-[#F87168]/30",
  };
  return (
    <div className="rounded-lg border border-[#38414A] bg-[#22272B] p-4 flex items-start justify-between">
      <div>
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#8C9BAB]">{label}</div>
        <div className="mt-1 text-2xl font-extrabold text-[#DEE4EA] tabular-nums">{value}</div>
        <div className="mt-1 text-[12px] text-[#8C9BAB]">{sub}</div>
      </div>
      <div className={`flex h-9 w-9 items-center justify-center rounded-lg border ${toneColors[tone]}`}>
        <Icon className="h-[18px] w-[18px]" />
      </div>
    </div>
  );
}

function EditableSpaceField({
  label,
  value,
  placeholder,
  editable = true,
  accent = false,
  onSave,
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value || "");

  const commit = () => {
    setEditing(false);
    if (draft.trim() !== (value || "")) {
      onSave(draft.trim());
    }
  };

  return (
    <div className="rounded-lg border border-[#38414A] bg-[#22272B] p-4">
      <div
        className={`text-[11px] font-bold uppercase tracking-wider ${
          accent ? "text-[#579DFF]" : "text-[#8C9BAB]"
        }`}
      >
        {label}
      </div>
      {editing && editable ? (
        <input
          type="text"
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
            if (e.key === "Escape") {
              setDraft(value || "");
              setEditing(false);
            }
          }}
          className="mt-1.5 h-8 w-full rounded border border-[#579DFF] bg-[#1D2125] px-2.5 text-[13px] text-[#DEE4EA] focus:outline-none"
        />
      ) : (
        <div
          onClick={() => {
            if (!editable) return;
            setDraft(value || "");
            setEditing(true);
          }}
          title={editable ? "Click to edit" : "View-only access"}
          className={`mt-1 rounded px-1.5 py-1 -mx-1.5 text-[13px] font-semibold text-[#DEE4EA] transition-colors ${
            editable ? "cursor-text hover:bg-[#1D2125]" : ""
          }`}
        >
          {value || <span className="font-normal text-[#8C9BAB]">{placeholder}</span>}
        </div>
      )}
    </div>
  );
}

export function SummaryView() {
  const { activeSpace, activeSpaceTasks, employees, effectiveUser, setSelectedTaskId, updateSpace } =
    useWorkspace();
  const { showToast } = useToast();
  const today = todayISO();
  const canEditSpace = can(effectiveUser, "project:edit", activeSpace);

  const stats = useMemo(() => {
    const total = activeSpaceTasks.length;
    const completed = activeSpaceTasks.filter((t) => t.status === "Done").length;
    const inProgress = activeSpaceTasks.filter(
      (t) => t.status === "In Progress" || t.status === "In Review"
    ).length;
    const overdue = activeSpaceTasks.filter(
      (t) => t.dueDate && t.dueDate < today && t.status !== "Done"
    ).length;

    const statusCounts = (activeSpace?.columns || []).map((c) => {
      const count = activeSpaceTasks.filter((t) => t.status === c.id).length;
      const color =
        c.id === "Done"
          ? "#4BCE97"
          : c.id === "In Progress"
          ? "#579DFF"
          : c.id === "In Review"
          ? "#F5CD47"
          : "#8C9BAB";
      return { id: c.id, label: c.title, count, color };
    });

    const priorityCounts = PRIORITIES.map((p) => ({
      priority: p,
      count: activeSpaceTasks.filter((t) => t.priority === p).length,
      done: activeSpaceTasks.filter((t) => t.priority === p && t.status === "Done").length,
    }));

    const workload = employees
      .map((emp) => {
        const assigned = activeSpaceTasks.filter((t) => t.assigneeId === emp.id);
        const done = assigned.filter((t) => t.status === "Done").length;
        return { emp, total: assigned.length, done };
      })
      .sort((a, b) => b.total - a.total);

    const unassignedCount = activeSpaceTasks.filter((t) => !t.assigneeId).length;

    return {
      total,
      completed,
      inProgress,
      overdue,
      completionPct: total ? Math.round((completed / total) * 100) : 0,
      statusCounts,
      priorityCounts,
      workload,
      unassignedCount,
    };
  }, [activeSpace, activeSpaceTasks, employees, today]);

  const size = 148;
  const stroke = 20;
  const radius = (size - stroke) / 2;
  const circ = 2 * Math.PI * radius;
  let offsetAcc = 0;
  const arcs = stats.total
    ? stats.statusCounts
        .filter((s) => s.count > 0)
        .map((s) => {
          const len = (s.count / stats.total) * circ;
          const arc = { ...s, len, offset: -offsetAcc };
          offsetAcc += len;
          return arc;
        })
    : [];

  const maxWorkload = Math.max(1, ...stats.workload.map((w) => w.total), stats.unassignedCount);

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5">
      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          label="Total Issues"
          value={stats.total}
          sub={`${activeSpace?.name || "Space"} backlog`}
          tone="blue"
          icon={Layers}
        />
        <KpiCard
          label="Completed"
          value={stats.completed}
          sub={`${stats.completionPct}% completion rate`}
          tone="green"
          icon={CheckCircle2}
        />
        <KpiCard
          label="In Progress"
          value={stats.inProgress}
          sub="Active work & in review"
          tone="amber"
          icon={Clock}
        />
        <KpiCard
          label="Overdue"
          value={stats.overdue}
          sub={stats.overdue > 0 ? "Past due date & open" : "All schedules on track"}
          tone={stats.overdue > 0 ? "red" : "green"}
          icon={AlertCircle}
        />
      </div>

      {/* Inline-Editable Focus, Cadence & Notes */}
      {activeSpace && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <EditableSpaceField
            label={canEditSpace ? "Current Focus (Click to edit)" : "Current Focus"}
            value={activeSpace.currentFocus}
            placeholder="No current focus set"
            editable={canEditSpace}
            onSave={(val) => {
              updateSpace(activeSpace.id, { currentFocus: val });
              showToast("Updated Current Focus");
            }}
          />
          <EditableSpaceField
            label={canEditSpace ? "Schedule / Cadence (Click to edit)" : "Schedule / Cadence"}
            value={activeSpace.cadence}
            placeholder="No cadence configured"
            editable={canEditSpace}
            accent
            onSave={(val) => {
              updateSpace(activeSpace.id, { cadence: val });
              showToast("Updated Schedule / Cadence");
            }}
          />
          <EditableSpaceField
            label={canEditSpace ? "Notes & Remarks (Click to edit)" : "Notes & Remarks"}
            value={activeSpace.notes || activeSpace.remarks}
            placeholder="No notes"
            editable={canEditSpace}
            onSave={(val) => {
              updateSpace(activeSpace.id, { notes: val });
              showToast("Updated Project Notes");
            }}
          />
        </div>
      )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-[#38414A] bg-[#22272B] p-5">
          <h2 className="text-[14px] font-bold text-[#DEE4EA]">Status Overview</h2>
          <p className="text-[12px] text-[#8C9BAB] mb-4">
            Distribution of work items across board columns
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative flex shrink-0 items-center justify-center">
              <svg width={size} height={size} className="-rotate-90">
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="transparent"
                  stroke="#161A1D"
                  strokeWidth={stroke}
                />
                {arcs.map((arc) => (
                  <circle
                    key={arc.id}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="transparent"
                    stroke={arc.color}
                    strokeWidth={stroke}
                    strokeDasharray={`${arc.len} ${circ}`}
                    strokeDashoffset={arc.offset}
                    className="transition-all duration-500"
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-extrabold text-[#DEE4EA] tabular-nums">
                  {stats.total}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C9BAB]">
                  Total
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2">
              {stats.statusCounts.map((s) => {
                const pct = stats.total ? Math.round((s.count / stats.total) * 100) : 0;
                return (
                  <div
                    key={s.id}
                    className="flex items-center justify-between rounded border border-[#2C333A] bg-[#1D2125] px-3 py-2 text-[12px]"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: s.color }}
                      />
                      <span className="font-semibold text-[#DEE4EA]">{s.label}</span>
                    </div>
                    <div className="tabular-nums text-[#8C9BAB]">
                      <span className="font-bold text-[#DEE4EA] mr-1.5">{s.count}</span>({pct}%)
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-[#38414A] bg-[#22272B] p-5">
          <h2 className="text-[14px] font-bold text-[#DEE4EA]">Priority Breakdown</h2>
          <p className="text-[12px] text-[#8C9BAB] mb-4">
            Open and completed items segmented by priority level
          </p>

          <div className="space-y-3.5">
            {stats.priorityCounts.map((row) => {
              const pct = stats.total ? Math.round((row.count / stats.total) * 100) : 0;
              const barColor =
                row.priority === "Highest"
                  ? "bg-[#F87168]"
                  : row.priority === "High"
                  ? "bg-[#FEA362]"
                  : row.priority === "Medium"
                  ? "bg-[#F5CD47]"
                  : "bg-[#579DFF]";
              return (
                <div key={row.priority} className="space-y-1.5">
                  <div className="flex items-center justify-between text-[12px]">
                    <div className="flex items-center gap-2">
                      <PriorityBadge priority={row.priority} showLabel />
                    </div>
                    <span className="font-semibold text-[#B6C2CF] tabular-nums">
                      {row.count} items · {row.done} done ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#161A1D] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Team Workload + Recent Items */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-[#38414A] bg-[#22272B] p-5">
          <h2 className="text-[14px] font-bold text-[#DEE4EA]">Team Workload</h2>
          <p className="text-[12px] text-[#8C9BAB] mb-4">
            Assigned tasks per team member in {activeSpace?.name}
          </p>

          <div className="space-y-3">
            {stats.workload.map(({ emp, total, done }) => {
              const pct = Math.round((total / maxWorkload) * 100);
              return (
                <div key={emp.id} className="space-y-1">
                  <div className="flex items-center justify-between text-[12px]">
                    <div className="flex items-center gap-2 min-w-0">
                      <Avatar user={emp} size="xs" />
                      <span className="font-semibold text-[#DEE4EA] truncate">{emp.name}</span>
                    </div>
                    <span className="text-[#8C9BAB] tabular-nums shrink-0">
                      <strong className="text-[#DEE4EA]">{total}</strong> assigned ({done} done)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#161A1D] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#579DFF] transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
            <div className="space-y-1 pt-1">
              <div className="flex items-center justify-between text-[12px]">
                <div className="flex items-center gap-2">
                  <Avatar user={null} size="xs" />
                  <span className="font-semibold text-[#8C9BAB]">Unassigned</span>
                </div>
                <span className="text-[#8C9BAB] tabular-nums">{stats.unassignedCount} items</span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#161A1D] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#8C9BAB]/60 transition-all duration-500"
                  style={{ width: `${Math.round((stats.unassignedCount / maxWorkload) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-[#38414A] bg-[#22272B] p-5">
          <h2 className="text-[14px] font-bold text-[#DEE4EA]">Recently Updated Items</h2>
          <p className="text-[12px] text-[#8C9BAB] mb-4">
            Latest changes across {activeSpace?.name}
          </p>

          <div className="space-y-2">
            {[...activeSpaceTasks]
              .sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""))
              .slice(0, 6)
              .map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTaskId(t.id)}
                  className="flex w-full items-center justify-between gap-2 rounded border border-[#2C333A] bg-[#1D2125] px-3 py-2 text-left hover:bg-[#282E33] transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <PriorityBadge priority={t.priority} />
                    <span className="font-mono text-[11px] font-semibold text-[#579DFF] shrink-0 tabular-nums">
                      {t.key}
                    </span>
                    <span className="truncate text-[13px] font-medium text-[#DEE4EA]">
                      {t.title}
                    </span>
                  </div>
                  <span className="rounded bg-[#22272B] border border-[#38414A] px-1.5 py-0.5 text-[10px] font-bold text-[#8C9BAB] shrink-0">
                    {t.status}
                  </span>
                </button>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useMemo } from "react";
import { Calendar, CheckCircle2, Plus, Sparkles } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { todayISO } from "../../services/storageService";
import { can } from "../../utils/permissions";
import { PriorityBadge } from "../common/PriorityBadge";
import { StatusPill } from "../common/StatusPill";

export function ForYouView() {
  const {
    spaces,
    tasks,
    currentUser,
    effectiveUser,
    selectSpace,
    setSelectedTaskId,
    updateTask,
    openCreateModal,
  } = useWorkspace();

  const today = todayISO();
  const spacesMap = useMemo(() => new Map(spaces.map((s) => [s.id, s])), [spaces]);

  const myTasks = useMemo(
    () => tasks.filter((t) => t.assigneeId === currentUser?.id && t.status !== "Done"),
    [currentUser, tasks]
  );

  const dueTodayOrOverdue = useMemo(
    () =>
      tasks.filter(
        (t) => t.status !== "Done" && t.dueDate && t.dueDate <= today
      ),
    [tasks, today]
  );

  const cadenceSpaces = useMemo(
    () =>
      spaces.filter(
        (s) => s.cadence || s.seoReport === "Pending" || s.status === "Site Down"
      ),
    [spaces]
  );

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-[20px] font-bold text-[#DEE4EA]">
            <Sparkles className="h-5 w-5 text-[#579DFF]" />
            For You — {currentUser?.name}
          </h1>
          <p className="text-[13px] text-[#8C9BAB]">
            Assigned tasks, due-today deadlines, and recurring Wednesday / daily cadences
          </p>
        </div>
        {can(effectiveUser, "task:create") && (
          <button
            type="button"
            onClick={() => openCreateModal({ assigneeId: currentUser?.id })}
            className="inline-flex items-center gap-1.5 rounded bg-[#579DFF] px-3 py-1.5 text-[13px] font-bold text-[#1D2125] hover:bg-[#85B8FF]"
          >
            <Plus className="h-4 w-4" /> New Task
          </button>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Assigned to Me */}
        <div className="rounded-lg border border-[#38414A] bg-[#22272B] p-4 space-y-3">
          <h2 className="text-[14px] font-bold text-[#DEE4EA]">
            Assigned to Me ({myTasks.length})
          </h2>
          {myTasks.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#8C9BAB]">
              You have no open assigned items.
            </div>
          ) : (
            <div className="space-y-2">
              {myTasks.map((t) => {
                const sp = spacesMap.get(t.spaceId);
                return (
                  <div
                    key={t.id}
                    className="flex items-center justify-between gap-2 rounded border border-[#2C333A] bg-[#1D2125] px-3 py-2 hover:bg-[#282E33] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        selectSpace(t.spaceId);
                        setSelectedTaskId(t.id);
                      }}
                      className="flex-1 min-w-0 text-left"
                    >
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
                    </button>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <StatusPill status={t.status} />
                      {can(effectiveUser, "task:edit", t) && (
                        <button
                          type="button"
                          onClick={() => updateTask(t.id, { status: "Done" })}
                          className="rounded p-1 text-[#8C9BAB] hover:bg-[#1C3329] hover:text-[#4BCE97]"
                          title="Mark Done"
                          aria-label={`Mark ${t.key} Done`}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Cadence & Due Today */}
        <div className="space-y-5">
          <div className="rounded-lg border border-[#38414A] bg-[#22272B] p-4 space-y-3">
            <h2 className="flex items-center gap-2 text-[14px] font-bold text-[#DEE4EA]">
              <Calendar className="h-4 w-4 text-[#F5CD47]" />
              Due Today &amp; Overdue ({dueTodayOrOverdue.length})
            </h2>
            {dueTodayOrOverdue.length === 0 ? (
              <div className="py-4 text-xs text-[#8C9BAB]">No overdue or due-today tasks.</div>
            ) : (
              <div className="space-y-2">
                {dueTodayOrOverdue.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      selectSpace(t.spaceId);
                      setSelectedTaskId(t.id);
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded border border-[#2C333A] bg-[#1D2125] px-3 py-2 text-left hover:bg-[#282E33]"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <PriorityBadge priority={t.priority} />
                      <span className="font-mono text-[11px] font-bold text-[#579DFF]">
                        {t.key}
                      </span>
                      <span className="truncate text-[13px] font-medium text-[#DEE4EA]">
                        {t.title}
                      </span>
                    </div>
                    <span
                      className={`text-[11px] font-semibold tabular-nums shrink-0 ${
                        t.dueDate < today ? "text-[#F87168]" : "text-[#F5CD47]"
                      }`}
                    >
                      {t.dueDate}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-lg border border-[#38414A] bg-[#22272B] p-4 space-y-3">
            <h2 className="text-[14px] font-bold text-[#DEE4EA]">
              Recurring Cadence &amp; Priority Alerts ({cadenceSpaces.length})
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
                    status={
                      sp.status === "Site Down"
                        ? "Site Down"
                        : sp.seoReport === "Pending"
                        ? "Pending"
                        : sp.status
                    }
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

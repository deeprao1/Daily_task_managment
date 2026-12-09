import React, { useMemo, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { fmtShortDate, offsetISO, todayISO } from "../../services/storageService";
import { Avatar } from "../common/Avatar";

function parseDay(iso) {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function diffDays(aISO, bISO) {
  const a = parseDay(aISO);
  const b = parseDay(bISO);
  if (!a || !b) return 0;
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

export function TimelineView() {
  const { activeSpaceTasks, employees, setSelectedTaskId, updateTask } = useWorkspace();
  const [windowDays, setWindowDays] = useState(21);
  const [offsetDays, setOffsetDays] = useState(-5);

  const employeesMap = useMemo(() => new Map(employees.map((e) => [e.id, e])), [employees]);
  const today = todayISO();

  const dates = useMemo(() => {
    return Array.from({ length: windowDays }, (_, i) => offsetISO(offsetDays + i));
  }, [offsetDays, windowDays]);

  const startBound = dates[0];
  const endBound = dates[dates.length - 1];
  const todayIndex = dates.indexOf(today);

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-3">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOffsetDays((v) => v - 7)}
            className="flex h-8 w-8 items-center justify-center rounded border border-[#38414A] bg-[#22272B] text-[#B6C2CF] hover:bg-[#282E33] hover:text-[#DEE4EA]"
            aria-label="Previous week"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setOffsetDays(-5)}
            className="h-8 rounded border border-[#38414A] bg-[#22272B] px-3 text-[12px] font-semibold text-[#DEE4EA] hover:bg-[#282E33]"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => setOffsetDays((v) => v + 7)}
            className="flex h-8 w-8 items-center justify-center rounded border border-[#38414A] bg-[#22272B] text-[#B6C2CF] hover:bg-[#282E33] hover:text-[#DEE4EA]"
            aria-label="Next week"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <span className="ml-2 text-[12px] font-semibold text-[#8C9BAB] tabular-nums">
            {fmtShortDate(startBound)} — {fmtShortDate(endBound)}
          </span>
        </div>

        <div className="inline-flex rounded border border-[#38414A] bg-[#22272B] p-0.5">
          {[
            { days: 14, label: "2 Weeks" },
            { days: 21, label: "3 Weeks" },
            { days: 30, label: "1 Month" },
          ].map((opt) => (
            <button
              key={opt.days}
              type="button"
              onClick={() => setWindowDays(opt.days)}
              className={`rounded px-2.5 py-1 text-[12px] font-semibold transition-colors ${
                windowDays === opt.days
                  ? "bg-[#579DFF] text-[#1D2125]"
                  : "text-[#8C9BAB] hover:text-[#DEE4EA]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Gantt Grid */}
      <div className="overflow-x-auto rounded-lg border border-[#2C333A] bg-[#161A1D]">
        <div className="min-w-[860px]">
          {/* Header Row */}
          <div className="flex border-b border-[#2C333A] bg-[#1D2125]">
            <div className="w-64 shrink-0 border-r border-[#2C333A] px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-[#8C9BAB]">
              Work Item
            </div>
            <div className="relative flex flex-1">
              {dates.map((iso) => {
                const d = parseDay(iso);
                const isToday = iso === today;
                const isWeekend = d ? d.getDay() === 0 || d.getDay() === 6 : false;
                return (
                  <div
                    key={iso}
                    className={`flex-1 border-r border-[#2C333A]/50 py-1.5 text-center text-[10px] font-semibold tabular-nums ${
                      isToday
                        ? "bg-[#1C2B41] text-[#579DFF]"
                        : isWeekend
                        ? "bg-[#161A1D]/60 text-[#8C9BAB]/60"
                        : "text-[#8C9BAB]"
                    }`}
                  >
                    <div>{d ? d.toLocaleDateString("en-US", { weekday: "narrow" }) : ""}</div>
                    <div>{d ? d.getDate() : ""}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Task Rows */}
          <div className="divide-y divide-[#2C333A]">
            {activeSpaceTasks.length === 0 ? (
              <div className="py-12 text-center text-[13px] text-[#8C9BAB]">
                No tasks in this space yet. Create a task to plot it on the timeline.
              </div>
            ) : (
              activeSpaceTasks.map((task) => {
                const assignee = employeesMap.get(task.assigneeId);
                const start = task.startDate || (task.createdAt ? task.createdAt.slice(0, 10) : today);
                const end = task.dueDate || start;
                const safeEnd = end < start ? start : end;

                const startIdx = diffDays(startBound, start);
                const endIdx = diffDays(startBound, safeEnd);

                const clampedStart = Math.max(0, startIdx);
                const clampedEnd = Math.min(windowDays - 1, endIdx);
                const visible = endIdx >= 0 && startIdx <= windowDays - 1;

                const leftPct = (clampedStart / windowDays) * 100;
                const widthPct = Math.max(
                  (1 / windowDays) * 100,
                  ((clampedEnd - clampedStart + 1) / windowDays) * 100
                );

                const barColor =
                  task.status === "Done"
                    ? "bg-[#4BCE97] text-[#1D2125]"
                    : task.status === "In Progress"
                    ? "bg-[#579DFF] text-[#1D2125]"
                    : task.status === "In Review"
                    ? "bg-[#F5CD47] text-[#1D2125]"
                    : "bg-[#38414A] text-[#DEE4EA]";

                return (
                  <div key={task.id} className="flex items-center hover:bg-[#22272B]/70">
                    {/* Left Task Label */}
                    <button
                      type="button"
                      onClick={() => setSelectedTaskId(task.id)}
                      className="flex w-64 shrink-0 items-center justify-between gap-2 border-r border-[#2C333A] px-3 py-2.5 text-left"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[11px] font-semibold text-[#579DFF] tabular-nums">
                            {task.key}
                          </span>
                          <span className="truncate text-[12px] font-medium text-[#DEE4EA]">
                            {task.title}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[10px] text-[#8C9BAB] tabular-nums">
                          {fmtShortDate(start)} → {task.dueDate ? fmtShortDate(task.dueDate) : "No due date"}
                        </div>
                      </div>
                      <Avatar user={assignee} size="xs" />
                    </button>

                    {/* Timeline Track */}
                    <div className="relative flex flex-1 h-11 items-center">
                      {/* Grid lines + Today marker */}
                      {dates.map((iso) => (
                        <div
                          key={iso}
                          className="h-full flex-1 border-r border-[#2C333A]/30"
                        />
                      ))}
                      {todayIndex >= 0 && (
                        <div
                          className="pointer-events-none absolute top-0 bottom-0 w-[2px] bg-[#579DFF]/60 z-10"
                          style={{ left: `${((todayIndex + 0.5) / windowDays) * 100}%` }}
                        />
                      )}

                      {visible ? (
                        <button
                          type="button"
                          onClick={() => setSelectedTaskId(task.id)}
                          style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                          className={`absolute z-20 flex h-6 items-center justify-between gap-1 rounded px-2 text-[11px] font-bold shadow-sm hover:brightness-110 transition-all truncate ${barColor}`}
                          title={`${task.key}: ${task.title} (${start} to ${safeEnd})`}
                        >
                          <span className="truncate">{task.title}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            updateTask(
                              task.id,
                              { startDate: today, dueDate: offsetISO(3) },
                              "scheduled dates on timeline"
                            )
                          }
                          className="absolute right-3 z-20 inline-flex items-center gap-1 rounded border border-[#38414A] bg-[#22272B] px-2 py-0.5 text-[10px] font-semibold text-[#8C9BAB] hover:text-[#DEE4EA]"
                        >
                          <Calendar className="h-3 w-3" /> Schedule today
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

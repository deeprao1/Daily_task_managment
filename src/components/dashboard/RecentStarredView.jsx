import React, { useMemo } from "react";
import { Clock, Star } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { PriorityBadge } from "../common/PriorityBadge";
import { StatusPill } from "../common/StatusPill";

export function RecentStarredView({ mode = "recent" }) {
  const {
    spaces,
    tasks,
    recentSpaceIds,
    recentTaskIds,
    selectSpace,
    setSelectedTaskId,
    toggleStarSpace,
    toggleStarTask,
  } = useWorkspace();

  const spacesMap = useMemo(() => new Map(spaces.map((s) => [s.id, s])), [spaces]);
  const tasksMap = useMemo(() => new Map(tasks.map((t) => [t.id, t])), [tasks]);

  const spaceList = useMemo(() => {
    if (mode === "starred") return spaces.filter((s) => s.starred);
    const list = recentSpaceIds.map((id) => spacesMap.get(id)).filter(Boolean);
    return list.length ? list : spaces.slice(0, 6);
  }, [mode, recentSpaceIds, spaces, spacesMap]);

  const taskList = useMemo(() => {
    if (mode === "starred") return tasks.filter((t) => t.starred);
    const list = recentTaskIds.map((id) => tasksMap.get(id)).filter(Boolean);
    return list.length
      ? list
      : [...tasks]
          .sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""))
          .slice(0, 8);
  }, [mode, recentTaskIds, tasks, tasksMap]);

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-[20px] font-bold text-[#DEE4EA]">
          {mode === "starred" ? (
            <Star className="h-5 w-5 text-[#F5CD47] fill-current" />
          ) : (
            <Clock className="h-5 w-5 text-[#579DFF]" />
          )}
          {mode === "starred" ? "Starred Spaces & Tasks" : "Recently Viewed Spaces & Tasks"}
        </h1>
        <p className="text-[13px] text-[#8C9BAB]">
          {mode === "starred"
            ? "Pinned client projects and bookmarked work items"
            : "Automatically tracks the client boards and issues you opened most recently"}
        </p>
      </div>

      {/* Spaces Grid */}
      <div className="space-y-2.5">
        <h2 className="text-[13px] font-bold uppercase tracking-wider text-[#8C9BAB]">
          {mode === "starred" ? `Starred Spaces (${spaceList.length})` : "Recent Spaces"}
        </h2>
        {spaceList.length === 0 ? (
          <div className="rounded-lg border border-[#38414A] bg-[#22272B] p-6 text-center text-xs text-[#8C9BAB]">
            No starred spaces yet. Click the star icon next to any client project to pin it here.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {spaceList.map((sp) => (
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
                      <div className="truncate text-[11px] text-[#8C9BAB]">
                        {sp.niche || sp.platform || "Project Space"}
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleStarSpace(sp.id)}
                    className="p-1 text-[#F5CD47]"
                    aria-label="Toggle star space"
                  >
                    <Star
                      className={`h-4 w-4 ${sp.starred ? "fill-current" : "text-[#8C9BAB]"}`}
                    />
                  </button>
                </div>
                <div className="flex items-center justify-between border-t border-[#2C333A] pt-2.5 text-[11px] text-[#8C9BAB]">
                  <span>{tasks.filter((t) => t.spaceId === sp.id).length} tasks</span>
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
        )}
      </div>

      {/* Tasks List */}
      <div className="space-y-2.5">
        <h2 className="text-[13px] font-bold uppercase tracking-wider text-[#8C9BAB]">
          {mode === "starred" ? `Starred Tasks (${taskList.length})` : "Recent Work Items"}
        </h2>
        {taskList.length === 0 ? (
          <div className="rounded-lg border border-[#38414A] bg-[#22272B] p-6 text-center text-xs text-[#8C9BAB]">
            {mode === "starred"
              ? "No starred tasks yet. Open any task and click the star icon in its header."
              : "No recently opened tasks yet."}
          </div>
        ) : (
          <div className="space-y-1.5">
            {taskList.map((t) => {
              const sp = spacesMap.get(t.spaceId);
              return (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#38414A] bg-[#22272B] px-3.5 py-2.5 hover:bg-[#282E33]"
                >
                  <button
                    type="button"
                    onClick={() => {
                      selectSpace(t.spaceId);
                      setSelectedTaskId(t.id);
                    }}
                    className="flex flex-1 items-center gap-2.5 text-left min-w-0"
                  >
                    <PriorityBadge priority={t.priority} />
                    <span className="font-mono text-[11px] font-bold text-[#579DFF] shrink-0">
                      {t.key}
                    </span>
                    <span className="truncate text-[13px] font-medium text-[#DEE4EA]">
                      {t.title}
                    </span>
                    <span className="text-[11px] text-[#8C9BAB] hidden sm:inline shrink-0">
                      · {sp?.name}
                    </span>
                  </button>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusPill status={t.status} />
                    <button
                      type="button"
                      onClick={() => toggleStarTask(t.id)}
                      className="p-1"
                      aria-label="Toggle star task"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          t.starred ? "fill-current text-[#F5CD47]" : "text-[#8C9BAB]"
                        }`}
                      />
                    </button>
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

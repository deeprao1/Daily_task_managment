import React, { useMemo, useState } from "react";
import { Plus, Search, X } from "lucide-react";
import { uid } from "../../services/storageService";
import { PriorityBadge } from "../common/PriorityBadge";
import { StatusPill } from "../common/StatusPill";

const LINK_TYPES = ["relates to", "blocks", "is blocked by"];

export function LinkedItemsSection({
  task,
  allTasks,
  spacesMap,
  canEdit = true,
  showLinkPanel,
  setShowLinkPanel,
  onOpenTask,
  onUpdateLinks,
}) {
  const [relation, setRelation] = useState("relates to");
  const [search, setSearch] = useState("");
  const [targetId, setTargetId] = useState("");

  const tasksMap = useMemo(() => new Map(allTasks.map((t) => [t.id, t])), [allTasks]);

  const candidates = useMemo(() => {
    const q = search.trim().toLowerCase();
    const linkedIds = new Set((task.linkedItems || []).map((l) => l.targetId));
    return allTasks
      .filter((t) => {
        if (t.id === task.id || linkedIds.has(t.id)) return false;
        if (!q) return true;
        return t.key?.toLowerCase().includes(q) || t.title?.toLowerCase().includes(q);
      })
      .slice(0, 20);
  }, [allTasks, search, task.id, task.linkedItems]);

  const handleAddLink = async (e) => {
    e.preventDefault();
    if (!targetId) return;
    const target = tasksMap.get(targetId);
    const next = [
      ...(task.linkedItems || []),
      { id: uid("lnk"), relation, targetId },
    ];
    await onUpdateLinks(next, `linked "${relation} ${target?.key || "item"}"`);
    setTargetId("");
    setSearch("");
    setShowLinkPanel(false);
  };

  const handleRemoveLink = async (linkId) => {
    const next = (task.linkedItems || []).filter((l) => l.id !== linkId);
    await onUpdateLinks(next, "removed linked work item");
  };

  if (!showLinkPanel && (task.linkedItems?.length || 0) === 0) return null;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h3 className="text-[13px] font-bold text-[#DEE4EA]">Linked work items</h3>
        {canEdit && (
          <button
            type="button"
            onClick={() => setShowLinkPanel((v) => !v)}
            className="inline-flex items-center gap-1 rounded px-2 py-1 text-[12px] font-semibold text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA]"
          >
            <Plus className="h-3.5 w-3.5" /> Link
          </button>
        )}
      </div>

      {showLinkPanel && canEdit && (
        <form
          onSubmit={handleAddLink}
          className="space-y-2 rounded border border-[#38414A] bg-[#1D2125] p-2.5"
        >
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={relation}
              onChange={(e) => setRelation(e.target.value)}
              className="h-8 rounded border border-[#38414A] bg-[#22272B] px-2 text-[12px] text-[#DEE4EA]"
            >
              {LINK_TYPES.map((lt) => (
                <option key={lt} value={lt}>
                  {lt}
                </option>
              ))}
            </select>

            <div className="relative flex-1 min-w-[160px]">
              <Search className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8C9BAB]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search key or title..."
                className="h-8 w-full rounded border border-[#38414A] bg-[#22272B] pl-7 pr-2 text-[12px] text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
              className="h-8 flex-1 min-w-[180px] rounded border border-[#38414A] bg-[#22272B] px-2 text-[12px] text-[#DEE4EA]"
            >
              <option value="">Select work item ({candidates.length})...</option>
              {candidates.map((cand) => {
                const sp = spacesMap.get(cand.spaceId);
                return (
                  <option key={cand.id} value={cand.id}>
                    {cand.key} — {cand.title} ({sp?.name || ""})
                  </option>
                );
              })}
            </select>
            <button
              type="submit"
              disabled={!targetId}
              className="h-8 rounded bg-[#579DFF] px-3 text-[12px] font-bold text-[#1D2125] disabled:opacity-40"
            >
              Link
            </button>
          </div>
        </form>
      )}

      {(task.linkedItems?.length || 0) > 0 && (
        <div className="divide-y divide-[#2C333A] rounded border border-[#38414A] bg-[#1D2125]">
          {task.linkedItems.map((lnk) => {
            const target = tasksMap.get(lnk.targetId);
            if (!target) return null;
            return (
              <div
                key={lnk.id}
                className="group flex items-center justify-between gap-2 px-3 py-2 hover:bg-[#282E33]/60"
              >
                <button
                  type="button"
                  onClick={() => onOpenTask(target.id)}
                  className="flex flex-1 items-center gap-2 text-left min-w-0"
                >
                  <span className="rounded bg-[#22272B] border border-[#38414A] px-1.5 py-0.5 text-[10px] font-semibold text-[#8C9BAB] shrink-0">
                    {lnk.relation}
                  </span>
                  <PriorityBadge priority={target.priority} />
                  <span className="font-mono text-[11px] font-bold text-[#579DFF] shrink-0">
                    {target.key}
                  </span>
                  <span className="truncate text-[12px] text-[#DEE4EA]">{target.title}</span>
                </button>
                <div className="flex items-center gap-1.5 shrink-0">
                  <StatusPill status={target.status} />
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => handleRemoveLink(lnk.id)}
                      className="rounded p-1 text-[#8C9BAB] opacity-0 group-hover:opacity-100 hover:text-[#F87168]"
                      aria-label="Remove link"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

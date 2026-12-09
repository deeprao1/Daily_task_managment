import React, { useState } from "react";
import { ChevronDown, ChevronRight, Lock, Plus, X } from "lucide-react";
import { fmtDateTime, PRIORITIES, TEAMS } from "../../services/storageService";
import { Avatar } from "../common/Avatar";
import { PriorityBadge } from "../common/PriorityBadge";
import { getStatusStyle, StatusPill } from "../common/StatusPill";

export function TaskMetadataPanel({
  task,
  space,
  employees,
  customLabels = [],
  currentUser,
  canEdit = true,
  onUpdate,
  onCreateEpic,
}) {
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [newLabel, setNewLabel] = useState("");
  const [addingLabel, setAddingLabel] = useState(false);
  const [addingEpic, setAddingEpic] = useState(false);
  const [newEpicName, setNewEpicName] = useState("");

  const columns = space?.columns || [];
  const epics = space?.epics || [];
  const assignee = employees.find((e) => e.id === task.assigneeId);
  const reporter = employees.find((e) => e.id === task.reporterId);
  const epic = epics.find((e) => e.id === task.epicId);

  const addLabel = (lbl) => {
    const clean = lbl.trim();
    if (!clean) return;
    if (!(task.labels || []).includes(clean)) {
      onUpdate({ labels: [...(task.labels || []), clean] }, `added label "${clean}"`);
    }
    setNewLabel("");
    setAddingLabel(false);
  };

  const removeLabel = (lbl) => {
    onUpdate(
      { labels: (task.labels || []).filter((x) => x !== lbl) },
      `removed label "${lbl}"`
    );
  };

  const handleCreateEpic = async (e) => {
    e.preventDefault();
    const clean = newEpicName.trim();
    if (!clean) {
      setAddingEpic(false);
      return;
    }
    const created = await onCreateEpic(clean);
    if (created) {
      onUpdate({ epicId: created.id }, `linked parent epic "${created.name}"`);
    }
    setNewEpicName("");
    setAddingEpic(false);
  };

  return (
    <div className="space-y-4">
      {/* Status Selector */}
      <div className="flex items-center justify-between gap-2">
        {canEdit ? (
          <select
            value={task.status}
            onChange={(e) => onUpdate({ status: e.target.value })}
            aria-label="Task status"
            className={`h-8 rounded border px-3 text-[12px] font-bold uppercase tracking-wide focus:outline-none focus:ring-2 focus:ring-[#579DFF]/40 cursor-pointer ${getStatusStyle(
              task.status
            )}`}
          >
            {columns.map((c) => (
              <option key={c.id} value={c.id} className="bg-[#22272B] text-[#DEE4EA]">
                {c.title}
              </option>
            ))}
          </select>
        ) : (
          <>
            <StatusPill status={task.status} />
            <span className="inline-flex items-center gap-1 rounded bg-[#1D2125] border border-[#38414A] px-2 py-1 text-[11px] text-[#8C9BAB]">
              <Lock className="h-3 w-3" /> View-only
            </span>
          </>
        )}
      </div>

      {/* Collapsible Details Card */}
      <div className="rounded-lg border border-[#38414A] bg-[#1D2125]">
        <button
          type="button"
          onClick={() => setDetailsOpen((v) => !v)}
          className="flex w-full items-center justify-between border-b border-[#2C333A] px-3.5 py-2.5 text-left"
        >
          <span className="text-[13px] font-bold text-[#DEE4EA]">Details</span>
          {detailsOpen ? (
            <ChevronDown className="h-4 w-4 text-[#8C9BAB]" />
          ) : (
            <ChevronRight className="h-4 w-4 text-[#8C9BAB]" />
          )}
        </button>

        {detailsOpen && (
          <div className="p-3.5 space-y-3.5 text-[12px]">
            {/* Assignee */}
            <div className="grid grid-cols-12 items-start gap-2">
              <span className="col-span-4 pt-1 font-semibold text-[#8C9BAB]">Assignee</span>
              <div className="col-span-8 space-y-1">
                <div className="flex items-center gap-2">
                  <Avatar user={assignee} size="xs" />
                  {canEdit ? (
                    <select
                      value={task.assigneeId || ""}
                      onChange={(e) => onUpdate({ assigneeId: e.target.value })}
                      className="h-7 flex-1 min-w-0 rounded border border-transparent bg-transparent px-1 text-[12px] text-[#DEE4EA] hover:border-[#38414A] focus:border-[#579DFF] focus:bg-[#22272B] focus:outline-none"
                    >
                      <option value="" className="bg-[#22272B] text-[#8C9BAB]">
                        Unassigned
                      </option>
                      {employees.map((emp) => (
                        <option key={emp.id} value={emp.id} className="bg-[#22272B] text-[#DEE4EA]">
                          {emp.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="truncate text-[12px] text-[#DEE4EA]">
                      {assignee?.name || "Unassigned"}
                    </span>
                  )}
                </div>
                {canEdit && currentUser && task.assigneeId !== currentUser.id && (
                  <button
                    type="button"
                    onClick={() => onUpdate({ assigneeId: currentUser.id })}
                    className="text-[11px] font-semibold text-[#579DFF] hover:underline"
                  >
                    Assign to me
                  </button>
                )}
              </div>
            </div>

            {/* Parent / Epic */}
            <div className="grid grid-cols-12 items-start gap-2">
              <span className="col-span-4 pt-1 font-semibold text-[#8C9BAB]">Parent</span>
              <div className="col-span-8 space-y-1.5">
                {canEdit ? (
                  <>
                    <select
                      value={task.epicId || ""}
                      onChange={(e) => {
                        if (e.target.value === "__new__") {
                          setAddingEpic(true);
                          return;
                        }
                        const ep = epics.find((x) => x.id === e.target.value);
                        onUpdate(
                          { epicId: e.target.value },
                          ep ? `linked parent epic "${ep.name}"` : "cleared parent epic"
                        );
                      }}
                      className="h-7 w-full rounded border border-transparent bg-transparent px-1 text-[12px] text-[#DEE4EA] hover:border-[#38414A] focus:border-[#579DFF] focus:bg-[#22272B] focus:outline-none"
                    >
                      <option value="" className="bg-[#22272B] text-[#8C9BAB]">
                        None
                      </option>
                      {epics.map((ep) => (
                        <option key={ep.id} value={ep.id} className="bg-[#22272B] text-[#DEE4EA]">
                          {ep.name}
                        </option>
                      ))}
                      <option value="__new__" className="bg-[#22272B] text-[#579DFF]">
                        + Create new epic...
                      </option>
                    </select>

                    {addingEpic && (
                      <form onSubmit={handleCreateEpic} className="flex gap-1">
                        <input
                          type="text"
                          autoFocus
                          value={newEpicName}
                          onChange={(e) => setNewEpicName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Escape") setAddingEpic(false);
                          }}
                          placeholder="Epic name..."
                          className="h-7 flex-1 min-w-0 rounded border border-[#579DFF] bg-[#22272B] px-2 text-[11px] text-[#DEE4EA] focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="rounded bg-[#579DFF] px-2 text-[11px] font-bold text-[#1D2125]"
                        >
                          Add
                        </button>
                      </form>
                    )}
                  </>
                ) : (
                  <span className="text-[12px] text-[#DEE4EA]">{epic?.name || "None"}</span>
                )}
              </div>
            </div>

            {/* Priority */}
            <div className="grid grid-cols-12 items-center gap-2">
              <span className="col-span-4 font-semibold text-[#8C9BAB]">Priority</span>
              <div className="col-span-8 flex items-center gap-1.5">
                <PriorityBadge priority={task.priority} />
                {canEdit ? (
                  <select
                    value={task.priority}
                    onChange={(e) => onUpdate({ priority: e.target.value })}
                    className="h-7 flex-1 rounded border border-transparent bg-transparent px-1 text-[12px] text-[#DEE4EA] hover:border-[#38414A] focus:border-[#579DFF] focus:bg-[#22272B] focus:outline-none"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p} className="bg-[#22272B] text-[#DEE4EA]">
                        {p}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="text-[12px] text-[#DEE4EA]">{task.priority}</span>
                )}
              </div>
            </div>

            {/* Labels */}
            <div className="grid grid-cols-12 items-start gap-2">
              <span className="col-span-4 pt-1 font-semibold text-[#8C9BAB]">Labels</span>
              <div className="col-span-8 space-y-1.5">
                <div className="flex flex-wrap gap-1">
                  {(task.labels || []).map((lbl) => (
                    <span
                      key={lbl}
                      className="inline-flex items-center gap-1 rounded bg-[#282E33] border border-[#38414A] px-1.5 py-0.5 text-[11px] font-semibold text-[#B6C2CF]"
                    >
                      {lbl}
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => removeLabel(lbl)}
                          className="text-[#8C9BAB] hover:text-[#F87168]"
                          aria-label={`Remove ${lbl}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </span>
                  ))}
                  {canEdit && !addingLabel && (
                    <button
                      type="button"
                      onClick={() => setAddingLabel(true)}
                      className="inline-flex items-center gap-0.5 rounded border border-dashed border-[#38414A] px-1.5 py-0.5 text-[11px] text-[#8C9BAB] hover:border-[#579DFF] hover:text-[#579DFF]"
                    >
                      <Plus className="h-3 w-3" /> Add
                    </button>
                  )}
                  {!canEdit && (task.labels || []).length === 0 && (
                    <span className="text-[12px] text-[#8C9BAB]">None</span>
                  )}
                </div>

                {canEdit && addingLabel && (
                  <div className="space-y-1.5">
                    <div className="flex gap-1">
                      <input
                        type="text"
                        autoFocus
                        value={newLabel}
                        onChange={(e) => setNewLabel(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addLabel(newLabel);
                          } else if (e.key === "Escape") {
                            setAddingLabel(false);
                          }
                        }}
                        placeholder="New label..."
                        className="h-7 flex-1 min-w-0 rounded border border-[#579DFF] bg-[#22272B] px-2 text-[11px] text-[#DEE4EA] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => addLabel(newLabel)}
                        className="rounded bg-[#579DFF] px-2 text-[11px] font-bold text-[#1D2125]"
                      >
                        Add
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {customLabels
                        .filter((l) => !(task.labels || []).includes(l))
                        .map((l) => (
                          <button
                            key={l}
                            type="button"
                            onClick={() => addLabel(l)}
                            className="rounded bg-[#22272B] px-1.5 py-0.5 text-[10px] text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA]"
                          >
                            +{l}
                          </button>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Start Date */}
            <div className="grid grid-cols-12 items-center gap-2">
              <span className="col-span-4 font-semibold text-[#8C9BAB]">Start date</span>
              <div className="col-span-8">
                {canEdit ? (
                  <input
                    type="date"
                    value={task.startDate || ""}
                    onChange={(e) => onUpdate({ startDate: e.target.value })}
                    className="h-7 w-full rounded border border-transparent bg-transparent px-1 text-[12px] text-[#DEE4EA] tabular-nums hover:border-[#38414A] focus:border-[#579DFF] focus:bg-[#22272B] focus:outline-none"
                  />
                ) : (
                  <span className="text-[12px] text-[#DEE4EA] tabular-nums">
                    {task.startDate || "—"}
                  </span>
                )}
              </div>
            </div>

            {/* Due Date */}
            <div className="grid grid-cols-12 items-center gap-2">
              <span className="col-span-4 font-semibold text-[#8C9BAB]">Due date</span>
              <div className="col-span-8">
                {canEdit ? (
                  <input
                    type="date"
                    value={task.dueDate || ""}
                    onChange={(e) => onUpdate({ dueDate: e.target.value })}
                    className="h-7 w-full rounded border border-transparent bg-transparent px-1 text-[12px] text-[#DEE4EA] tabular-nums hover:border-[#38414A] focus:border-[#579DFF] focus:bg-[#22272B] focus:outline-none"
                  />
                ) : (
                  <span className="text-[12px] text-[#DEE4EA] tabular-nums">
                    {task.dueDate || "—"}
                  </span>
                )}
              </div>
            </div>

            {/* Team */}
            <div className="grid grid-cols-12 items-center gap-2">
              <span className="col-span-4 font-semibold text-[#8C9BAB]">Team</span>
              <div className="col-span-8">
                {canEdit ? (
                  <select
                    value={task.team || ""}
                    onChange={(e) =>
                      onUpdate({ team: e.target.value }, `set team to ${e.target.value}`)
                    }
                    className="h-7 w-full rounded border border-transparent bg-transparent px-1 text-[12px] text-[#DEE4EA] hover:border-[#38414A] focus:border-[#579DFF] focus:bg-[#22272B] focus:outline-none"
                  >
                    <option value="" className="bg-[#22272B] text-[#8C9BAB]">
                      None
                    </option>
                    {TEAMS.map((tm) => (
                      <option key={tm} value={tm} className="bg-[#22272B] text-[#DEE4EA]">
                        {tm}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="text-[12px] text-[#DEE4EA]">{task.team || "None"}</span>
                )}
              </div>
            </div>

            {/* Reporter */}
            <div className="grid grid-cols-12 items-center gap-2">
              <span className="col-span-4 font-semibold text-[#8C9BAB]">Reporter</span>
              <div className="col-span-8 flex items-center gap-2">
                <Avatar user={reporter} size="xs" />
                {canEdit ? (
                  <select
                    value={task.reporterId || ""}
                    onChange={(e) => onUpdate({ reporterId: e.target.value })}
                    aria-label="Reporter"
                    className="h-7 flex-1 min-w-0 rounded border border-transparent bg-transparent px-1 text-[12px] text-[#DEE4EA] hover:border-[#38414A] focus:border-[#579DFF] focus:bg-[#22272B] focus:outline-none"
                  >
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id} className="bg-[#22272B] text-[#DEE4EA]">
                        {emp.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="truncate text-[12px] text-[#DEE4EA]">
                    {reporter?.name || "System"}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Timestamps */}
      <div className="space-y-1 px-1 text-[11px] text-[#8C9BAB]">
        <div>Created {fmtDateTime(task.createdAt)}</div>
        <div>Last Updated {fmtDateTime(task.updatedAt)}</div>
      </div>
    </div>
  );
}

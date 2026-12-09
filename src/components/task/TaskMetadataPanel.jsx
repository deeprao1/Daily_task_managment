import React, { useState } from "react";
import { ChevronDown, ChevronRight, Plus, X } from "lucide-react";
import {
  DEFAULT_LABELS,
  fmtDateTime,
  PRIORITIES,
  TEAMS,
} from "../../services/storageService";
import { Avatar } from "../common/Avatar";
import { PriorityBadge } from "../common/PriorityBadge";
import { getStatusStyle } from "../common/StatusPill";

export function TaskMetadataPanel({
  task,
  space,
  employees,
  currentUser,
  onUpdate,
  onCreateEpic,
}) {
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [newLabel, setNewLabel] = useState("");
  const [addingLabel, setAddingLabel] = useState(false);

  const columns = space?.columns || [];
  const epics = space?.epics || [];
  const assignee = employees.find((e) => e.id === task.assigneeId);
  const reporter = employees.find((e) => e.id === task.reporterId);

  const addLabel = (lbl) => {
    const clean = lbl.trim().toLowerCase();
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

  return (
    <div className="space-y-4">
      {/* Status Selector */}
      <div>
        <select
          value={task.status}
          onChange={(e) =>
            onUpdate(
              { status: e.target.value },
              `changed status from ${task.status} to ${e.target.value}`
            )
          }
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
                  <select
                    value={task.assigneeId || ""}
                    onChange={(e) => {
                      const emp = employees.find((x) => x.id === e.target.value);
                      onUpdate(
                        { assigneeId: e.target.value },
                        `assigned to ${emp ? emp.name : "Unassigned"}`
                      );
                    }}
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
                </div>
                {currentUser && task.assigneeId !== currentUser.id && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdate(
                        { assigneeId: currentUser.id },
                        `assigned to ${currentUser.name}`
                      )
                    }
                    className="text-[11px] font-semibold text-[#579DFF] hover:underline"
                  >
                    Assign to me
                  </button>
                )}
              </div>
            </div>

            {/* Parent / Epic */}
            <div className="grid grid-cols-12 items-center gap-2">
              <span className="col-span-4 font-semibold text-[#8C9BAB]">Parent</span>
              <div className="col-span-8 flex items-center gap-1">
                <select
                  value={task.epicId || ""}
                  onChange={async (e) => {
                    if (e.target.value === "__new__") {
                      const name = window.prompt("New epic name:");
                      if (name && name.trim()) {
                        const created = await onCreateEpic(name.trim());
                        if (created) {
                          onUpdate({ epicId: created.id }, `linked parent epic "${created.name}"`);
                        }
                      }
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
              </div>
            </div>

            {/* Priority */}
            <div className="grid grid-cols-12 items-center gap-2">
              <span className="col-span-4 font-semibold text-[#8C9BAB]">Priority</span>
              <div className="col-span-8 flex items-center gap-1.5">
                <PriorityBadge priority={task.priority} />
                <select
                  value={task.priority}
                  onChange={(e) =>
                    onUpdate({ priority: e.target.value }, `set priority to ${e.target.value}`)
                  }
                  className="h-7 flex-1 rounded border border-transparent bg-transparent px-1 text-[12px] text-[#DEE4EA] hover:border-[#38414A] focus:border-[#579DFF] focus:bg-[#22272B] focus:outline-none"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p} className="bg-[#22272B] text-[#DEE4EA]">
                      {p}
                    </option>
                  ))}
                </select>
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
                      <button
                        type="button"
                        onClick={() => removeLabel(lbl)}
                        className="text-[#8C9BAB] hover:text-[#F87168]"
                        aria-label={`Remove ${lbl}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                  {!addingLabel && (
                    <button
                      type="button"
                      onClick={() => setAddingLabel(true)}
                      className="inline-flex items-center gap-0.5 rounded border border-dashed border-[#38414A] px-1.5 py-0.5 text-[11px] text-[#8C9BAB] hover:border-[#579DFF] hover:text-[#579DFF]"
                    >
                      <Plus className="h-3 w-3" /> Add
                    </button>
                  )}
                </div>

                {addingLabel && (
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
                      {DEFAULT_LABELS.filter((l) => !(task.labels || []).includes(l)).map((l) => (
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

            {/* Due Date */}
            <div className="grid grid-cols-12 items-center gap-2">
              <span className="col-span-4 font-semibold text-[#8C9BAB]">Due date</span>
              <div className="col-span-8">
                <input
                  type="date"
                  value={task.dueDate || ""}
                  onChange={(e) =>
                    onUpdate(
                      { dueDate: e.target.value },
                      e.target.value ? `set due date to ${e.target.value}` : "cleared due date"
                    )
                  }
                  className="h-7 w-full rounded border border-transparent bg-transparent px-1 text-[12px] text-[#DEE4EA] tabular-nums hover:border-[#38414A] focus:border-[#579DFF] focus:bg-[#22272B] focus:outline-none"
                />
              </div>
            </div>

            {/* Team */}
            <div className="grid grid-cols-12 items-center gap-2">
              <span className="col-span-4 font-semibold text-[#8C9BAB]">Team</span>
              <div className="col-span-8">
                <select
                  value={task.team || ""}
                  onChange={(e) => onUpdate({ team: e.target.value }, `set team to ${e.target.value}`)}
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
              </div>
            </div>

            {/* Start Date */}
            <div className="grid grid-cols-12 items-center gap-2">
              <span className="col-span-4 font-semibold text-[#8C9BAB]">Start date</span>
              <div className="col-span-8">
                <input
                  type="date"
                  value={task.startDate || ""}
                  onChange={(e) =>
                    onUpdate({ startDate: e.target.value }, `set start date to ${e.target.value}`)
                  }
                  className="h-7 w-full rounded border border-transparent bg-transparent px-1 text-[12px] text-[#DEE4EA] tabular-nums hover:border-[#38414A] focus:border-[#579DFF] focus:bg-[#22272B] focus:outline-none"
                />
              </div>
            </div>

            {/* Reporter */}
            <div className="grid grid-cols-12 items-center gap-2">
              <span className="col-span-4 font-semibold text-[#8C9BAB]">Reporter</span>
              <div className="col-span-8 flex items-center gap-2">
                <Avatar user={reporter} size="xs" />
                <span className="truncate text-[12px] text-[#DEE4EA]">
                  {reporter?.name || "System"}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Timestamps */}
      <div className="space-y-1 px-1 text-[11px] text-[#8C9BAB]">
        <div>Created {fmtDateTime(task.createdAt)}</div>
        <div>Updated {fmtDateTime(task.updatedAt)}</div>
      </div>
    </div>
  );
}

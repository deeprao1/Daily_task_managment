import React, { useMemo, useState } from "react";
import { Lock, Plus, Search, Tag, Trash2, X } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { PRIORITIES, todayISO } from "../../services/storageService";
import { can } from "../../utils/permissions";
import { Avatar } from "../common/Avatar";
import { PriorityBadge } from "../common/PriorityBadge";
import { getStatusStyle, StatusPill } from "../common/StatusPill";

export function ListView() {
  const {
    activeSpace,
    activeSpaceTasks,
    employees,
    effectiveUser,
    customLabels,
    updateTask,
    createTask,
    bulkDeleteTasks,
    bulkUpdateTasks,
    requestConfirm,
    setSelectedTaskId,
  } = useWorkspace();

  const [query, setQuery] = useState("");
  const [quickTitle, setQuickTitle] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [labelMenuTaskId, setLabelMenuTaskId] = useState(null);

  const canCreate = can(effectiveUser, "task:create", activeSpace);
  const canBulkDelete = can(effectiveUser, "task:delete");

  const columns = activeSpace?.columns || [];
  const employeesMap = useMemo(() => new Map(employees.map((e) => [e.id, e])), [employees]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return activeSpaceTasks;
    return activeSpaceTasks.filter(
      (t) =>
        t.title?.toLowerCase().includes(q) ||
        t.key?.toLowerCase().includes(q) ||
        t.status?.toLowerCase().includes(q) ||
        (t.labels || []).some((l) => l.toLowerCase().includes(q))
    );
  }, [activeSpaceTasks, query]);

  const editableRows = useMemo(
    () => rows.filter((r) => can(effectiveUser, "task:edit", r)),
    [effectiveUser, rows]
  );

  const today = todayISO();
  const allVisibleSelected =
    editableRows.length > 0 && editableRows.every((r) => selectedIds.includes(r.id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) setSelectedIds([]);
    else setSelectedIds(editableRows.map((r) => r.id));
  };

  const toggleRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleQuickCreate = async (e) => {
    e.preventDefault();
    if (!quickTitle.trim() || !canCreate) return;
    await createTask({
      spaceId: activeSpace?.id,
      title: quickTitle.trim(),
      status: "To Do",
    });
    setQuickTitle("");
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-3">
      {/* Toolbar & Bulk Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-64">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8C9BAB]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter list..."
              className="h-8 w-full rounded border border-[#38414A] bg-[#22272B] pl-8 pr-3 text-[13px] text-[#DEE4EA] placeholder:text-[#8C9BAB] focus:border-[#579DFF] focus:outline-none"
            />
          </div>

          {selectedIds.length > 0 && (
            <div className="flex items-center gap-2 rounded border border-[#579DFF]/40 bg-[#1C2B41] px-2.5 py-1 text-[12px]">
              <span className="font-bold text-[#579DFF] tabular-nums">
                {selectedIds.length} selected
              </span>
              <select
                defaultValue=""
                onChange={async (e) => {
                  if (!e.target.value) return;
                  await bulkUpdateTasks(selectedIds, { status: e.target.value });
                  setSelectedIds([]);
                  e.target.value = "";
                }}
                aria-label="Bulk status change"
                className="h-6 rounded border border-[#38414A] bg-[#22272B] px-1.5 text-[11px] font-semibold text-[#DEE4EA]"
              >
                <option value="" disabled>
                  Move to status...
                </option>
                {columns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
              {canBulkDelete && (
                <button
                  type="button"
                  onClick={() =>
                    requestConfirm({
                      title: `Delete ${selectedIds.length} selected task(s)?`,
                      message: "This permanently removes the selected tasks from this Space.",
                      confirmLabel: "Delete Selected",
                      onConfirm: async () => {
                        await bulkDeleteTasks(selectedIds);
                        setSelectedIds([]);
                      },
                    })
                  }
                  className="inline-flex items-center gap-1 rounded bg-[#42221F] px-2 py-0.5 text-[11px] font-bold text-[#F87168] hover:bg-[#5E2D29]"
                >
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="text-[#8C9BAB] hover:text-[#DEE4EA]"
                aria-label="Clear selection"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        <span className="text-[12px] text-[#8C9BAB] tabular-nums">
          {rows.length} work item{rows.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Spreadsheet Table */}
      <div className="overflow-x-auto rounded-lg border border-[#2C333A] bg-[#161A1D]">
        <table className="w-full min-w-[1040px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-[#2C333A] bg-[#1D2125] text-[11px] font-bold uppercase tracking-wider text-[#8C9BAB]">
              <th className="px-3 py-2.5 w-9">
                {editableRows.length > 0 && (
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={toggleSelectAll}
                    aria-label="Select all editable rows"
                    className="accent-[#579DFF]"
                  />
                )}
              </th>
              <th className="px-3 py-2.5 w-24">Key</th>
              <th className="px-3 py-2.5">Summary</th>
              <th className="px-3 py-2.5 w-36">Status</th>
              <th className="px-3 py-2.5 w-44">Assignee</th>
              <th className="px-3 py-2.5 w-32">Priority</th>
              <th className="px-3 py-2.5 w-44">Labels</th>
              <th className="px-3 py-2.5 w-36">Start Date</th>
              <th className="px-3 py-2.5 w-36">Due Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2C333A] bg-[#22272B]">
            {rows.map((task) => {
              const assignee = employeesMap.get(task.assigneeId);
              const overdue = task.dueDate && task.dueDate < today && task.status !== "Done";
              const isEditingTitle = editingId === task.id;
              const isSelected = selectedIds.includes(task.id);
              const canEdit = can(effectiveUser, "task:edit", task);

              return (
                <tr
                  key={task.id}
                  className={`transition-colors ${
                    isSelected ? "bg-[#1C2B41]/40" : "hover:bg-[#282E33]"
                  }`}
                >
                  <td className="px-3 py-2">
                    {canEdit ? (
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleRow(task.id)}
                        aria-label={`Select ${task.key}`}
                        className="accent-[#579DFF]"
                      />
                    ) : (
                      <span title="View-only access" className="text-[#8C9BAB]/60">
                        <Lock className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </td>

                  <td className="px-3 py-2">
                    <button
                      type="button"
                      onClick={() => setSelectedTaskId(task.id)}
                      className="font-mono text-[12px] font-semibold text-[#579DFF] hover:underline tabular-nums"
                    >
                      {task.key}
                    </button>
                  </td>

                  <td className="px-3 py-2">
                    {isEditingTitle && canEdit ? (
                      <input
                        type="text"
                        autoFocus
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        onBlur={() => {
                          if (editingTitle.trim() && editingTitle.trim() !== task.title) {
                            updateTask(task.id, { title: editingTitle.trim() }, "updated summary");
                          }
                          setEditingId(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") e.currentTarget.blur();
                          if (e.key === "Escape") setEditingId(null);
                        }}
                        className="h-7 w-full rounded border border-[#579DFF] bg-[#1D2125] px-2 text-[13px] text-[#DEE4EA] focus:outline-none"
                      />
                    ) : (
                      <div className="flex items-center justify-between gap-2 group">
                        <button
                          type="button"
                          onClick={() => setSelectedTaskId(task.id)}
                          className="text-left font-medium text-[#DEE4EA] hover:text-[#579DFF] truncate"
                        >
                          {task.title}
                        </button>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(task.id);
                              setEditingTitle(task.title);
                            }}
                            className="opacity-0 group-hover:opacity-100 rounded px-1.5 py-0.5 text-[10px] font-semibold text-[#8C9BAB] hover:bg-[#1D2125] hover:text-[#DEE4EA]"
                          >
                            Edit
                          </button>
                        )}
                      </div>
                    )}
                  </td>

                  <td className="px-3 py-2">
                    {canEdit ? (
                      <select
                        value={task.status}
                        onChange={(e) => updateTask(task.id, { status: e.target.value })}
                        aria-label={`Status for ${task.key}`}
                        className={`h-7 w-full rounded border px-2 text-[11px] font-bold uppercase tracking-wide focus:border-[#579DFF] focus:outline-none ${getStatusStyle(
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
                      <StatusPill status={task.status} />
                    )}
                  </td>

                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Avatar user={assignee} size="xs" />
                      {canEdit ? (
                        <select
                          value={task.assigneeId || ""}
                          onChange={(e) => updateTask(task.id, { assigneeId: e.target.value })}
                          aria-label={`Assignee for ${task.key}`}
                          className="h-7 flex-1 min-w-0 rounded border border-transparent bg-transparent px-1 text-[12px] text-[#B6C2CF] hover:border-[#38414A] focus:border-[#579DFF] focus:bg-[#1D2125] focus:outline-none"
                        >
                          <option value="" className="bg-[#22272B] text-[#8C9BAB]">
                            Unassigned
                          </option>
                          {employees.map((emp) => (
                            <option
                              key={emp.id}
                              value={emp.id}
                              className="bg-[#22272B] text-[#DEE4EA]"
                            >
                              {emp.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="truncate text-[12px] text-[#B6C2CF]">
                          {assignee?.name || "Unassigned"}
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-3 py-2">
                    <div className="flex items-center gap-1.5">
                      <PriorityBadge priority={task.priority} />
                      {canEdit ? (
                        <select
                          value={task.priority}
                          onChange={(e) => updateTask(task.id, { priority: e.target.value })}
                          aria-label={`Priority for ${task.key}`}
                          className="h-7 flex-1 rounded border border-transparent bg-transparent px-1 text-[12px] text-[#B6C2CF] hover:border-[#38414A] focus:border-[#579DFF] focus:bg-[#1D2125] focus:outline-none"
                        >
                          {PRIORITIES.map((p) => (
                            <option key={p} value={p} className="bg-[#22272B] text-[#DEE4EA]">
                              {p}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-[12px] text-[#B6C2CF]">{task.priority}</span>
                      )}
                    </div>
                  </td>

                  <td className="px-3 py-2 relative">
                    {canEdit ? (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setLabelMenuTaskId(labelMenuTaskId === task.id ? null : task.id)
                          }
                          className="flex flex-wrap items-center gap-1 min-h-[26px] w-full rounded px-1 py-0.5 text-left hover:bg-[#1D2125]"
                        >
                          {(task.labels || []).length === 0 ? (
                            <span className="inline-flex items-center gap-1 text-[11px] text-[#8C9BAB]/70">
                              <Tag className="h-3 w-3" /> Add label
                            </span>
                          ) : (
                            task.labels.map((lbl) => (
                              <span
                                key={lbl}
                                className="rounded bg-[#1D2125] border border-[#38414A] px-1.5 py-0.5 text-[10px] font-semibold text-[#B6C2CF]"
                              >
                                {lbl}
                              </span>
                            ))
                          )}
                        </button>

                        {labelMenuTaskId === task.id && (
                          <div className="absolute left-3 top-9 z-30 w-48 rounded-lg border border-[#38414A] bg-[#22272B] p-2 shadow-jira-modal space-y-1">
                            <div className="flex items-center justify-between text-[10px] font-bold uppercase text-[#8C9BAB] px-1">
                              <span>Toggle Labels</span>
                              <button
                                type="button"
                                onClick={() => setLabelMenuTaskId(null)}
                                className="hover:text-[#DEE4EA]"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                            <div className="flex flex-wrap gap-1 pt-1">
                              {customLabels.map((lbl) => {
                                const has = (task.labels || []).includes(lbl);
                                return (
                                  <button
                                    key={lbl}
                                    type="button"
                                    onClick={() => {
                                      const next = has
                                        ? (task.labels || []).filter((x) => x !== lbl)
                                        : [...(task.labels || []), lbl];
                                      updateTask(task.id, { labels: next });
                                    }}
                                    className={`rounded border px-1.5 py-0.5 text-[11px] font-semibold ${
                                      has
                                        ? "border-[#579DFF] bg-[#1C2B41] text-[#579DFF]"
                                        : "border-[#38414A] bg-[#1D2125] text-[#8C9BAB] hover:text-[#DEE4EA]"
                                    }`}
                                  >
                                    {lbl}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {(task.labels || []).map((lbl) => (
                          <span
                            key={lbl}
                            className="rounded bg-[#1D2125] border border-[#38414A] px-1.5 py-0.5 text-[10px] font-semibold text-[#B6C2CF]"
                          >
                            {lbl}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>

                  <td className="px-3 py-2">
                    {canEdit ? (
                      <input
                        type="date"
                        value={task.startDate || ""}
                        onChange={(e) => updateTask(task.id, { startDate: e.target.value })}
                        aria-label={`Start date for ${task.key}`}
                        className="h-7 w-full rounded border border-transparent bg-transparent px-1.5 text-[12px] text-[#B6C2CF] tabular-nums hover:border-[#38414A] focus:border-[#579DFF] focus:bg-[#1D2125] focus:outline-none"
                      />
                    ) : (
                      <span className="text-[12px] text-[#8C9BAB] tabular-nums">
                        {task.startDate || "—"}
                      </span>
                    )}
                  </td>

                  <td className="px-3 py-2">
                    {canEdit ? (
                      <input
                        type="date"
                        value={task.dueDate || ""}
                        onChange={(e) => updateTask(task.id, { dueDate: e.target.value })}
                        aria-label={`Due date for ${task.key}`}
                        className={`h-7 w-full rounded border border-transparent bg-transparent px-1.5 text-[12px] tabular-nums hover:border-[#38414A] focus:border-[#579DFF] focus:bg-[#1D2125] focus:outline-none ${
                          overdue ? "text-[#F87168] font-semibold" : "text-[#B6C2CF]"
                        }`}
                      />
                    ) : (
                      <span
                        className={`text-[12px] tabular-nums ${
                          overdue ? "text-[#F87168] font-semibold" : "text-[#8C9BAB]"
                        }`}
                      >
                        {task.dueDate || "—"}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}

            {/* Inline Quick Create Row */}
            {canCreate && (
              <tr className="bg-[#1D2125]">
                <td colSpan={9} className="px-3 py-2">
                  <form onSubmit={handleQuickCreate} className="flex items-center gap-2">
                    <Plus className="h-4 w-4 text-[#8C9BAB] shrink-0" />
                    <input
                      type="text"
                      value={quickTitle}
                      onChange={(e) => setQuickTitle(e.target.value)}
                      placeholder="What needs to be done? (Press Enter to add to To Do)"
                      className="h-7 flex-1 bg-transparent text-[13px] text-[#DEE4EA] placeholder:text-[#8C9BAB] focus:outline-none"
                    />
                    {quickTitle.trim() && (
                      <button
                        type="submit"
                        className="rounded bg-[#579DFF] px-2.5 py-1 text-[11px] font-bold text-[#1D2125] hover:bg-[#85B8FF]"
                      >
                        Create
                      </button>
                    )}
                  </form>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

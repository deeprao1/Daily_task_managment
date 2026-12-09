import React, { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { PRIORITIES, todayISO } from "../../services/storageService";
import { Avatar } from "../common/Avatar";
import { PriorityBadge } from "../common/PriorityBadge";
import { getStatusStyle } from "../common/StatusPill";

export function ListView() {
  const {
    activeSpace,
    activeSpaceTasks,
    employees,
    updateTask,
    createTask,
    setSelectedTaskId,
  } = useWorkspace();

  const [query, setQuery] = useState("");
  const [quickTitle, setQuickTitle] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");

  const columns = activeSpace?.columns || [];
  const employeesMap = useMemo(() => new Map(employees.map((e) => [e.id, e])), [employees]);
  const epicsMap = useMemo(
    () => new Map((activeSpace?.epics || []).map((ep) => [ep.id, ep])),
    [activeSpace]
  );

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return activeSpaceTasks;
    return activeSpaceTasks.filter(
      (t) =>
        t.title?.toLowerCase().includes(q) ||
        t.key?.toLowerCase().includes(q) ||
        t.status?.toLowerCase().includes(q)
    );
  }, [activeSpaceTasks, query]);

  const today = todayISO();

  const handleQuickCreate = async (e) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    await createTask({
      spaceId: activeSpace?.id,
      title: quickTitle.trim(),
      status: "To Do",
    });
    setQuickTitle("");
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-3">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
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
        <span className="text-[12px] text-[#8C9BAB] tabular-nums">
          {rows.length} work item{rows.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Spreadsheet Table */}
      <div className="overflow-x-auto rounded-lg border border-[#2C333A] bg-[#161A1D]">
        <table className="w-full min-w-[820px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-[#2C333A] bg-[#1D2125] text-[11px] font-bold uppercase tracking-wider text-[#8C9BAB]">
              <th className="px-3 py-2.5 w-24">Key</th>
              <th className="px-3 py-2.5">Summary</th>
              <th className="px-3 py-2.5 w-36">Status</th>
              <th className="px-3 py-2.5 w-44">Assignee</th>
              <th className="px-3 py-2.5 w-32">Priority</th>
              <th className="px-3 py-2.5 w-36">Epic</th>
              <th className="px-3 py-2.5 w-36">Due Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2C333A] bg-[#22272B]">
            {rows.map((task) => {
              const assignee = employeesMap.get(task.assigneeId);
              const epic = epicsMap.get(task.epicId);
              const overdue = task.dueDate && task.dueDate < today && task.status !== "Done";
              const isEditingTitle = editingId === task.id;

              return (
                <tr key={task.id} className="hover:bg-[#282E33] transition-colors">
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
                    {isEditingTitle ? (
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
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-2">
                    <select
                      value={task.status}
                      onChange={(e) =>
                        updateTask(
                          task.id,
                          { status: e.target.value },
                          `changed status from ${task.status} to ${e.target.value}`
                        )
                      }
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
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Avatar user={assignee} size="xs" />
                      <select
                        value={task.assigneeId || ""}
                        onChange={(e) => {
                          const emp = employeesMap.get(e.target.value);
                          updateTask(
                            task.id,
                            { assigneeId: e.target.value },
                            `assigned to ${emp ? emp.name : "Unassigned"}`
                          );
                        }}
                        aria-label={`Assignee for ${task.key}`}
                        className="h-7 flex-1 min-w-0 rounded border border-transparent bg-transparent px-1 text-[12px] text-[#B6C2CF] hover:border-[#38414A] focus:border-[#579DFF] focus:bg-[#1D2125] focus:outline-none"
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
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-1.5">
                      <PriorityBadge priority={task.priority} />
                      <select
                        value={task.priority}
                        onChange={(e) =>
                          updateTask(
                            task.id,
                            { priority: e.target.value },
                            `set priority to ${e.target.value}`
                          )
                        }
                        aria-label={`Priority for ${task.key}`}
                        className="h-7 flex-1 rounded border border-transparent bg-transparent px-1 text-[12px] text-[#B6C2CF] hover:border-[#38414A] focus:border-[#579DFF] focus:bg-[#1D2125] focus:outline-none"
                      >
                        {PRIORITIES.map((p) => (
                          <option key={p} value={p} className="bg-[#22272B] text-[#DEE4EA]">
                            {p}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    {epic ? (
                      <span
                        className="inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-semibold"
                        style={{
                          backgroundColor: `${epic.color || "#579DFF"}22`,
                          color: epic.color || "#579DFF",
                        }}
                      >
                        {epic.name}
                      </span>
                    ) : (
                      <span className="text-[11px] text-[#8C9BAB]">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="date"
                      value={task.dueDate || ""}
                      onChange={(e) =>
                        updateTask(
                          task.id,
                          { dueDate: e.target.value },
                          e.target.value ? `set due date to ${e.target.value}` : "cleared due date"
                        )
                      }
                      aria-label={`Due date for ${task.key}`}
                      className={`h-7 w-full rounded border border-transparent bg-transparent px-1.5 text-[12px] tabular-nums hover:border-[#38414A] focus:border-[#579DFF] focus:bg-[#1D2125] focus:outline-none ${
                        overdue ? "text-[#F87168] font-semibold" : "text-[#B6C2CF]"
                      }`}
                    />
                  </td>
                </tr>
              );
            })}

            {/* Inline Quick Create Row */}
            <tr className="bg-[#1D2125]">
              <td colSpan={7} className="px-3 py-2">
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
          </tbody>
        </table>
      </div>
    </div>
  );
}

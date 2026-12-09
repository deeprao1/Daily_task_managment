import React, { useState } from "react";
import { ArrowUpRight, CheckSquare, Pencil, Plus, Square, Trash2 } from "lucide-react";
import { uid } from "../../services/storageService";

export function SubtasksSection({
  subtasks = [],
  canEdit = true,
  onChange,
  onPromoteSubtask,
  showAddInput,
  setShowAddInput,
}) {
  const [title, setTitle] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState("");

  const doneCount = subtasks.filter((s) => s.done).length;
  const pct = subtasks.length ? Math.round((doneCount / subtasks.length) * 100) : 0;

  const handleAdd = (e) => {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) return;
    onChange([...subtasks, { id: uid("sub"), title: clean, done: false }]);
    setTitle("");
  };

  const toggle = (id) => {
    onChange(subtasks.map((s) => (s.id === id ? { ...s, done: !s.done } : s)));
  };

  const startEdit = (sub) => {
    setEditingId(sub.id);
    setEditDraft(sub.title);
  };

  const commitEdit = (id) => {
    const clean = editDraft.trim();
    if (clean) {
      onChange(subtasks.map((s) => (s.id === id ? { ...s, title: clean } : s)));
    }
    setEditingId(null);
  };

  const remove = (id) => {
    onChange(subtasks.filter((s) => s.id !== id));
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-[13px] font-bold text-[#DEE4EA]">Subtasks</h3>
          {subtasks.length > 0 && (
            <span className="text-[11px] font-semibold text-[#8C9BAB] tabular-nums">
              {doneCount}/{subtasks.length} Done
            </span>
          )}
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={() => setShowAddInput(true)}
            className="inline-flex items-center gap-1 rounded px-2 py-1 text-[12px] font-semibold text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA]"
          >
            <Plus className="h-3.5 w-3.5" /> Add subtask
          </button>
        )}
      </div>

      {subtasks.length > 0 && (
        <div className="flex items-center gap-2.5">
          <div className="h-1.5 flex-1 rounded-full bg-[#161A1D] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#4BCE97] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-[11px] font-bold text-[#8C9BAB] tabular-nums">{pct}%</span>
        </div>
      )}

      {subtasks.length > 0 && (
        <div className="divide-y divide-[#2C333A] rounded border border-[#38414A] bg-[#1D2125]">
          {subtasks.map((sub) => (
            <div
              key={sub.id}
              className="group flex items-center justify-between gap-2 px-3 py-2 hover:bg-[#282E33]/60"
            >
              <div className="flex flex-1 items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => canEdit && toggle(sub.id)}
                  className="shrink-0 disabled:cursor-default"
                  aria-label={`Toggle subtask ${sub.title}`}
                >
                  {sub.done ? (
                    <CheckSquare className="h-4 w-4 text-[#4BCE97]" />
                  ) : (
                    <Square className="h-4 w-4 text-[#8C9BAB]" />
                  )}
                </button>

                {editingId === sub.id && canEdit ? (
                  <input
                    type="text"
                    autoFocus
                    value={editDraft}
                    onChange={(e) => setEditDraft(e.target.value)}
                    onBlur={() => commitEdit(sub.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") commitEdit(sub.id);
                      if (e.key === "Escape") setEditingId(null);
                    }}
                    className="h-7 flex-1 rounded border border-[#579DFF] bg-[#22272B] px-2 text-[13px] text-[#DEE4EA] focus:outline-none"
                  />
                ) : (
                  <span
                    onClick={() => canEdit && startEdit(sub)}
                    title={canEdit ? "Click to edit subtask" : undefined}
                    className={`flex-1 truncate text-[13px] ${
                      canEdit ? "cursor-text" : ""
                    } ${sub.done ? "line-through text-[#8C9BAB]" : "text-[#DEE4EA]"}`}
                  >
                    {sub.title}
                  </span>
                )}
              </div>

              {canEdit && (
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  <button
                    type="button"
                    onClick={() => startEdit(sub)}
                    className="rounded p-1 text-[#8C9BAB] hover:bg-[#22272B] hover:text-[#DEE4EA]"
                    title="Rename subtask"
                    aria-label="Rename subtask"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  {onPromoteSubtask && (
                    <button
                      type="button"
                      onClick={() => onPromoteSubtask(sub)}
                      className="rounded p-1 text-[#8C9BAB] hover:bg-[#22272B] hover:text-[#579DFF]"
                      title="Open as full task"
                      aria-label="Open subtask as task"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => remove(sub.id)}
                    className="rounded p-1 text-[#8C9BAB] hover:bg-[#22272B] hover:text-[#F87168]"
                    title="Remove subtask"
                    aria-label="Remove subtask"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showAddInput && (
        <form onSubmit={handleAdd} className="flex items-center gap-2">
          <input
            type="text"
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setShowAddInput(false);
                setTitle("");
              }
            }}
            placeholder="Add a subtask..."
            className="h-8 flex-1 rounded border border-[#579DFF] bg-[#1D2125] px-2.5 text-[13px] text-[#DEE4EA] placeholder:text-[#8C9BAB] focus:outline-none"
          />
          <button
            type="submit"
            className="h-8 rounded bg-[#579DFF] px-3 text-[12px] font-bold text-[#1D2125] hover:bg-[#85B8FF]"
          >
            Add
          </button>
          <button
            type="button"
            onClick={() => {
              setShowAddInput(false);
              setTitle("");
            }}
            className="h-8 rounded border border-[#38414A] px-2.5 text-[12px] text-[#B6C2CF] hover:bg-[#282E33]"
          >
            Cancel
          </button>
        </form>
      )}
    </div>
  );
}

import React, { useEffect, useRef, useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { MoreHorizontal, Pencil, Plus, Trash2, X } from "lucide-react";
import { TaskCard } from "./TaskCard";

export function KanbanColumn({
  column,
  droppableId,
  tasks,
  employeesMap,
  epicsMap,
  compact = false,
  canCreateTask = true,
  canManageColumns = false,
  canDelete = true,
  canDragTask = () => true,
  onOpenTask,
  onInlineCreate,
  onRenameColumn,
  onDeleteColumn,
  extraDefaults = {},
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: droppableId,
    data: { type: "column", columnId: column.id, extraDefaults },
  });

  const [creating, setCreating] = useState(false);
  const [draftTitle, setDraftTitle] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [colTitleDraft, setColTitleDraft] = useState(column.title);

  const inputRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (creating) inputRef.current?.focus();
  }, [creating]);

  useEffect(() => {
    setColTitleDraft(column.title);
  }, [column.title]);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [menuOpen]);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    const clean = draftTitle.trim();
    if (!clean) {
      setCreating(false);
      return;
    }
    setDraftTitle("");
    setCreating(false);
    await onInlineCreate({
      title: clean,
      status: column.id,
      ...extraDefaults,
    });
  };

  const handleCommitRename = () => {
    setRenaming(false);
    const clean = colTitleDraft.trim();
    if (clean && clean !== column.title) {
      onRenameColumn?.(column.id, clean);
    } else {
      setColTitleDraft(column.title);
    }
  };

  const toneDot =
    column.id === "Done"
      ? "bg-[#4BCE97]"
      : column.id === "In Progress"
      ? "bg-[#579DFF]"
      : column.id === "In Review"
      ? "bg-[#F5CD47]"
      : "bg-[#8C9BAB]";

  return (
    <div
      className={`flex w-[280px] shrink-0 flex-col rounded-lg bg-[#161A1D] border transition-colors ${
        isOver ? "border-[#579DFF]/70 bg-[#182028]" : "border-[#2C333A]"
      }`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between px-3 py-2.5 gap-2">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span className={`h-2 w-2 rounded-full shrink-0 ${toneDot}`} />
          {renaming && canManageColumns ? (
            <input
              type="text"
              autoFocus
              value={colTitleDraft}
              onChange={(e) => setColTitleDraft(e.target.value)}
              onBlur={handleCommitRename}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCommitRename();
                if (e.key === "Escape") {
                  setColTitleDraft(column.title);
                  setRenaming(false);
                }
              }}
              className="h-6 flex-1 min-w-0 rounded border border-[#579DFF] bg-[#22272B] px-1.5 text-[12px] font-bold text-[#DEE4EA] focus:outline-none"
            />
          ) : (
            <h3
              onDoubleClick={() => canManageColumns && setRenaming(true)}
              title={canManageColumns ? "Double-click to rename column" : column.title}
              className={`truncate text-[12px] font-bold uppercase tracking-wider text-[#B6C2CF] ${
                canManageColumns ? "cursor-text" : ""
              }`}
            >
              {column.title}
            </h3>
          )}
          <span className="rounded-full bg-[#22272B] border border-[#38414A] px-2 py-0.2 text-[11px] font-bold text-[#8C9BAB] tabular-nums shrink-0">
            {tasks.length}
          </span>
        </div>

        <div ref={menuRef} className="relative flex items-center gap-0.5 shrink-0">
          {canCreateTask && (
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="flex h-6 w-6 items-center justify-center rounded text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA] transition-colors"
              title={`Create in ${column.title}`}
              aria-label={`Create task in ${column.title}`}
            >
              <Plus className="h-4 w-4" />
            </button>
          )}

          {canManageColumns && (
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="flex h-6 w-6 items-center justify-center rounded text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA] transition-colors"
              title="Column options"
              aria-label={`Column options for ${column.title}`}
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
          )}

          {menuOpen && canManageColumns && (
            <div className="absolute right-0 top-7 z-40 w-40 rounded-lg border border-[#38414A] bg-[#22272B] p-1 shadow-jira-modal">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setRenaming(true);
                }}
                className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left text-[12px] text-[#DEE4EA] hover:bg-[#282E33]"
              >
                <Pencil className="h-3.5 w-3.5" /> Rename
              </button>
              {canDelete && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDeleteColumn?.(column, tasks.length);
                  }}
                  className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left text-[12px] text-[#F87168] hover:bg-[#42221F]/70"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete Column
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Cards Container */}
      <div
        ref={setNodeRef}
        className="flex-1 space-y-2 overflow-y-auto px-2 pb-2 min-h-[84px] max-h-[calc(100vh-290px)]"
      >
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              assignee={employeesMap.get(task.assigneeId)}
              epic={epicsMap.get(task.epicId)}
              compact={compact}
              canDrag={canDragTask(task)}
              onOpen={onOpenTask}
            />
          ))}
        </SortableContext>

        {tasks.length === 0 && !creating && (
          <div className="flex h-16 items-center justify-center rounded border border-dashed border-[#2C333A] text-[11px] text-[#8C9BAB]/70">
            No tasks
          </div>
        )}

        {creating && canCreateTask && (
          <form
            onSubmit={handleSubmit}
            className="rounded-md border border-[#579DFF] bg-[#22272B] p-2.5 space-y-2 shadow-jira-card"
          >
            <textarea
              ref={inputRef}
              rows={2}
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                } else if (e.key === "Escape") {
                  setCreating(false);
                  setDraftTitle("");
                }
              }}
              placeholder="What needs to be done?"
              className="w-full resize-none bg-transparent text-[13px] text-[#DEE4EA] placeholder:text-[#8C9BAB] focus:outline-none"
            />
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#8C9BAB]">Press Enter to save</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setCreating(false);
                    setDraftTitle("");
                  }}
                  className="rounded p-1 text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA]"
                  aria-label="Cancel inline create"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
                <button
                  type="submit"
                  className="rounded bg-[#579DFF] px-2.5 py-1 text-[11px] font-bold text-[#1D2125] hover:bg-[#85B8FF]"
                >
                  Create
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      {!creating && canCreateTask && (
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="mx-2 mb-2 flex items-center gap-1.5 rounded px-2 py-1.5 text-[12px] font-semibold text-[#8C9BAB] hover:bg-[#22272B] hover:text-[#DEE4EA] transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Create</span>
        </button>
      )}
    </div>
  );
}

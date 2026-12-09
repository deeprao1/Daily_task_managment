import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Calendar, CheckSquare, MessageSquare, Paperclip } from "lucide-react";
import { fmtShortDate, todayISO } from "../../services/storageService";
import { Avatar } from "../common/Avatar";
import { PriorityBadge } from "../common/PriorityBadge";

export function TaskCard({ task, assignee, epic, onOpen, isDraggingOverlay = false }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: { type: "task", task },
    disabled: isDraggingOverlay,
  });

  const style = isDraggingOverlay
    ? undefined
    : {
        transform: CSS.Transform.toString(transform),
        transition,
      };

  const subtasksTotal = task.subtasks?.length || 0;
  const subtasksDone = (task.subtasks || []).filter((s) => s.done).length;
  const isOverdue = task.dueDate && task.dueDate < todayISO() && task.status !== "Done";

  return (
    <div
      ref={isDraggingOverlay ? undefined : setNodeRef}
      style={style}
      {...(isDraggingOverlay ? {} : attributes)}
      {...(isDraggingOverlay ? {} : listeners)}
      onClick={() => onOpen?.(task.id)}
      className={`group rounded-md border border-[#38414A] bg-[#22272B] p-3 text-left shadow-jira-card transition-all cursor-grab active:cursor-grabbing select-none ${
        isDragging
          ? "opacity-35 ring-1 ring-[#579DFF]"
          : isDraggingOverlay
          ? "shadow-jira-modal ring-2 ring-[#579DFF] rotate-[1.5deg] bg-[#282E33]"
          : "hover:bg-[#282E33] hover:border-[#4C5763]"
      }`}
    >
      {/* Epic / Labels */}
      {(epic || (task.labels && task.labels.length > 0)) && (
        <div className="mb-1.5 flex flex-wrap items-center gap-1">
          {epic && (
            <span
              className="inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
              style={{
                backgroundColor: `${epic.color || "#579DFF"}22`,
                color: epic.color || "#579DFF",
              }}
            >
              {epic.name}
            </span>
          )}
          {(task.labels || []).slice(0, 2).map((lbl) => (
            <span
              key={lbl}
              className="inline-flex items-center rounded bg-[#2C333A] px-1.5 py-0.5 text-[10px] font-semibold text-[#B6C2CF]"
            >
              {lbl}
            </span>
          ))}
        </div>
      )}

      {/* Title */}
      <div className="text-[13px] font-medium leading-snug text-[#DEE4EA] group-hover:text-white line-clamp-2">
        {task.title}
      </div>

      {/* Metadata footer */}
      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <PriorityBadge priority={task.priority} />
          <span className="font-mono text-[11px] font-semibold text-[#8C9BAB] tabular-nums">
            {task.key}
          </span>

          {subtasksTotal > 0 && (
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-medium tabular-nums ${
                subtasksDone === subtasksTotal ? "text-[#4BCE97]" : "text-[#8C9BAB]"
              }`}
              title={`${subtasksDone} of ${subtasksTotal} subtasks done`}
            >
              <CheckSquare className="h-3.5 w-3.5" />
              {subtasksDone}/{subtasksTotal}
            </span>
          )}

          {task.dueDate && (
            <span
              className={`inline-flex items-center gap-1 rounded px-1 py-0.5 text-[10px] font-semibold tabular-nums ${
                isOverdue
                  ? "bg-[#42221F] text-[#F87168]"
                  : "bg-[#1D2125] text-[#8C9BAB]"
              }`}
              title={`Due ${task.dueDate}`}
            >
              <Calendar className="h-3 w-3" />
              {fmtShortDate(task.dueDate)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {(task.attachments?.length || 0) > 0 && (
            <span className="inline-flex items-center gap-0.5 text-[11px] text-[#8C9BAB] tabular-nums">
              <Paperclip className="h-3 w-3" />
              {task.attachments.length}
            </span>
          )}
          {(task.comments?.length || 0) > 0 && (
            <span className="inline-flex items-center gap-0.5 text-[11px] text-[#8C9BAB] tabular-nums">
              <MessageSquare className="h-3 w-3" />
              {task.comments.length}
            </span>
          )}
          <Avatar user={assignee} size="xs" />
        </div>
      </div>
    </div>
  );
}

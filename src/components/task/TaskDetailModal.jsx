import React, { useEffect, useMemo, useState } from "react";
import {
  CheckSquare,
  Copy,
  Eye,
  Link2,
  MoreHorizontal,
  Paperclip,
  Share2,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { useToast } from "../../context/ToastContext";
import { can } from "../../utils/permissions";
import { PriorityBadge } from "../common/PriorityBadge";
import { AttachmentsSection } from "./AttachmentsSection";
import { CommentsActivitySection } from "./CommentsActivitySection";
import { LinkedItemsSection } from "./LinkedItemsSection";
import { SubtasksSection } from "./SubtasksSection";
import { TaskMetadataPanel } from "./TaskMetadataPanel";

export function TaskDetailModal() {
  const {
    selectedTask,
    setSelectedTaskId,
    spaces,
    tasks,
    employees,
    customLabels,
    effectiveUser,
    updateTask,
    toggleStarTask,
    deleteTask,
    cloneTask,
    createTask,
    addEpicToSpace,
    selectSpace,
    requestConfirm,
  } = useWorkspace();
  const { showToast } = useToast();

  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState("");
  const [editingDesc, setEditingDesc] = useState(false);
  const [descDraft, setDescDraft] = useState("");
  const [attachmentsOpen, setAttachmentsOpen] = useState(false);
  const [showSubtaskInput, setShowSubtaskInput] = useState(false);
  const [showLinkPanel, setShowLinkPanel] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  useEffect(() => {
    if (selectedTask) {
      setTitleDraft(selectedTask.title || "");
      setDescDraft(selectedTask.description || "");
      setEditingTitle(false);
      setEditingDesc(false);
      setAttachmentsOpen((selectedTask.attachments?.length || 0) > 0);
      setShowSubtaskInput(false);
      setShowLinkPanel(false);
      setMoreMenuOpen(false);
    }
  }, [selectedTask?.id]);

  const spacesMap = useMemo(() => new Map(spaces.map((s) => [s.id, s])), [spaces]);
  const employeesMap = useMemo(() => new Map(employees.map((e) => [e.id, e])), [employees]);

  const space = useMemo(
    () => spacesMap.get(selectedTask?.spaceId) || spaces[0],
    [selectedTask?.spaceId, spaces, spacesMap]
  );

  if (!selectedTask) return null;

  const canEditTask = can(effectiveUser, "task:edit", selectedTask);
  const canDeleteTask = can(effectiveUser, "task:delete", selectedTask);
  const canCloneTask = can(effectiveUser, "task:create", space);
  const canManageAttachments = can(effectiveUser, "attachment:manage", selectedTask);

  const epic = (space?.epics || []).find((ep) => ep.id === selectedTask.epicId);
  const isWatching = (selectedTask.watchers || []).includes(effectiveUser?.id);

  const handleSaveTitle = async () => {
    if (!canEditTask) return;
    const clean = titleDraft.trim();
    if (clean && clean !== selectedTask.title) {
      await updateTask(selectedTask.id, { title: clean }, "updated summary");
    } else {
      setTitleDraft(selectedTask.title);
    }
    setEditingTitle(false);
  };

  const handleSaveDesc = async () => {
    if (!canEditTask) return;
    await updateTask(selectedTask.id, { description: descDraft }, "updated description");
    setEditingDesc(false);
  };

  const handleToggleWatch = async () => {
    if (!effectiveUser) return;
    const current = selectedTask.watchers || [];
    const next = isWatching
      ? current.filter((id) => id !== effectiveUser.id)
      : [...current, effectiveUser.id];
    await updateTask(selectedTask.id, { watchers: next });
    showToast(isWatching ? "Stopped watching issue" : "Watching issue");
  };

  const handleShare = () => {
    const url = `${window.location.origin}${window.location.pathname}?issue=${selectedTask.key}`;
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).catch(() => {});
    showToast(`Copied link to ${selectedTask.key}`);
  };

  const handlePromoteSubtask = async (sub) => {
    if (!canCloneTask) return;
    const created = await createTask({
      spaceId: selectedTask.spaceId,
      title: sub.title,
      status: sub.done ? "Done" : "To Do",
      epicId: selectedTask.epicId,
      assigneeId: selectedTask.assigneeId,
    });
    if (created) {
      setSelectedTaskId(created.id);
      showToast(`Created ${created.key} from subtask`);
    }
  };

  const handleRequestDelete = () => {
    setMoreMenuOpen(false);
    requestConfirm({
      title: `Delete ${selectedTask.key}?`,
      message: `This will permanently delete "${selectedTask.title}".`,
      confirmLabel: "Delete Task",
      onConfirm: () => deleteTask(selectedTask.id),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5">
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-xs"
        onClick={() => setSelectedTaskId(null)}
      />

      <div className="relative z-10 flex h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-lg border border-[#38414A] bg-[#22272B] shadow-jira-modal">
        {/* Top Breadcrumb & Action Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-[#2C333A] bg-[#1D2125] px-4 sm:px-5 py-3">
          <div className="flex flex-wrap items-center gap-1.5 text-[12px] text-[#8C9BAB] min-w-0">
            <button
              type="button"
              onClick={() => setSelectedTaskId(null)}
              className="hover:text-[#DEE4EA] hover:underline"
            >
              Spaces
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => {
                selectSpace(space?.id, "board");
                setSelectedTaskId(null);
              }}
              className="hover:text-[#DEE4EA] hover:underline truncate max-w-[160px]"
            >
              {space?.name}
            </button>
            {epic && (
              <>
                <span>/</span>
                <span
                  className="rounded px-1.5 py-0.5 text-[11px] font-bold"
                  style={{
                    backgroundColor: `${epic.color || "#579DFF"}22`,
                    color: epic.color || "#579DFF",
                  }}
                >
                  {epic.name}
                </span>
              </>
            )}
            <span>/</span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[12px] font-bold text-[#DEE4EA] tabular-nums">
              <PriorityBadge priority={selectedTask.priority} />
              {selectedTask.key}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0 relative">
            <button
              type="button"
              onClick={() => toggleStarTask(selectedTask.id)}
              className={`flex h-8 w-8 items-center justify-center rounded transition-colors ${
                selectedTask.starred
                  ? "text-[#F5CD47] hover:bg-[#282E33]"
                  : "text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#F5CD47]"
              }`}
              title={selectedTask.starred ? "Unstar task" : "Star task"}
              aria-label="Toggle star task"
            >
              <Star className={`h-4 w-4 ${selectedTask.starred ? "fill-current" : ""}`} />
            </button>

            <button
              type="button"
              onClick={handleToggleWatch}
              className={`inline-flex h-8 items-center gap-1.5 rounded px-2.5 text-[12px] font-semibold transition-colors ${
                isWatching
                  ? "bg-[#1C2B41] text-[#579DFF]"
                  : "text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA]"
              }`}
              title="Toggle watching"
            >
              <Eye className="h-4 w-4" />
              <span className="tabular-nums">{selectedTask.watchers?.length || 0}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="flex h-8 w-8 items-center justify-center rounded text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA]"
              title="Copy task link"
              aria-label="Share issue"
            >
              <Share2 className="h-4 w-4" />
            </button>

            {(canCloneTask || canDeleteTask) && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMoreMenuOpen((v) => !v)}
                  className="flex h-8 w-8 items-center justify-center rounded text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA]"
                  title="More actions"
                  aria-label="More actions"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </button>
                {moreMenuOpen && (
                  <div className="absolute right-0 top-9 z-40 w-40 rounded-lg border border-[#38414A] bg-[#22272B] p-1 shadow-jira-modal">
                    {canCloneTask && (
                      <button
                        type="button"
                        onClick={() => {
                          setMoreMenuOpen(false);
                          cloneTask(selectedTask.id);
                        }}
                        className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left text-[12px] font-medium text-[#DEE4EA] hover:bg-[#282E33]"
                      >
                        <Copy className="h-3.5 w-3.5" /> Clone Task
                      </button>
                    )}
                    {canDeleteTask && (
                      <button
                        type="button"
                        onClick={handleRequestDelete}
                        className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left text-[12px] font-medium text-[#F87168] hover:bg-[#42221F]/60"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete Task
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setSelectedTaskId(null)}
              className="flex h-8 w-8 items-center justify-center rounded text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA]"
              title="Close (Esc)"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 2-Column Split Body */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-full">
            {/* Left Main Content (~65% = 8 cols of 12) */}
            <div className="lg:col-span-8 p-5 sm:p-6 space-y-6 lg:border-r lg:border-[#2C333A]">
              {/* Title */}
              <div>
                {editingTitle && canEditTask ? (
                  <input
                    type="text"
                    autoFocus
                    value={titleDraft}
                    onChange={(e) => setTitleDraft(e.target.value)}
                    onBlur={handleSaveTitle}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSaveTitle();
                      if (e.key === "Escape") {
                        setTitleDraft(selectedTask.title);
                        setEditingTitle(false);
                      }
                    }}
                    className="w-full rounded border border-[#579DFF] bg-[#1D2125] px-2.5 py-1.5 text-[19px] font-bold text-[#DEE4EA] focus:outline-none"
                  />
                ) : (
                  <h2
                    onClick={() => canEditTask && setEditingTitle(true)}
                    title={canEditTask ? "Click to edit summary" : undefined}
                    className={`rounded px-1.5 py-1 -mx-1.5 text-[19px] font-bold leading-snug text-[#DEE4EA] transition-colors ${
                      canEditTask ? "cursor-text hover:bg-[#282E33]" : ""
                    }`}
                  >
                    {selectedTask.title}
                  </h2>
                )}
              </div>

              {/* Quick Action Bar */}
              {(canManageAttachments || canEditTask) && (
                <div className="flex flex-wrap items-center gap-2">
                  {canManageAttachments && (
                    <button
                      type="button"
                      onClick={() => setAttachmentsOpen(true)}
                      className="inline-flex h-8 items-center gap-1.5 rounded border border-[#38414A] bg-[#282E33] px-2.5 text-[12px] font-semibold text-[#DEE4EA] hover:bg-[#31383F] transition-colors"
                    >
                      <Paperclip className="h-3.5 w-3.5" /> Add attachment
                    </button>
                  )}
                  {canEditTask && (
                    <>
                      <button
                        type="button"
                        onClick={() => setShowSubtaskInput(true)}
                        className="inline-flex h-8 items-center gap-1.5 rounded border border-[#38414A] bg-[#282E33] px-2.5 text-[12px] font-semibold text-[#DEE4EA] hover:bg-[#31383F] transition-colors"
                      >
                        <CheckSquare className="h-3.5 w-3.5" /> Add subtask
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowLinkPanel((v) => !v)}
                        className="inline-flex h-8 items-center gap-1.5 rounded border border-[#38414A] bg-[#282E33] px-2.5 text-[12px] font-semibold text-[#DEE4EA] hover:bg-[#31383F] transition-colors"
                      >
                        <Link2 className="h-3.5 w-3.5" /> Link work item
                      </button>
                    </>
                  )}
                </div>
              )}

              {/* Description */}
              <div className="space-y-2">
                <h3 className="text-[13px] font-bold text-[#DEE4EA]">Description</h3>
                {editingDesc && canEditTask ? (
                  <div className="space-y-2">
                    <textarea
                      rows={5}
                      autoFocus
                      value={descDraft}
                      onChange={(e) => setDescDraft(e.target.value)}
                      placeholder="Add a description, acceptance criteria, or notes..."
                      className="w-full rounded border border-[#579DFF] bg-[#1D2125] p-3 text-[13px] leading-relaxed text-[#DEE4EA] placeholder:text-[#8C9BAB] focus:outline-none"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleSaveDesc}
                        className="rounded bg-[#579DFF] px-3 py-1.5 text-[12px] font-bold text-[#1D2125] hover:bg-[#85B8FF]"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDescDraft(selectedTask.description || "");
                          setEditingDesc(false);
                        }}
                        className="rounded px-3 py-1.5 text-[12px] font-semibold text-[#B6C2CF] hover:bg-[#282E33]"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => canEditTask && setEditingDesc(true)}
                    className={`min-h-[68px] rounded border border-transparent bg-[#1D2125]/60 px-3 py-2.5 text-[13px] leading-relaxed text-[#B6C2CF] whitespace-pre-wrap transition-colors ${
                      canEditTask ? "cursor-text hover:border-[#38414A] hover:bg-[#1D2125]" : ""
                    }`}
                  >
                    {selectedTask.description ? (
                      selectedTask.description
                    ) : (
                      <span className="text-[#8C9BAB]">
                        {canEditTask ? "Add a description..." : "No description provided."}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Attachments */}
              <AttachmentsSection
                attachments={selectedTask.attachments || []}
                canEdit={canManageAttachments}
                open={attachmentsOpen}
                setOpen={setAttachmentsOpen}
                onChange={(updater) => {
                  const next =
                    typeof updater === "function"
                      ? updater(selectedTask.attachments || [])
                      : updater;
                  updateTask(selectedTask.id, { attachments: next }, "updated attachments");
                }}
              />

              {/* Subtasks */}
              <SubtasksSection
                subtasks={selectedTask.subtasks || []}
                canEdit={canEditTask}
                showAddInput={showSubtaskInput && canEditTask}
                setShowAddInput={setShowSubtaskInput}
                onPromoteSubtask={canCloneTask ? handlePromoteSubtask : null}
                onChange={(nextSubs) =>
                  updateTask(selectedTask.id, { subtasks: nextSubs }, "updated subtasks")
                }
              />

              {/* Linked Work Items */}
              <LinkedItemsSection
                task={selectedTask}
                allTasks={tasks}
                spacesMap={spacesMap}
                canEdit={canEditTask}
                showLinkPanel={showLinkPanel}
                setShowLinkPanel={setShowLinkPanel}
                onOpenTask={(id) => setSelectedTaskId(id)}
                onUpdateLinks={(next, hist) =>
                  updateTask(selectedTask.id, { linkedItems: next }, hist)
                }
              />

              {/* Activity & Comments */}
              <CommentsActivitySection
                task={selectedTask}
                currentUser={effectiveUser}
                employeesMap={employeesMap}
                onUpdateComments={(nextComments) =>
                  updateTask(selectedTask.id, { comments: nextComments })
                }
              />
            </div>

            {/* Right Metadata Sidebar (~35% = 4 cols of 12) */}
            <div className="lg:col-span-4 p-5 bg-[#22272B]">
              <TaskMetadataPanel
                task={selectedTask}
                space={space}
                employees={employees}
                customLabels={customLabels}
                currentUser={effectiveUser}
                canEdit={canEditTask}
                onUpdate={(patch, hist) => updateTask(selectedTask.id, patch, hist)}
                onCreateEpic={(name) => addEpicToSpace(space.id, name)}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

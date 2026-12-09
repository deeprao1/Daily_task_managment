import React, { useEffect, useMemo, useState } from "react";
import {
  CheckSquare,
  Copy,
  Eye,
  Link2,
  MoreHorizontal,
  Paperclip,
  Plus,
  Send,
  Share2,
  Trash2,
  X,
} from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { useToast } from "../../context/ToastContext";
import { fmtDateTime, uid } from "../../services/storageService";
import { Avatar } from "../common/Avatar";
import { PriorityBadge } from "../common/PriorityBadge";
import { AttachmentsSection } from "./AttachmentsSection";
import { SubtasksSection } from "./SubtasksSection";
import { TaskMetadataPanel } from "./TaskMetadataPanel";

const LINK_TYPES = ["relates to", "blocks", "is blocked by"];

export function TaskDetailModal() {
  const {
    selectedTask,
    setSelectedTaskId,
    spaces,
    tasks,
    employees,
    currentUser,
    updateTask,
    deleteTask,
    cloneTask,
    createTask,
    addEpicToSpace,
    selectSpace,
  } = useWorkspace();
  const { showToast } = useToast();

  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState("");
  const [editingDesc, setEditingDesc] = useState(false);
  const [descDraft, setDescDraft] = useState("");
  const [attachmentsOpen, setAttachmentsOpen] = useState(false);
  const [showSubtaskInput, setShowSubtaskInput] = useState(false);
  const [showLinkPanel, setShowLinkPanel] = useState(false);
  const [linkRelation, setLinkRelation] = useState("relates to");
  const [linkTargetId, setLinkTargetId] = useState("");
  const [activityTab, setActivityTab] = useState("all"); // all | comments | history
  const [commentDraft, setCommentDraft] = useState("");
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

  const space = useMemo(
    () => spaces.find((s) => s.id === selectedTask?.spaceId) || spaces[0],
    [selectedTask?.spaceId, spaces]
  );

  const employeesMap = useMemo(() => new Map(employees.map((e) => [e.id, e])), [employees]);
  const tasksMap = useMemo(() => new Map(tasks.map((t) => [t.id, t])), [tasks]);

  if (!selectedTask) return null;

  const epic = (space?.epics || []).find((ep) => ep.id === selectedTask.epicId);
  const isWatching = (selectedTask.watchers || []).includes(currentUser?.id);
  const linkCandidates = tasks.filter(
    (t) =>
      t.id !== selectedTask.id &&
      !(selectedTask.linkedItems || []).some((l) => l.targetId === t.id)
  );

  const handleSaveTitle = async () => {
    const clean = titleDraft.trim();
    if (clean && clean !== selectedTask.title) {
      await updateTask(selectedTask.id, { title: clean }, "updated summary");
    } else {
      setTitleDraft(selectedTask.title);
    }
    setEditingTitle(false);
  };

  const handleSaveDesc = async () => {
    await updateTask(selectedTask.id, { description: descDraft }, "updated description");
    setEditingDesc(false);
  };

  const handleToggleWatch = async () => {
    if (!currentUser) return;
    const current = selectedTask.watchers || [];
    const next = isWatching
      ? current.filter((id) => id !== currentUser.id)
      : [...current, currentUser.id];
    await updateTask(selectedTask.id, { watchers: next });
    showToast(isWatching ? "Stopped watching issue" : "Watching issue");
  };

  const handleShare = () => {
    const url = `${window.location.origin}${window.location.pathname}?issue=${selectedTask.key}`;
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).catch(() => {});
    showToast(`Copied link to ${selectedTask.key}`);
  };

  const handleAddLink = async (e) => {
    e.preventDefault();
    if (!linkTargetId) return;
    const target = tasksMap.get(linkTargetId);
    const next = [
      ...(selectedTask.linkedItems || []),
      { id: uid("lnk"), relation: linkRelation, targetId: linkTargetId },
    ];
    await updateTask(
      selectedTask.id,
      { linkedItems: next },
      `linked "${linkRelation} ${target?.key || "item"}"`
    );
    setLinkTargetId("");
    setShowLinkPanel(false);
  };

  const handleRemoveLink = async (linkId) => {
    const next = (selectedTask.linkedItems || []).filter((l) => l.id !== linkId);
    await updateTask(selectedTask.id, { linkedItems: next }, "removed linked work item");
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    const clean = commentDraft.trim();
    if (!clean) return;
    const entry = {
      id: uid("cmt"),
      authorId: currentUser?.id || "shivam",
      text: clean,
      createdAt: new Date().toISOString(),
    };
    await updateTask(selectedTask.id, {
      comments: [...(selectedTask.comments || []), entry],
    });
    setCommentDraft("");
  };

  const handlePromoteSubtask = async (sub) => {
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

  const feedItems = [
    ...(selectedTask.comments || []).map((c) => ({ ...c, kind: "comment" })),
    ...(selectedTask.history || []).map((h) => ({ ...h, kind: "history" })),
  ].sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));

  const visibleFeed =
    activityTab === "comments"
      ? feedItems.filter((i) => i.kind === "comment")
      : activityTab === "history"
      ? feedItems.filter((i) => i.kind === "history")
      : feedItems;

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
            <span>/</span>
            {epic ? (
              <span
                className="rounded px-1.5 py-0.5 text-[11px] font-bold"
                style={{
                  backgroundColor: `${epic.color || "#579DFF"}22`,
                  color: epic.color || "#579DFF",
                }}
              >
                {epic.name}
              </span>
            ) : (
              <button
                type="button"
                onClick={async () => {
                  const name = window.prompt("Add epic to this space:");
                  if (name && name.trim()) {
                    const ep = await addEpicToSpace(space.id, name.trim());
                    if (ep) {
                      await updateTask(
                        selectedTask.id,
                        { epicId: ep.id },
                        `linked epic "${ep.name}"`
                      );
                    }
                  }
                }}
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA]"
              >
                <Plus className="h-3 w-3" /> Add epic
              </button>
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
              title="Copy issue link"
              aria-label="Share issue"
            >
              <Share2 className="h-4 w-4" />
            </button>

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
                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      cloneTask(selectedTask.id);
                    }}
                    className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left text-[12px] font-medium text-[#DEE4EA] hover:bg-[#282E33]"
                  >
                    <Copy className="h-3.5 w-3.5" /> Clone
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      deleteTask(selectedTask.id);
                    }}
                    className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left text-[12px] font-medium text-[#F87168] hover:bg-[#42221F]/60"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              )}
            </div>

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
              {/* Click-to-edit Title */}
              <div>
                {editingTitle ? (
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
                    onClick={() => setEditingTitle(true)}
                    className="cursor-text rounded px-1.5 py-1 -mx-1.5 text-[19px] font-bold leading-snug text-[#DEE4EA] hover:bg-[#282E33] transition-colors"
                    title="Click to edit summary"
                  >
                    {selectedTask.title}
                  </h2>
                )}
              </div>

              {/* Quick Action Bar */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAttachmentsOpen(true)}
                  className="inline-flex h-8 items-center gap-1.5 rounded border border-[#38414A] bg-[#282E33] px-2.5 text-[12px] font-semibold text-[#DEE4EA] hover:bg-[#31383F] transition-colors"
                >
                  <Paperclip className="h-3.5 w-3.5" /> Add attachment
                </button>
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
              </div>

              {/* Description */}
              <div className="space-y-2">
                <h3 className="text-[13px] font-bold text-[#DEE4EA]">Description</h3>
                {editingDesc ? (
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
                    onClick={() => setEditingDesc(true)}
                    className="min-h-[68px] cursor-text rounded border border-transparent bg-[#1D2125]/60 px-3 py-2.5 text-[13px] leading-relaxed text-[#B6C2CF] hover:border-[#38414A] hover:bg-[#1D2125] whitespace-pre-wrap transition-colors"
                  >
                    {selectedTask.description ? (
                      selectedTask.description
                    ) : (
                      <span className="text-[#8C9BAB]">Add a description...</span>
                    )}
                  </div>
                )}
              </div>

              {/* Attachments */}
              <AttachmentsSection
                attachments={selectedTask.attachments || []}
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
                showAddInput={showSubtaskInput}
                setShowAddInput={setShowSubtaskInput}
                onPromoteSubtask={handlePromoteSubtask}
                onChange={(nextSubs) =>
                  updateTask(selectedTask.id, { subtasks: nextSubs }, "updated subtasks")
                }
              />

              {/* Linked Work Items */}
              {(showLinkPanel || (selectedTask.linkedItems?.length || 0) > 0) && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[13px] font-bold text-[#DEE4EA]">Linked work items</h3>
                    <button
                      type="button"
                      onClick={() => setShowLinkPanel((v) => !v)}
                      className="inline-flex items-center gap-1 rounded px-2 py-1 text-[12px] font-semibold text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA]"
                    >
                      <Plus className="h-3.5 w-3.5" /> Link
                    </button>
                  </div>

                  {showLinkPanel && (
                    <form
                      onSubmit={handleAddLink}
                      className="flex flex-wrap items-center gap-2 rounded border border-[#38414A] bg-[#1D2125] p-2.5"
                    >
                      <select
                        value={linkRelation}
                        onChange={(e) => setLinkRelation(e.target.value)}
                        className="h-8 rounded border border-[#38414A] bg-[#22272B] px-2 text-[12px] text-[#DEE4EA]"
                      >
                        {LINK_TYPES.map((lt) => (
                          <option key={lt} value={lt}>
                            {lt}
                          </option>
                        ))}
                      </select>
                      <select
                        value={linkTargetId}
                        onChange={(e) => setLinkTargetId(e.target.value)}
                        className="h-8 flex-1 min-w-[180px] rounded border border-[#38414A] bg-[#22272B] px-2 text-[12px] text-[#DEE4EA]"
                      >
                        <option value="">Select work item...</option>
                        {linkCandidates.map((cand) => (
                          <option key={cand.id} value={cand.id}>
                            {cand.key} — {cand.title}
                          </option>
                        ))}
                      </select>
                      <button
                        type="submit"
                        disabled={!linkTargetId}
                        className="h-8 rounded bg-[#579DFF] px-3 text-[12px] font-bold text-[#1D2125] disabled:opacity-40"
                      >
                        Link
                      </button>
                    </form>
                  )}

                  {(selectedTask.linkedItems?.length || 0) > 0 && (
                    <div className="divide-y divide-[#2C333A] rounded border border-[#38414A] bg-[#1D2125]">
                      {selectedTask.linkedItems.map((lnk) => {
                        const target = tasksMap.get(lnk.targetId);
                        if (!target) return null;
                        return (
                          <div
                            key={lnk.id}
                            className="group flex items-center justify-between gap-2 px-3 py-2 hover:bg-[#282E33]/60"
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedTaskId(target.id)}
                              className="flex flex-1 items-center gap-2 text-left min-w-0"
                            >
                              <span className="rounded bg-[#22272B] border border-[#38414A] px-1.5 py-0.5 text-[10px] font-semibold text-[#8C9BAB] shrink-0">
                                {lnk.relation}
                              </span>
                              <PriorityBadge priority={target.priority} />
                              <span className="font-mono text-[11px] font-bold text-[#579DFF] shrink-0">
                                {target.key}
                              </span>
                              <span className="truncate text-[12px] text-[#DEE4EA]">
                                {target.title}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveLink(lnk.id)}
                              className="rounded p-1 text-[#8C9BAB] opacity-0 group-hover:opacity-100 hover:text-[#F87168]"
                              aria-label="Remove link"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Activity & Comments */}
              <div className="space-y-3 pt-2 border-t border-[#2C333A]">
                <div className="flex items-center justify-between">
                  <h3 className="text-[13px] font-bold text-[#DEE4EA]">Activity</h3>
                  <div className="inline-flex items-center gap-1 rounded bg-[#1D2125] p-0.5 border border-[#2C333A]">
                    {[
                      { id: "all", label: "All" },
                      { id: "comments", label: "Comments" },
                      { id: "history", label: "History" },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActivityTab(tab.id)}
                        className={`rounded px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          activityTab === tab.id
                            ? "bg-[#1C2B41] text-[#579DFF]"
                            : "text-[#8C9BAB] hover:text-[#DEE4EA]"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Comment Composer */}
                <form onSubmit={handleAddComment} className="flex items-start gap-2.5">
                  <Avatar user={currentUser} size="md" className="mt-0.5" />
                  <div className="flex-1 space-y-2">
                    <textarea
                      rows={2}
                      value={commentDraft}
                      onChange={(e) => setCommentDraft(e.target.value)}
                      placeholder="Add a comment..."
                      className="w-full rounded border border-[#38414A] bg-[#1D2125] p-2.5 text-[13px] text-[#DEE4EA] placeholder:text-[#8C9BAB] focus:border-[#579DFF] focus:outline-none"
                    />
                    {commentDraft.trim() && (
                      <div className="flex items-center gap-2">
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 rounded bg-[#579DFF] px-3 py-1 text-[12px] font-bold text-[#1D2125] hover:bg-[#85B8FF]"
                        >
                          <Send className="h-3.5 w-3.5" /> Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setCommentDraft("")}
                          className="rounded px-2.5 py-1 text-[12px] text-[#8C9BAB] hover:bg-[#282E33]"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </form>

                {/* Activity Feed */}
                <div className="space-y-3 pt-1">
                  {visibleFeed.length === 0 ? (
                    <div className="text-[12px] text-[#8C9BAB] pl-9">No activity yet.</div>
                  ) : (
                    visibleFeed.map((item) => {
                      const actor = employeesMap.get(item.authorId || item.actorId);
                      return (
                        <div key={item.id} className="flex items-start gap-2.5">
                          <Avatar user={actor} size="sm" className="mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-[12px]">
                              <span className="font-bold text-[#DEE4EA]">
                                {actor?.name || "System"}
                              </span>
                              {item.kind === "history" && (
                                <span className="text-[#B6C2CF]">{item.text}</span>
                              )}
                              <span className="text-[11px] text-[#8C9BAB]">
                                {fmtDateTime(item.createdAt)}
                              </span>
                            </div>
                            {item.kind === "comment" && (
                              <div className="mt-1 rounded border border-[#2C333A] bg-[#1D2125] px-3 py-2 text-[13px] text-[#DEE4EA] whitespace-pre-wrap">
                                {item.text}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* Right Metadata Sidebar (~35% = 4 cols of 12) */}
            <div className="lg:col-span-4 p-5 bg-[#22272B]">
              <TaskMetadataPanel
                task={selectedTask}
                space={space}
                employees={employees}
                currentUser={currentUser}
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

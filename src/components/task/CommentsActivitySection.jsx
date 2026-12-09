import React, { useState } from "react";
import { Pencil, Send, Trash2 } from "lucide-react";
import { fmtDateTime, uid } from "../../services/storageService";
import { can } from "../../utils/permissions";
import { Avatar } from "../common/Avatar";

export function CommentsActivitySection({
  task,
  currentUser,
  employeesMap,
  onUpdateComments,
}) {
  const [activityTab, setActivityTab] = useState("all"); // all | comments | history
  const [commentDraft, setCommentDraft] = useState("");
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editDraft, setEditDraft] = useState("");

  const handleAddComment = async (e) => {
    e.preventDefault();
    const clean = commentDraft.trim();
    if (!clean) return;
    const entry = {
      id: uid("cmt"),
      authorId: currentUser?.id || "pawan",
      text: clean,
      createdAt: new Date().toISOString(),
    };
    await onUpdateComments([...(task.comments || []), entry]);
    setCommentDraft("");
  };

  const handleSaveCommentEdit = async (id) => {
    const clean = editDraft.trim();
    if (clean) {
      await onUpdateComments(
        (task.comments || []).map((c) =>
          c.id === id ? { ...c, text: clean, editedAt: new Date().toISOString() } : c
        )
      );
    }
    setEditingCommentId(null);
  };

  const handleDeleteComment = async (id) => {
    await onUpdateComments((task.comments || []).filter((c) => c.id !== id));
  };

  const feedItems = [
    ...(task.comments || []).map((c) => ({ ...c, kind: "comment" })),
    ...(task.history || []).map((h) => ({ ...h, kind: "history" })),
  ].sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));

  const visibleFeed =
    activityTab === "comments"
      ? feedItems.filter((i) => i.kind === "comment")
      : activityTab === "history"
      ? feedItems.filter((i) => i.kind === "history")
      : feedItems;

  return (
    <div className="space-y-3 pt-2 border-t border-[#2C333A]">
      <div className="flex items-center justify-between">
        <h3 className="text-[13px] font-bold text-[#DEE4EA]">Activity</h3>
        <div className="inline-flex items-center gap-1 rounded bg-[#1D2125] p-0.5 border border-[#2C333A]">
          {[
            { id: "all", label: "All" },
            { id: "comments", label: `Comments (${task.comments?.length || 0})` },
            { id: "history", label: `History (${task.history?.length || 0})` },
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

      {/* Feed */}
      <div className="space-y-3 pt-1">
        {visibleFeed.length === 0 ? (
          <div className="text-[12px] text-[#8C9BAB] pl-9">No activity yet.</div>
        ) : (
          visibleFeed.map((item) => {
            const actor = employeesMap.get(item.authorId || item.actorId);
            const isEditingThis = editingCommentId === item.id;
            return (
              <div key={item.id} className="group flex items-start gap-2.5">
                <Avatar user={actor} size="sm" className="mt-0.5" />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[#DEE4EA]">{actor?.name || "System"}</span>
                      {item.kind === "history" && (
                        <span className="text-[#B6C2CF]">{item.text}</span>
                      )}
                      <span className="text-[11px] text-[#8C9BAB]">
                        {fmtDateTime(item.createdAt)}
                        {item.editedAt ? " (edited)" : ""}
                      </span>
                    </div>
                    {item.kind === "comment" && !isEditingThis && (
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {can(currentUser, "comment:edit", item) && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCommentId(item.id);
                              setEditDraft(item.text);
                            }}
                            className="rounded p-1 text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA]"
                            title="Edit comment"
                            aria-label="Edit comment"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                        )}
                        {can(currentUser, "comment:delete", item) && (
                          <button
                            type="button"
                            onClick={() => handleDeleteComment(item.id)}
                            className="rounded p-1 text-[#8C9BAB] hover:bg-[#42221F] hover:text-[#F87168]"
                            title="Delete comment"
                            aria-label="Delete comment"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {item.kind === "comment" &&
                    (isEditingThis ? (
                      <div className="mt-1.5 space-y-1.5">
                        <textarea
                          rows={2}
                          autoFocus
                          value={editDraft}
                          onChange={(e) => setEditDraft(e.target.value)}
                          className="w-full rounded border border-[#579DFF] bg-[#1D2125] p-2 text-[13px] text-[#DEE4EA] focus:outline-none"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleSaveCommentEdit(item.id)}
                            className="rounded bg-[#579DFF] px-2.5 py-1 text-[11px] font-bold text-[#1D2125]"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingCommentId(null)}
                            className="rounded px-2.5 py-1 text-[11px] text-[#8C9BAB] hover:bg-[#282E33]"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-1 rounded border border-[#2C333A] bg-[#1D2125] px-3 py-2 text-[13px] text-[#DEE4EA] whitespace-pre-wrap">
                        {item.text}
                      </div>
                    ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

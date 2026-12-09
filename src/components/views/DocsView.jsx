import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, Eye, FileText, Lock, Pencil, Plus, Save, Search, Trash2 } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { fmtDateTime } from "../../services/storageService";
import { can } from "../../utils/permissions";
import { Avatar } from "../common/Avatar";

function SimpleMarkdownPreview({ content }) {
  const lines = (content || "").split("\n");
  return (
    <div className="space-y-2 text-[13.5px] leading-relaxed text-[#B6C2CF]">
      {lines.map((line, idx) => {
        if (line.startsWith("# ")) {
          return (
            <h1 key={idx} className="text-lg font-bold text-[#DEE4EA] pt-1">
              {line.slice(2)}
            </h1>
          );
        }
        if (line.startsWith("## ")) {
          return (
            <h2 key={idx} className="text-[15px] font-bold text-[#DEE4EA] pt-1">
              {line.slice(3)}
            </h2>
          );
        }
        if (line.startsWith("- ") || line.startsWith("* ")) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-2">
              <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#579DFF] shrink-0" />
              <span>{line.slice(2)}</span>
            </div>
          );
        }
        if (/^\d+\.\s/.test(line)) {
          return (
            <div key={idx} className="pl-2 font-medium text-[#DEE4EA]">
              {line}
            </div>
          );
        }
        if (!line.trim()) return <div key={idx} className="h-2" />;
        return <p key={idx}>{line}</p>;
      })}
    </div>
  );
}

export function DocsView() {
  const { activeSpace, docs, employees, effectiveUser, saveDoc, deleteDoc, requestConfirm } =
    useWorkspace();

  const canCreateDoc = can(effectiveUser, "doc:create");
  const canEditDoc = can(effectiveUser, "doc:edit");
  const canDeleteDoc = can(effectiveUser, "doc:delete");

  const spaceDocs = useMemo(
    () => docs.filter((d) => d.spaceId === activeSpace?.id),
    [activeSpace, docs]
  );

  const [selectedDocId, setSelectedDocId] = useState(null);
  const [search, setSearch] = useState("");
  const [previewMode, setPreviewMode] = useState(false);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftContent, setDraftContent] = useState("");
  const [saveState, setSaveState] = useState("saved"); // saved | saving
  const autoSaveTimer = useRef(null);

  const activeDoc = useMemo(
    () => spaceDocs.find((d) => d.id === selectedDocId) || spaceDocs[0] || null,
    [selectedDocId, spaceDocs]
  );

  useEffect(() => {
    if (activeDoc) {
      setDraftTitle(activeDoc.title);
      setDraftContent(activeDoc.content);
      setSaveState("saved");
    } else {
      setDraftTitle("");
      setDraftContent("");
    }
  }, [activeDoc?.id]);

  // Debounced auto-save when editing title or content
  const scheduleAutoSave = (nextTitle, nextContent) => {
    if (!activeDoc) return;
    setSaveState("saving");
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(async () => {
      await saveDoc(
        {
          ...activeDoc,
          title: nextTitle.trim() || "Untitled Page",
          content: nextContent,
        },
        true
      );
      setSaveState("saved");
    }, 550);
  };

  useEffect(() => {
    return () => {
      if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    };
  }, []);

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return spaceDocs;
    return spaceDocs.filter(
      (d) => d.title?.toLowerCase().includes(q) || d.content?.toLowerCase().includes(q)
    );
  }, [search, spaceDocs]);

  const handleNewPage = async () => {
    const newId = await saveDoc({
      spaceId: activeSpace?.id,
      title: "Untitled Page",
      content: `# ${activeSpace?.name || "Project"} Notes\n\nCapture SEO checklists, keyword lists, or client remarks here.`,
    });
    if (newId) setSelectedDocId(newId);
    setPreviewMode(false);
  };

  const handleManualSave = async () => {
    if (!activeDoc) return;
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    await saveDoc({
      ...activeDoc,
      title: draftTitle.trim() || "Untitled Page",
      content: draftContent,
    });
    setSaveState("saved");
  };

  const author = employees.find((e) => e.id === activeDoc?.authorId);

  return (
    <div className="flex-1 overflow-hidden px-4 sm:px-6 py-4">
      <div className="grid h-full max-h-[calc(100vh-210px)] grid-cols-1 gap-4 md:grid-cols-12">
        {/* Left Pages Sidebar */}
        <div className="md:col-span-4 lg:col-span-3 flex flex-col rounded-lg border border-[#38414A] bg-[#161A1D] overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#2C333A] px-3 py-2.5">
            <span className="text-[12px] font-bold uppercase tracking-wider text-[#8C9BAB]">
              Space Pages ({spaceDocs.length})
            </span>
            {canCreateDoc && (
              <button
                type="button"
                onClick={handleNewPage}
                className="inline-flex items-center gap-1 rounded bg-[#579DFF] px-2 py-1 text-[11px] font-bold text-[#1D2125] hover:bg-[#85B8FF]"
              >
                <Plus className="h-3.5 w-3.5" /> New
              </button>
            )}
          </div>

          <div className="p-2 border-b border-[#2C333A]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8C9BAB]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search pages..."
                className="h-7 w-full rounded border border-[#38414A] bg-[#22272B] pl-7 pr-2 text-[12px] text-[#DEE4EA] placeholder:text-[#8C9BAB] focus:border-[#579DFF] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5">
            {filteredDocs.length === 0 ? (
              <div className="p-4 text-center text-xs text-[#8C9BAB]">
                No pages in {activeSpace?.name} yet.
              </div>
            ) : (
              filteredDocs.map((doc) => {
                const selected = doc.id === activeDoc?.id;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => setSelectedDocId(doc.id)}
                    className={`flex w-full items-center gap-2 rounded px-2.5 py-2 text-left text-[13px] transition-colors ${
                      selected
                        ? "bg-[#1C2B41] text-[#579DFF] font-semibold"
                        : "text-[#B6C2CF] hover:bg-[#22272B] hover:text-[#DEE4EA]"
                    }`}
                  >
                    <FileText className="h-4 w-4 shrink-0" />
                    <span className="truncate">{doc.title}</span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Editor / Preview */}
        <div className="md:col-span-8 lg:col-span-9 flex flex-col rounded-lg border border-[#38414A] bg-[#22272B] overflow-hidden">
          {!activeDoc ? (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <FileText className="h-10 w-10 text-[#8C9BAB] mb-3" />
              <div className="text-[15px] font-bold text-[#DEE4EA]">
                Document {activeSpace?.name}
              </div>
              <p className="mt-1 max-w-sm text-[12px] text-[#8C9BAB]">
                Create SEO strategies, keyword lists, and client notes linked directly to this space.
              </p>
              {canCreateDoc && (
                <button
                  type="button"
                  onClick={handleNewPage}
                  className="mt-4 inline-flex items-center gap-1.5 rounded bg-[#579DFF] px-3.5 py-2 text-[13px] font-bold text-[#1D2125] hover:bg-[#85B8FF]"
                >
                  <Plus className="h-4 w-4" /> Create First Page
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2C333A] px-4 py-2.5 bg-[#1D2125]">
                <div className="flex items-center gap-2 text-[11px] text-[#8C9BAB]">
                  <Avatar user={author} size="xs" />
                  <span>{author?.name || "Team"}</span>
                  <span>·</span>
                  <span>Updated {fmtDateTime(activeDoc.updatedAt)}</span>
                  {canEditDoc ? (
                    <span className="inline-flex items-center gap-1 rounded bg-[#1C3329] px-1.5 py-0.2 text-[10px] font-semibold text-[#4BCE97]">
                      <Check className="h-3 w-3" />
                      {saveState === "saving" ? "Saving..." : "Auto-saved"}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded bg-[#282E33] border border-[#38414A] px-1.5 py-0.2 text-[10px] font-semibold text-[#8C9BAB]">
                      <Lock className="h-3 w-3" /> Read-Only
                    </span>
                  )}
                </div>

                {canEditDoc && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPreviewMode((v) => !v)}
                      className="inline-flex h-7 items-center gap-1.5 rounded border border-[#38414A] bg-[#22272B] px-2.5 text-[12px] font-semibold text-[#B6C2CF] hover:bg-[#282E33] hover:text-[#DEE4EA]"
                    >
                      {previewMode ? (
                        <>
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" /> Preview
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleManualSave}
                      className="inline-flex h-7 items-center gap-1.5 rounded bg-[#579DFF] px-3 text-[12px] font-bold text-[#1D2125] hover:bg-[#85B8FF]"
                    >
                      <Save className="h-3.5 w-3.5" /> Save
                    </button>
                    {canDeleteDoc && (
                      <button
                        type="button"
                        onClick={() =>
                          requestConfirm({
                            title: `Delete "${activeDoc.title}"?`,
                            message: "This document page will be permanently removed.",
                            confirmLabel: "Delete Page",
                            onConfirm: () => deleteDoc(activeDoc.id),
                          })
                        }
                        className="flex h-7 w-7 items-center justify-center rounded border border-[#38414A] bg-[#22272B] text-[#8C9BAB] hover:border-[#F87168]/40 hover:text-[#F87168]"
                        title="Delete page"
                        aria-label="Delete page"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {previewMode || !canEditDoc ? (
                  <>
                    <h1 className="text-xl font-extrabold text-[#DEE4EA]">{draftTitle}</h1>
                    <SimpleMarkdownPreview content={draftContent} />
                  </>
                ) : (
                  <>
                    <input
                      type="text"
                      value={draftTitle}
                      onChange={(e) => {
                        setDraftTitle(e.target.value);
                        scheduleAutoSave(e.target.value, draftContent);
                      }}
                      placeholder="Page title"
                      className="w-full bg-transparent text-xl font-extrabold text-[#DEE4EA] placeholder:text-[#8C9BAB] focus:outline-none border-b border-transparent focus:border-[#38414A] pb-1"
                    />
                    <textarea
                      value={draftContent}
                      onChange={(e) => {
                        setDraftContent(e.target.value);
                        scheduleAutoSave(draftTitle, e.target.value);
                      }}
                      rows={16}
                      placeholder="Write project notes in Markdown..."
                      className="w-full flex-1 resize-none rounded border border-[#2C333A] bg-[#1D2125] p-3.5 font-mono text-[13px] leading-relaxed text-[#DEE4EA] placeholder:text-[#8C9BAB] focus:border-[#579DFF] focus:outline-none"
                    />
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useMemo, useRef, useState } from "react";
import { FileText, FolderKanban, Search, X } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { PriorityBadge } from "../common/PriorityBadge";
import { getSpaceStatusDot, StatusPill } from "../common/StatusPill";

export function GlobalSearchModal() {
  const {
    globalSearchOpen,
    setGlobalSearchOpen,
    spaces,
    tasks,
    docs,
    selectSpace,
    setSelectedTaskId,
  } = useWorkspace();

  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (globalSearchOpen) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [globalSearchOpen]);

  const spacesMap = useMemo(() => new Map(spaces.map((s) => [s.id, s])), [spaces]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        spaces: spaces.slice(0, 5),
        tasks: tasks.slice(0, 6),
        docs: docs.slice(0, 3),
      };
    }

    return {
      spaces: spaces
        .filter((s) =>
          [s.name, s.key, s.url, s.niche, s.platform, s.currentFocus, ...(s.services || [])]
            .join(" ")
            .toLowerCase()
            .includes(q)
        )
        .slice(0, 6),
      tasks: tasks
        .filter((t) =>
          [t.key, t.title, t.description, ...(t.labels || [])]
            .join(" ")
            .toLowerCase()
            .includes(q)
        )
        .slice(0, 8),
      docs: docs
        .filter((d) =>
          [d.title, d.content].join(" ").toLowerCase().includes(q)
        )
        .slice(0, 5),
    };
  }, [docs, query, spaces, tasks]);

  if (!globalSearchOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center pt-14 p-3">
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-xs"
        onClick={() => setGlobalSearchOpen(false)}
      />
      <div className="relative z-10 w-full max-w-2xl rounded-lg border border-[#38414A] bg-[#22272B] shadow-jira-modal overflow-hidden">
        <div className="flex items-center gap-2.5 border-b border-[#2C333A] bg-[#1D2125] px-4 py-3">
          <Search className="h-4 w-4 text-[#579DFF] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search all projects, tasks, keys (DIV-1), domains, or docs..."
            className="flex-1 bg-transparent text-[14px] text-[#DEE4EA] placeholder:text-[#8C9BAB] focus:outline-none"
          />
          <kbd className="rounded border border-[#38414A] bg-[#22272B] px-1.5 py-0.5 font-mono text-[10px] text-[#8C9BAB]">
            ESC
          </kbd>
          <button
            type="button"
            onClick={() => setGlobalSearchOpen(false)}
            className="rounded p-1 text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA]"
            aria-label="Close global search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-2 space-y-3">
          {/* Spaces */}
          {results.spaces.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#8C9BAB]">
                Projects &amp; Client Spaces ({results.spaces.length})
              </div>
              <div className="space-y-0.5">
                {results.spaces.map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => {
                      selectSpace(sp.id, "board");
                      setGlobalSearchOpen(false);
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded px-2.5 py-2 text-left hover:bg-[#282E33] transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FolderKanban className="h-4 w-4 text-[#579DFF] shrink-0" />
                      <span className={`h-2 w-2 rounded-full shrink-0 ${getSpaceStatusDot(sp.status)}`} />
                      <span className="font-mono text-[11px] font-bold text-[#579DFF]">{sp.key}</span>
                      <span className="truncate text-[13px] font-semibold text-[#DEE4EA]">
                        {sp.name}
                      </span>
                      {sp.url && (
                        <span className="truncate text-[11px] text-[#8C9BAB] hidden sm:inline">
                          · {sp.url}
                        </span>
                      )}
                    </div>
                    <StatusPill status={sp.status} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tasks */}
          <div>
            <div className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#8C9BAB]">
              Work Items ({results.tasks.length})
            </div>
            {results.tasks.length === 0 ? (
              <div className="px-3 py-3 text-[12px] text-[#8C9BAB]">No matching tasks found.</div>
            ) : (
              <div className="space-y-0.5">
                {results.tasks.map((t) => {
                  const sp = spacesMap.get(t.spaceId);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        selectSpace(t.spaceId, "board");
                        setSelectedTaskId(t.id);
                        setGlobalSearchOpen(false);
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded px-2.5 py-2 text-left hover:bg-[#282E33] transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <PriorityBadge priority={t.priority} />
                        <span className="font-mono text-[11px] font-bold text-[#579DFF] shrink-0 tabular-nums">
                          {t.key}
                        </span>
                        <span className="truncate text-[13px] font-medium text-[#DEE4EA]">
                          {t.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] text-[#8C9BAB] hidden sm:inline">
                          {sp?.name}
                        </span>
                        <StatusPill status={t.status} />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Docs */}
          {results.docs.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#8C9BAB]">
                Project Docs ({results.docs.length})
              </div>
              <div className="space-y-0.5">
                {results.docs.map((doc) => {
                  const sp = spacesMap.get(doc.spaceId);
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => {
                        selectSpace(doc.spaceId, "docs");
                        setGlobalSearchOpen(false);
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded px-2.5 py-2 text-left hover:bg-[#282E33] transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className="h-4 w-4 text-[#4BCE97] shrink-0" />
                        <span className="truncate text-[13px] font-medium text-[#DEE4EA]">
                          {doc.title}
                        </span>
                      </div>
                      <span className="text-[11px] text-[#8C9BAB] shrink-0">{sp?.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

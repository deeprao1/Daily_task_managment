import React, { useState } from "react";
import {
  BarChart3,
  CalendarRange,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Kanban,
  List,
  Maximize2,
  Minimize2,
  Pencil,
  Share2,
  Star,
  Zap,
} from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { useToast } from "../../context/ToastContext";
import { can } from "../../utils/permissions";
import { StatusPill } from "../common/StatusPill";
import { PermissionGuard } from "../common/PermissionGuard";

const TABS = [
  { id: "board", label: "Board", icon: Kanban },
  { id: "list", label: "List", icon: List },
  { id: "summary", label: "Summary", icon: BarChart3 },
  { id: "timeline", label: "Timeline", icon: CalendarRange },
  { id: "forms", label: "Forms", icon: FileSpreadsheet },
  { id: "docs", label: "Docs", icon: FileText },
];

function normalizeExternalUrl(url) {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `https://${url}`;
}

export function ProjectHeader() {
  const {
    activeSpace,
    effectiveUser,
    activeTab,
    setActiveTab,
    toggleStarSpace,
    openEditProjectModal,
    fullscreenMode,
    setFullscreenMode,
    setSidebarCollapsed,
    setGlobalSection,
  } = useWorkspace();
  const { showToast } = useToast();
  const [autoOpen, setAutoOpen] = useState(false);

  if (!activeSpace) return null;

  const handleShare = () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?space=${activeSpace.key}&tab=${activeTab}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    showToast(`Copied link to ${activeSpace.name} (${activeTab})`);
  };

  const handleToggleFullscreen = () => {
    const next = !fullscreenMode;
    setFullscreenMode(next);
    setSidebarCollapsed(next);
  };

  return (
    <div className="sticky top-0 z-20 border-b border-[#2C333A] bg-[#1D2125] px-4 sm:px-6 pt-3">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-[12px] text-[#8C9BAB]">
        <button
          type="button"
          onClick={() =>
            setGlobalSection(can(effectiveUser, "dashboard:view") ? "dashboards" : "for-you")
          }
          className="hover:text-[#DEE4EA] hover:underline"
        >
          Spaces
        </button>
        <span>/</span>
        <span className="text-[#B6C2CF] font-medium truncate">{activeSpace.name}</span>
        <span className="ml-1 rounded bg-[#22272B] border border-[#38414A] px-1.5 py-0.2 font-mono text-[10px] text-[#8C9BAB]">
          {activeSpace.key}
        </span>
      </div>

      {/* Title, Client Metadata Pills & Action Icons */}
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded text-xs font-extrabold text-white ${
              activeSpace.color || "bg-[#579DFF]"
            }`}
          >
            {(activeSpace.key || "SP").slice(0, 3).toUpperCase()}
          </span>
          <h1 className="truncate text-[18px] font-bold tracking-tight text-[#DEE4EA]">
            {activeSpace.name}
          </h1>
          <button
            type="button"
            onClick={() => toggleStarSpace(activeSpace.id)}
            className={`rounded p-1 transition-colors ${
              activeSpace.starred
                ? "text-[#F5CD47] hover:bg-[#282E33]"
                : "text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#F5CD47]"
            }`}
            title={activeSpace.starred ? "Remove from starred" : "Star space"}
            aria-label="Toggle star space"
          >
            <Star className={`h-4 w-4 ${activeSpace.starred ? "fill-current" : ""}`} />
          </button>

          <StatusPill status={activeSpace.status || "Active"} />

          <span className="inline-flex items-center gap-1 rounded border border-[#38414A] bg-[#22272B] px-2 py-0.5 text-[11px] font-semibold text-[#B6C2CF]">
            SEO Report:{" "}
            <span
              className={
                activeSpace.seoReport === "Done"
                  ? "text-[#4BCE97]"
                  : activeSpace.seoReport === "Pending"
                  ? "text-[#F5CD47]"
                  : "text-[#8C9BAB]"
              }
            >
              {activeSpace.seoReport || "N/A"}
            </span>
          </span>

          {activeSpace.url && (
            <a
              href={normalizeExternalUrl(activeSpace.url)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded border border-[#38414A] bg-[#22272B] px-2 py-0.5 text-[11px] font-medium text-[#579DFF] hover:bg-[#282E33]"
            >
              <span>{activeSpace.url}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}

          {activeSpace.platform && (
            <span className="rounded bg-[#161A1D] border border-[#2C333A] px-2 py-0.5 text-[11px] text-[#8C9BAB]">
              {activeSpace.platform}
            </span>
          )}
          {activeSpace.niche && (
            <span className="rounded bg-[#161A1D] border border-[#2C333A] px-2 py-0.5 text-[11px] text-[#8C9BAB]">
              {activeSpace.niche}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0 relative">
          <PermissionGuard action="project:edit" resource={activeSpace}>
            <button
              type="button"
              onClick={() => openEditProjectModal(activeSpace)}
              className="inline-flex h-8 items-center gap-1.5 rounded border border-[#38414A] bg-[#22272B] px-2.5 text-[12px] font-semibold text-[#DEE4EA] hover:bg-[#282E33] transition-colors"
              title="Edit project settings"
            >
              <Pencil className="h-3.5 w-3.5 text-[#579DFF]" />
              <span className="hidden sm:inline">Edit Project</span>
            </button>
          </PermissionGuard>

          <button
            type="button"
            onClick={handleShare}
            className="flex h-8 w-8 items-center justify-center rounded text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA] transition-colors"
            title="Share space link"
            aria-label="Share"
          >
            <Share2 className="h-4 w-4" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setAutoOpen((v) => !v)}
              className={`flex h-8 w-8 items-center justify-center rounded transition-colors ${
                autoOpen
                  ? "bg-[#1C2B41] text-[#579DFF]"
                  : "text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA]"
              }`}
              title="Space automations & cadence"
              aria-label="Automation"
            >
              <Zap className="h-4 w-4" />
            </button>
            {autoOpen && (
              <div className="absolute right-0 top-9 z-40 w-72 rounded-lg border border-[#38414A] bg-[#22272B] p-3 shadow-jira-modal">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#DEE4EA]">Space Cadence &amp; Rules</span>
                  <span className="rounded bg-[#1C3329] border border-[#4BCE97]/30 px-1.5 py-0.5 text-[10px] font-bold text-[#4BCE97]">
                    ACTIVE
                  </span>
                </div>
                <div className="space-y-2 text-[12px]">
                  <div className="rounded border border-[#2C333A] bg-[#1D2125] p-2">
                    <div className="font-semibold text-[#DEE4EA]">Key Sequence</div>
                    <div className="text-[11px] text-[#8C9BAB]">
                      Auto-generates {activeSpace.key}-# keys with instant Firestore sync.
                    </div>
                  </div>
                  {activeSpace.cadence && (
                    <div className="rounded border border-[#2C333A] bg-[#1D2125] p-2">
                      <div className="font-semibold text-[#579DFF]">Recurring Cadence</div>
                      <div className="text-[11px] text-[#B6C2CF]">{activeSpace.cadence}</div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            className="flex h-8 w-8 items-center justify-center rounded text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA] transition-colors"
            title={fullscreenMode ? "Exit focus mode" : "Fullscreen board"}
            aria-label="Toggle fullscreen"
          >
            {fullscreenMode ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Services tags */}
      {activeSpace.services && activeSpace.services.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-[#8C9BAB]">Services:</span>
          {activeSpace.services.map((sv) => (
            <span
              key={sv}
              className="rounded bg-[#22272B] border border-[#38414A] px-2 py-0.5 text-[11px] font-medium text-[#B6C2CF]"
            >
              {sv}
            </span>
          ))}
        </div>
      )}

      {/* View Switcher Tabs */}
      <div className="mt-2 flex items-center gap-1 overflow-x-auto">
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-semibold whitespace-nowrap transition-colors ${
                active ? "text-[#579DFF]" : "text-[#8C9BAB] hover:text-[#DEE4EA]"
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
              {active && (
                <span className="absolute inset-x-1 bottom-0 h-[2px] rounded-t bg-[#579DFF]" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

import React, { useMemo, useState } from "react";
import {
  BarChart3,
  ChevronDown,
  ChevronRight,
  Clock,
  Filter,
  FolderKanban,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Star,
  Users,
  X,
} from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { getSpaceStatusDot } from "../common/StatusPill";

function SpaceItemRow({ space, active, openTaskCount, onSelect, onToggleStar }) {
  return (
    <div
      className={`group relative flex items-center rounded transition-colors ${
        active
          ? "bg-[#1C2B41] text-[#579DFF]"
          : "text-[#B6C2CF] hover:bg-[#282E33] hover:text-[#DEE4EA]"
      }`}
    >
      {active && (
        <span className="absolute left-0 top-1 bottom-1 w-[3px] rounded-r bg-[#579DFF]" />
      )}
      <button
        type="button"
        onClick={() => onSelect(space.id)}
        className="flex flex-1 items-center justify-between gap-2 px-2.5 py-1.5 text-left min-w-0"
      >
        <span className="flex items-center gap-2 min-w-0">
          <span className={`h-2 w-2 rounded-full shrink-0 ${getSpaceStatusDot(space.status)}`} />
          <span className="truncate text-[13px] font-medium">{space.name}</span>
        </span>
        {openTaskCount > 0 && (
          <span className="rounded-full bg-[#22272B] border border-[#38414A] px-1.5 py-0.2 text-[10px] font-bold text-[#8C9BAB] tabular-nums shrink-0">
            {openTaskCount}
          </span>
        )}
      </button>
      <button
        type="button"
        onClick={() => onToggleStar(space.id)}
        className={`mr-1 p-1 transition-opacity ${
          space.starred
            ? "text-[#F5CD47] opacity-85"
            : "text-[#8C9BAB] opacity-0 group-hover:opacity-100 hover:text-[#F5CD47]"
        }`}
        title={space.starred ? "Unstar space" : "Star space"}
        aria-label={space.starred ? `Unstar ${space.name}` : `Star ${space.name}`}
      >
        <Star className={`h-3 w-3 ${space.starred ? "fill-current" : ""}`} />
      </button>
    </div>
  );
}

function SidebarContent() {
  const {
    spaces,
    tasks,
    activeSpace,
    globalSection,
    setGlobalSection,
    sidebarSections,
    selectSpace,
    toggleStarSpace,
    setCreateSpaceModalOpen,
    setCustomizeSidebarOpen,
    setMobileSidebarOpen,
  } = useWorkspace();

  const [statusPill, setStatusPill] = useState("All");
  const [inactiveExpanded, setInactiveExpanded] = useState(false);

  const openCounts = useMemo(() => {
    const map = new Map();
    tasks.forEach((t) => {
      if (t.status !== "Done") map.set(t.spaceId, (map.get(t.spaceId) || 0) + 1);
    });
    return map;
  }, [tasks]);

  const sortedSpaces = useMemo(
    () => [...spaces].sort((a, b) => (a.orderIndex ?? 999) - (b.orderIndex ?? 999)),
    [spaces]
  );

  const filteredByPill = useMemo(() => {
    if (statusPill === "All") return sortedSpaces;
    return sortedSpaces.filter((s) => s.status === statusPill);
  }, [sortedSpaces, statusPill]);

  const starredSpaces = useMemo(
    () => filteredByPill.filter((s) => s.starred),
    [filteredByPill]
  );

  const activeProjects = useMemo(
    () => filteredByPill.filter((s) => s.status === "Active"),
    [filteredByPill]
  );

  const inactiveProjects = useMemo(
    () => filteredByPill.filter((s) => s.status !== "Active"),
    [filteredByPill]
  );

  const primaryLinks = [
    { id: "for-you", label: "For you", icon: Sparkles, enabled: sidebarSections.forYou },
    { id: "recent", label: "Recent", icon: Clock, enabled: sidebarSections.recent },
    { id: "starred", label: "Starred", icon: Star, enabled: sidebarSections.starred },
    { id: "dashboards", label: "Dashboards", icon: BarChart3, enabled: sidebarSections.dashboards },
  ].filter((l) => l.enabled);

  const bottomLinks = [
    { id: "filters", label: "Filters", icon: Filter, enabled: sidebarSections.filters },
    { id: "teams", label: "Teams", icon: Users, enabled: sidebarSections.teams },
  ].filter((l) => l.enabled);

  const handleGlobalClick = (id) => {
    setGlobalSection(id);
    setMobileSidebarOpen(false);
  };

  return (
    <div className="flex h-full flex-col bg-[#1D2125] text-[#B6C2CF] select-none">
      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
        {/* Primary Links */}
        {primaryLinks.length > 0 && (
          <div className="space-y-0.5">
            {primaryLinks.map((item) => {
              const active = globalSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleGlobalClick(item.id)}
                  className={`relative flex w-full items-center gap-2.5 rounded px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
                    active
                      ? "bg-[#1C2B41] text-[#579DFF]"
                      : "text-[#B6C2CF] hover:bg-[#282E33] hover:text-[#DEE4EA]"
                  }`}
                >
                  {active && (
                    <span className="absolute left-0 top-1 bottom-1 w-[3px] rounded-r bg-[#579DFF]" />
                  )}
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Spaces Section */}
        <div className="space-y-2 border-t border-[#2C333A] pt-3">
          <div className="flex items-center justify-between px-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8C9BAB]">
              Spaces ({spaces.length})
            </span>
            <button
              type="button"
              onClick={() => setCreateSpaceModalOpen(true)}
              className="flex h-5 w-5 items-center justify-center rounded text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA] transition-colors"
              title="Add client space"
              aria-label="Create space"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          {/* Quick Status Filter Pills */}
          <div className="flex flex-wrap gap-1 px-1.5">
            {["All", "Active", "On Hold", "Stopped", "Site Down"].map((pill) => (
              <button
                key={pill}
                type="button"
                onClick={() => setStatusPill(pill)}
                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold transition-colors ${
                  statusPill === pill
                    ? "bg-[#579DFF] text-[#1D2125]"
                    : "bg-[#22272B] text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA]"
                }`}
              >
                {pill}
              </button>
            ))}
          </div>

          {/* Starred Spaces */}
          {starredSpaces.length > 0 && (
            <div className="space-y-0.5">
              <div className="px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#8C9BAB]/80">
                Starred
              </div>
              {starredSpaces.map((sp) => (
                <SpaceItemRow
                  key={`star-${sp.id}`}
                  space={sp}
                  active={globalSection === "space" && activeSpace?.id === sp.id}
                  openTaskCount={openCounts.get(sp.id) || 0}
                  onSelect={(id) => selectSpace(id, "board")}
                  onToggleStar={toggleStarSpace}
                />
              ))}
            </div>
          )}

          {/* Active Projects */}
          {activeProjects.length > 0 && (
            <div className="space-y-0.5">
              <div className="px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#8C9BAB]/80">
                Active Projects ({activeProjects.length})
              </div>
              {activeProjects.map((sp) => (
                <SpaceItemRow
                  key={`act-${sp.id}`}
                  space={sp}
                  active={globalSection === "space" && activeSpace?.id === sp.id}
                  openTaskCount={openCounts.get(sp.id) || 0}
                  onSelect={(id) => selectSpace(id, "board")}
                  onToggleStar={toggleStarSpace}
                />
              ))}
            </div>
          )}

          {/* On Hold / Stopped / Site Down Collapsible Group */}
          {inactiveProjects.length > 0 && (
            <div className="space-y-0.5">
              <button
                type="button"
                onClick={() => setInactiveExpanded((v) => !v)}
                className="flex w-full items-center gap-1.5 rounded px-2 py-1 text-[11px] font-semibold text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA]"
              >
                {inactiveExpanded || statusPill !== "All" ? (
                  <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                )}
                <span className="truncate">
                  On Hold / Stopped / Issues ({inactiveProjects.length})
                </span>
              </button>

              {(inactiveExpanded || statusPill !== "All") && (
                <div className="space-y-0.5">
                  {inactiveProjects.map((sp) => (
                    <SpaceItemRow
                      key={`inact-${sp.id}`}
                      space={sp}
                      active={globalSection === "space" && activeSpace?.id === sp.id}
                      openTaskCount={openCounts.get(sp.id) || 0}
                      onSelect={(id) => selectSpace(id, "board")}
                      onToggleStar={toggleStarSpace}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Utility Links */}
        {bottomLinks.length > 0 && (
          <div className="border-t border-[#2C333A] pt-3 space-y-0.5">
            {bottomLinks.map((item) => {
              const active = globalSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleGlobalClick(item.id)}
                  className={`relative flex w-full items-center gap-2.5 rounded px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
                    active
                      ? "bg-[#1C2B41] text-[#579DFF]"
                      : "text-[#B6C2CF] hover:bg-[#282E33] hover:text-[#DEE4EA]"
                  }`}
                >
                  {active && (
                    <span className="absolute left-0 top-1 bottom-1 w-[3px] rounded-r bg-[#579DFF]" />
                  )}
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Customize Sidebar Footer */}
      <div className="border-t border-[#2C333A] p-2.5">
        <button
          type="button"
          onClick={() => setCustomizeSidebarOpen(true)}
          className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-[12px] font-medium text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA] transition-colors"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>Customize sidebar</span>
        </button>
      </div>
    </div>
  );
}

export function Sidebar() {
  const { sidebarCollapsed, mobileSidebarOpen, setMobileSidebarOpen } = useWorkspace();

  return (
    <>
      {/* Desktop Collapsible Sidebar (260px) */}
      <aside
        className={`hidden md:block shrink-0 border-r border-[#2C333A] bg-[#1D2125] transition-all duration-200 overflow-hidden ${
          sidebarCollapsed ? "w-0 border-r-0" : "w-[260px]"
        }`}
      >
        <div className="w-[260px] h-full">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-[260px] border-r border-[#2C333A] bg-[#1D2125] shadow-2xl flex flex-col">
            <div className="flex h-12 items-center justify-between border-b border-[#2C333A] px-3">
              <span className="flex items-center gap-2 text-[14px] font-bold text-[#DEE4EA]">
                <FolderKanban className="h-4 w-4 text-[#579DFF]" />
                Work Console
              </span>
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                className="rounded p-1 text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA]"
                aria-label="Close sidebar"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              <SidebarContent />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

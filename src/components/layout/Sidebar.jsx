import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BarChart3,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  Filter,
  FolderKanban,
  Lock,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { can } from "../../utils/permissions";
import { getSpaceStatusDot } from "../common/StatusPill";
import { PermissionGuard } from "../common/PermissionGuard";

function SpaceItemRow({
  space,
  active,
  openTaskCount,
  canEdit,
  canCreate,
  canDelete,
  onSelect,
  onToggleStar,
  onEdit,
  onDuplicate,
  onDelete,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [menuOpen]);

  return (
    <div
      ref={menuRef}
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
          <span className="rounded-full bg-[#22272B] border border-[#38414A] px-1.5 py-0.2 text-[10px] font-bold text-[#8C9BAB] tabular-nums shrink-0 group-hover:hidden">
            {openTaskCount}
          </span>
        )}
      </button>

      <div className="flex items-center pr-1">
        {space.starred && (
          <button
            type="button"
            onClick={() => onToggleStar(space.id)}
            className="p-1 text-[#F5CD47] opacity-85 hover:opacity-100 group-hover:hidden"
            title="Starred space"
            aria-label={`Unstar ${space.name}`}
          >
            <Star className="h-3 w-3 fill-current" />
          </button>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setMenuOpen((v) => !v);
          }}
          className={`rounded p-1 text-[#8C9BAB] hover:bg-[#31383F] hover:text-[#DEE4EA] transition-opacity ${
            menuOpen ? "opacity-100" : "hidden group-hover:inline-flex"
          }`}
          title="Space options"
          aria-label={`Options for ${space.name}`}
        >
          <MoreHorizontal className="h-3.5 w-3.5" />
        </button>
      </div>

      {menuOpen && (
        <div className="absolute right-1 top-8 z-50 w-44 rounded-lg border border-[#38414A] bg-[#22272B] p-1 shadow-jira-modal">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onToggleStar(space.id);
            }}
            className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left text-[12px] text-[#DEE4EA] hover:bg-[#282E33]"
          >
            <Star className={`h-3.5 w-3.5 ${space.starred ? "fill-current text-[#F5CD47]" : ""}`} />
            <span>{space.starred ? "Unstar" : "Star"}</span>
          </button>
          {canEdit && (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onEdit(space);
              }}
              className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left text-[12px] text-[#DEE4EA] hover:bg-[#282E33]"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit Project</span>
            </button>
          )}
          {canCreate && (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onDuplicate(space.id);
              }}
              className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left text-[12px] text-[#DEE4EA] hover:bg-[#282E33]"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Duplicate Project</span>
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onDelete(space);
              }}
              className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left text-[12px] text-[#F87168] hover:bg-[#42221F]/70"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete Project</span>
            </button>
          )}
          {!canEdit && !canDelete && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 text-[10px] text-[#8C9BAB]">
              <Lock className="h-3 w-3" /> View-only access
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SidebarContent() {
  const {
    spaces,
    tasks,
    effectiveUser,
    activeSpace,
    globalSection,
    setGlobalSection,
    sidebarSections,
    selectSpace,
    toggleStarSpace,
    openCreateProjectModal,
    openEditProjectModal,
    duplicateSpace,
    deleteSpace,
    requestConfirm,
    setCustomizeSidebarOpen,
    setMobileSidebarOpen,
  } = useWorkspace();

  const [statusPill, setStatusPill] = useState("All");
  const [spaceQuery, setSpaceQuery] = useState("");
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

  const filteredSpaces = useMemo(() => {
    const q = spaceQuery.trim().toLowerCase();
    return sortedSpaces.filter((s) => {
      if (statusPill === "Hold" && s.status !== "On Hold") return false;
      if (statusPill === "Active" && s.status !== "Active") return false;
      if (statusPill === "Stopped" && s.status !== "Stopped" && s.status !== "Site Down") {
        return false;
      }
      if (q) {
        return (
          s.name?.toLowerCase().includes(q) ||
          s.key?.toLowerCase().includes(q) ||
          s.url?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [sortedSpaces, spaceQuery, statusPill]);

  const starredSpaces = useMemo(
    () => filteredSpaces.filter((s) => s.starred),
    [filteredSpaces]
  );

  const activeProjects = useMemo(
    () => filteredSpaces.filter((s) => s.status === "Active"),
    [filteredSpaces]
  );

  const inactiveProjects = useMemo(
    () => filteredSpaces.filter((s) => s.status !== "Active"),
    [filteredSpaces]
  );

  const primaryLinks = [
    { id: "for-you", label: "For you", icon: Sparkles, enabled: sidebarSections.forYou },
    { id: "recent", label: "Recent", icon: Clock, enabled: sidebarSections.recent },
    { id: "starred", label: "Starred", icon: Star, enabled: sidebarSections.starred },
    {
      id: "dashboards",
      label: "Dashboards",
      icon: BarChart3,
      enabled: sidebarSections.dashboards && can(effectiveUser, "dashboard:view"),
    },
  ].filter((l) => l.enabled);

  const bottomLinks = [
    {
      id: "filters",
      label: "Filters",
      icon: Filter,
      enabled: sidebarSections.filters && can(effectiveUser, "dashboard:view"),
    },
    {
      id: "teams",
      label: "Teams",
      icon: Users,
      enabled: sidebarSections.teams && can(effectiveUser, "teams:view"),
    },
  ].filter((l) => l.enabled);

  const handleGlobalClick = (id) => {
    setGlobalSection(id);
    setMobileSidebarOpen(false);
  };

  const handleConfirmDelete = (space) => {
    requestConfirm({
      title: `Delete "${space.name}"?`,
      message:
        "This permanently removes this Project Space, its tasks, and its docs from Firebase/local storage.",
      confirmLabel: "Delete Project",
      onConfirm: () => deleteSpace(space.id),
    });
  };

  const canCreateProj = can(effectiveUser, "project:create");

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
            <PermissionGuard action="project:create">
              <button
                type="button"
                onClick={openCreateProjectModal}
                className="flex h-5 w-5 items-center justify-center rounded text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA] transition-colors"
                title="Add client space"
                aria-label="Create space"
              >
                <Plus className="h-4 w-4" />
              </button>
            </PermissionGuard>
          </div>

          {spaces.length > 1 && (
            <>
              <div className="relative px-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3 w-3 text-[#8C9BAB]" />
                <input
                  type="text"
                  value={spaceQuery}
                  onChange={(e) => setSpaceQuery(e.target.value)}
                  placeholder="Filter spaces..."
                  className="h-7 w-full rounded border border-[#2C333A] bg-[#161A1D] pl-7 pr-6 text-[12px] text-[#DEE4EA] placeholder:text-[#8C9BAB] focus:border-[#579DFF] focus:outline-none"
                />
                {spaceQuery && (
                  <button
                    type="button"
                    onClick={() => setSpaceQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C9BAB] hover:text-[#DEE4EA]"
                    aria-label="Clear spaces search"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-1 px-1">
                {["All", "Active", "Hold", "Stopped"].map((pill) => (
                  <button
                    key={pill}
                    type="button"
                    onClick={() => setStatusPill(pill)}
                    className={`rounded px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                      statusPill === pill
                        ? "bg-[#579DFF] text-[#1D2125]"
                        : "bg-[#22272B] text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA]"
                    }`}
                  >
                    {pill}
                  </button>
                ))}
              </div>
            </>
          )}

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
                  canEdit={can(effectiveUser, "project:edit", sp)}
                  canCreate={canCreateProj}
                  canDelete={can(effectiveUser, "project:delete", sp)}
                  onSelect={(id) => selectSpace(id, "board")}
                  onToggleStar={toggleStarSpace}
                  onEdit={openEditProjectModal}
                  onDuplicate={duplicateSpace}
                  onDelete={handleConfirmDelete}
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
                  canEdit={can(effectiveUser, "project:edit", sp)}
                  canCreate={canCreateProj}
                  canDelete={can(effectiveUser, "project:delete", sp)}
                  onSelect={(id) => selectSpace(id, "board")}
                  onToggleStar={toggleStarSpace}
                  onEdit={openEditProjectModal}
                  onDuplicate={duplicateSpace}
                  onDelete={handleConfirmDelete}
                />
              ))}
            </div>
          )}

          {/* On Hold / Stopped / Issues */}
          {inactiveProjects.length > 0 && (
            <div className="space-y-0.5">
              <button
                type="button"
                onClick={() => setInactiveExpanded((v) => !v)}
                className="flex w-full items-center gap-1.5 rounded px-2 py-1 text-[11px] font-semibold text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA]"
              >
                {inactiveExpanded || statusPill !== "All" || spaceQuery.trim() ? (
                  <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                )}
                <span className="truncate">
                  On Hold / Stopped / Issues ({inactiveProjects.length})
                </span>
              </button>

              {(inactiveExpanded || statusPill !== "All" || spaceQuery.trim()) && (
                <div className="space-y-0.5">
                  {inactiveProjects.map((sp) => (
                    <SpaceItemRow
                      key={`inact-${sp.id}`}
                      space={sp}
                      active={globalSection === "space" && activeSpace?.id === sp.id}
                      openTaskCount={openCounts.get(sp.id) || 0}
                      canEdit={can(effectiveUser, "project:edit", sp)}
                      canCreate={canCreateProj}
                      canDelete={can(effectiveUser, "project:delete", sp)}
                      onSelect={(id) => selectSpace(id, "board")}
                      onToggleStar={toggleStarSpace}
                      onEdit={openEditProjectModal}
                      onDuplicate={duplicateSpace}
                      onDelete={handleConfirmDelete}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {spaces.length === 0 && (
            <div className="px-2.5 py-3 text-[11px] text-[#8C9BAB]">
              No spaces assigned to your account yet.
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
      <aside
        className={`hidden md:block shrink-0 border-r border-[#2C333A] bg-[#1D2125] transition-all duration-200 overflow-hidden ${
          sidebarCollapsed ? "w-0 border-r-0" : "w-[260px]"
        }`}
      >
        <div className="w-[260px] h-full">
          <SidebarContent />
        </div>
      </aside>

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

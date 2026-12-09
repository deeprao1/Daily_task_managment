import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  Check,
  ChevronDown,
  FolderKanban,
  LayoutGrid,
  PanelLeft,
  Plus,
  Search,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { useToast } from "../../context/ToastContext";
import { Avatar } from "../common/Avatar";
import { PriorityBadge } from "../common/PriorityBadge";
import { getSpaceStatusDot } from "../common/StatusPill";

export function Topbar() {
  const {
    employees,
    spaces,
    tasks,
    currentUser,
    setCurrentUserId,
    sidebarCollapsed,
    setSidebarCollapsed,
    setMobileSidebarOpen,
    openCreateModal,
    setSelectedTaskId,
    selectSpace,
    setGlobalSection,
    setSettingsModalOpen,
    notifications,
    markAllNotificationsRead,
  } = useWorkspace();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [appsOpen, setAppsOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const searchInputRef = useRef(null);
  const searchWrapRef = useRef(null);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  useEffect(() => {
    const handler = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase();
      const isEditing =
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        document.activeElement?.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      } else if (e.key === "/" && !isEditing) {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setAppsOpen(false);
        setNotifOpen(false);
        setUserMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    const onDown = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return {
        tasks: tasks.slice(0, 5),
        spaces: spaces.slice(0, 5),
      };
    }
    return {
      tasks: tasks
        .filter(
          (t) =>
            t.title?.toLowerCase().includes(q) ||
            t.key?.toLowerCase().includes(q) ||
            (t.labels || []).some((l) => l.toLowerCase().includes(q))
        )
        .slice(0, 7),
      spaces: spaces
        .filter(
          (s) =>
            s.name?.toLowerCase().includes(q) ||
            s.key?.toLowerCase().includes(q) ||
            s.url?.toLowerCase().includes(q) ||
            s.niche?.toLowerCase().includes(q)
        )
        .slice(0, 6),
    };
  }, [searchQuery, spaces, tasks]);

  const closeAllMenus = () => {
    setAppsOpen(false);
    setNotifOpen(false);
    setUserMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 flex h-12 shrink-0 items-center justify-between gap-2 border-b border-[#2C333A] bg-[#1D2125] px-3">
      {/* Left: Sidebar Toggle, App Switcher, Brand */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            if (window.innerWidth < 768) {
              setMobileSidebarOpen((v) => !v);
            } else {
              setSidebarCollapsed(!sidebarCollapsed);
            }
          }}
          className="flex h-8 w-8 items-center justify-center rounded text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA] transition-colors"
          title="Toggle sidebar"
          aria-label="Toggle sidebar"
        >
          <PanelLeft className="h-[18px] w-[18px]" />
        </button>

        {/* App Switcher */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              const next = !appsOpen;
              closeAllMenus();
              setAppsOpen(next);
            }}
            className="flex h-8 w-8 items-center justify-center rounded text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA] transition-colors"
            title="Switch view"
            aria-label="App switcher"
          >
            <LayoutGrid className="h-[18px] w-[18px]" />
          </button>

          {appsOpen && (
            <div className="absolute left-0 top-10 z-50 w-60 rounded-lg border border-[#38414A] bg-[#22272B] p-2 shadow-jira-modal">
              <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-[#8C9BAB]">
                Agency Console
              </div>
              <button
                type="button"
                onClick={() => {
                  setGlobalSection("dashboards");
                  setAppsOpen(false);
                }}
                className="mt-1 flex w-full items-center gap-2.5 rounded px-2.5 py-2 text-left text-[13px] font-medium text-[#DEE4EA] hover:bg-[#282E33]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded bg-[#4BCE97] text-[#1D2125]">
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
                <span>Master Agency Dashboard</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setGlobalSection("space");
                  setAppsOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded px-2.5 py-2 text-left text-[13px] font-medium text-[#DEE4EA] hover:bg-[#282E33]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded bg-[#579DFF] text-[#1D2125]">
                  <FolderKanban className="h-3.5 w-3.5" />
                </span>
                <span>Active Space Board</span>
              </button>
            </div>
          )}
        </div>

        {/* Brand */}
        <button
          type="button"
          onClick={() => setGlobalSection("dashboards")}
          className="flex items-center gap-2 rounded px-1.5 py-1 hover:bg-[#282E33] transition-colors"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded bg-[#579DFF] text-[#1D2125] font-extrabold text-xs shadow-sm">
            W
          </span>
          <span className="hidden sm:inline text-[14px] font-bold tracking-tight text-[#DEE4EA]">
            Work Console
          </span>
        </button>
      </div>

      {/* Center: Global Search + Create */}
      <div className="flex flex-1 items-center justify-center gap-2 max-w-2xl px-1">
        <div ref={searchWrapRef} className="relative flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8C9BAB]" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            placeholder="Search tasks, clients, domains, or keys..."
            className="h-8 w-full rounded border border-[#38414A] bg-[#22272B] pl-8 pr-16 text-[13px] text-[#DEE4EA] placeholder:text-[#8C9BAB] focus:border-[#579DFF] focus:outline-none transition-colors"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#8C9BAB] hover:text-[#DEE4EA]"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 hidden sm:inline-flex items-center gap-1 rounded border border-[#38414A] bg-[#1D2125] px-1.5 py-0.5 font-mono text-[10px] text-[#8C9BAB]">
              Ctrl K
            </span>
          )}

          {searchOpen && (
            <div className="absolute left-0 right-0 top-9 z-50 max-h-[420px] overflow-y-auto rounded-lg border border-[#38414A] bg-[#22272B] p-2 shadow-jira-modal">
              {searchResults.spaces.length > 0 && (
                <>
                  <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-[#8C9BAB]">
                    Client Spaces
                  </div>
                  {searchResults.spaces.map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => {
                        selectSpace(sp.id, "board");
                        setSearchOpen(false);
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded px-2.5 py-1.5 text-left hover:bg-[#282E33] transition-colors"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`h-2 w-2 rounded-full shrink-0 ${getSpaceStatusDot(sp.status)}`} />
                        <span className="font-mono text-[11px] font-bold text-[#579DFF]">{sp.key}</span>
                        <span className="text-[13px] font-medium text-[#DEE4EA] truncate">{sp.name}</span>
                      </div>
                      <span className="text-[11px] text-[#8C9BAB] truncate">{sp.url || sp.status}</span>
                    </button>
                  ))}
                </>
              )}

              <div className="mt-1.5 border-t border-[#2C333A] px-2 pt-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-[#8C9BAB]">
                {searchQuery.trim() ? "Matching Work Items" : "Recent Work Items"}
              </div>
              {searchResults.tasks.length === 0 ? (
                <div className="px-2.5 py-3 text-xs text-[#8C9BAB]">No matching tasks found.</div>
              ) : (
                searchResults.tasks.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      selectSpace(t.spaceId);
                      setSelectedTaskId(t.id);
                      setSearchOpen(false);
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded px-2.5 py-2 text-left hover:bg-[#282E33] transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PriorityBadge priority={t.priority} />
                      <span className="font-mono text-[11px] font-semibold text-[#8C9BAB] shrink-0 tabular-nums">
                        {t.key}
                      </span>
                      <span className="truncate text-[13px] font-medium text-[#DEE4EA]">
                        {t.title}
                      </span>
                    </div>
                    <span className="rounded bg-[#1D2125] border border-[#38414A] px-1.5 py-0.5 text-[10px] font-semibold text-[#8C9BAB] shrink-0">
                      {t.status}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => openCreateModal({})}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded bg-[#579DFF] px-3 text-[13px] font-semibold text-[#1D2125] hover:bg-[#85B8FF] active:scale-[0.98] transition-all"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span className="hidden sm:inline">Create</span>
        </button>
      </div>

      {/* Right: Notifications, Settings, User Avatar */}
      <div className="flex items-center gap-1 shrink-0">
        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              const next = !notifOpen;
              closeAllMenus();
              setNotifOpen(next);
            }}
            className="relative flex h-8 w-8 items-center justify-center rounded text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA] transition-colors"
            title="Reminders & notifications"
            aria-label="Notifications"
          >
            <Bell className="h-[18px] w-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#E34935] px-1 text-[10px] font-bold text-white tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-10 z-50 w-80 rounded-lg border border-[#38414A] bg-[#22272B] shadow-jira-modal">
              <div className="flex items-center justify-between border-b border-[#2C333A] px-3.5 py-2.5">
                <span className="text-[13px] font-bold text-[#DEE4EA]">
                  Cadence &amp; Reminders
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#579DFF] hover:text-[#85B8FF]"
                  >
                    <Check className="h-3 w-3" /> Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-[#2C333A]">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-xs text-[#8C9BAB]">All caught up.</div>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        if (n.spaceId) selectSpace(n.spaceId, "board");
                        if (n.taskId) setSelectedTaskId(n.taskId);
                        setNotifOpen(false);
                      }}
                      className={`flex w-full flex-col gap-0.5 px-3.5 py-2.5 text-left hover:bg-[#282E33] ${
                        !n.read ? "bg-[#1C2B41]/35" : ""
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[12px] font-semibold truncate ${
                            n.type === "danger"
                              ? "text-[#F87168]"
                              : n.type === "warning"
                              ? "text-[#F5CD47]"
                              : n.type === "cadence"
                              ? "text-[#579DFF]"
                              : "text-[#DEE4EA]"
                          }`}
                        >
                          {n.title}
                        </span>
                        <span className="text-[10px] text-[#8C9BAB] shrink-0">{n.time}</span>
                      </div>
                      <span className="text-[11px] text-[#8C9BAB] line-clamp-2">{n.detail}</span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Settings */}
        <button
          type="button"
          onClick={() => {
            closeAllMenus();
            setSettingsModalOpen(true);
          }}
          className="flex h-8 w-8 items-center justify-center rounded text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA] transition-colors"
          title="Workspace settings"
          aria-label="Settings"
        >
          <Settings className="h-[18px] w-[18px]" />
        </button>

        {/* User Avatar Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              const next = !userMenuOpen;
              closeAllMenus();
              setUserMenuOpen(next);
            }}
            className="flex items-center gap-1 rounded-full p-0.5 hover:bg-[#282E33] transition-colors"
            title={currentUser?.name || "Switch user"}
            aria-label="User menu"
          >
            <Avatar user={currentUser} size="md" />
            <ChevronDown className="h-3.5 w-3.5 text-[#8C9BAB] hidden sm:block mr-0.5" />
          </button>

          {userMenuOpen && (
            <div className="absolute right-0 top-10 z-50 w-64 rounded-lg border border-[#38414A] bg-[#22272B] p-2 shadow-jira-modal">
              <div className="border-b border-[#2C333A] px-2.5 py-2 mb-1.5">
                <div className="text-[13px] font-bold text-[#DEE4EA]">{currentUser?.name}</div>
                <div className="text-[11px] text-[#8C9BAB]">{currentUser?.role}</div>
              </div>
              <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#8C9BAB]">
                Switch Active Account
              </div>
              <div className="max-h-56 overflow-y-auto space-y-0.5">
                {employees.map((emp) => {
                  const active = emp.id === currentUser?.id;
                  return (
                    <button
                      key={emp.id}
                      type="button"
                      onClick={() => {
                        setCurrentUserId(emp.id);
                        setUserMenuOpen(false);
                        showToast(`Switched active user to ${emp.name}`, "info");
                      }}
                      className={`flex w-full items-center justify-between gap-2 rounded px-2 py-1.5 text-left text-[12px] transition-colors ${
                        active ? "bg-[#1C2B41] text-[#579DFF]" : "text-[#B6C2CF] hover:bg-[#282E33]"
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <Avatar user={emp} size="xs" />
                        <span className="truncate font-medium">{emp.name}</span>
                        {emp.isAdmin && (
                          <span className="rounded bg-[#1C2B41] border border-[#579DFF]/30 px-1 py-0.2 text-[9px] font-bold uppercase text-[#579DFF] shrink-0">
                            Admin
                          </span>
                        )}
                      </span>
                      {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

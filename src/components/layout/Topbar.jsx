import React, { useMemo, useState } from "react";
import {
  Bell,
  Check,
  ChevronDown,
  Eye,
  FolderKanban,
  LayoutGrid,
  LogOut,
  PanelLeft,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { can, getUserRole, ROLES } from "../../utils/permissions";
import { Avatar } from "../common/Avatar";
import { PermissionGuard } from "../common/PermissionGuard";

export function Topbar() {
  const {
    actualUser,
    effectiveUser,
    activeSpace,
    previewRole,
    setPreviewRole,
    logout,
    sidebarCollapsed,
    setSidebarCollapsed,
    setMobileSidebarOpen,
    openCreateModal,
    setSelectedTaskId,
    selectSpace,
    setGlobalSection,
    setGlobalSearchOpen,
    setSettingsModalOpen,
    notifications,
    markAllNotificationsRead,
  } = useWorkspace();

  const [appsOpen, setAppsOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const isActualSuperAdmin = getUserRole(actualUser) === "Super Admin";
  const effectiveRole = getUserRole(effectiveUser);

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
              <PermissionGuard action="dashboard:view">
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
              </PermissionGuard>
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
          onClick={() =>
            setGlobalSection(can(effectiveUser, "dashboard:view") ? "dashboards" : "space")
          }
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
        <button
          type="button"
          onClick={() => {
            closeAllMenus();
            setGlobalSearchOpen(true);
          }}
          className="relative flex h-8 flex-1 items-center justify-between rounded border border-[#38414A] bg-[#22272B] px-3 text-left text-[13px] text-[#8C9BAB] hover:border-[#579DFF] hover:bg-[#282E33] transition-colors"
        >
          <span className="flex items-center gap-2 min-w-0">
            <Search className="h-4 w-4 text-[#8C9BAB] shrink-0" />
            <span className="truncate">Search tasks, clients, domains, docs, or keys...</span>
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 rounded border border-[#38414A] bg-[#1D2125] px-1.5 py-0.5 font-mono text-[10px] text-[#8C9BAB] shrink-0">
            Ctrl K
          </span>
        </button>

        <PermissionGuard action="task:create" resource={activeSpace}>
          <button
            type="button"
            onClick={() => {
              closeAllMenus();
              openCreateModal({});
            }}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded bg-[#579DFF] px-3 text-[13px] font-semibold text-[#1D2125] hover:bg-[#85B8FF] active:scale-[0.98] transition-all"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span className="hidden sm:inline">Create</span>
          </button>
        </PermissionGuard>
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

        {/* Settings (Super Admin Only) */}
        <PermissionGuard action="settings:view">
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
        </PermissionGuard>

        {/* User Avatar Dropdown + Preview as Role + Sign Out */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              const next = !userMenuOpen;
              closeAllMenus();
              setUserMenuOpen(next);
            }}
            className="flex items-center gap-1.5 rounded-full p-0.5 pr-1.5 hover:bg-[#282E33] transition-colors"
            title={`${effectiveUser?.name} (${effectiveRole})`}
            aria-label="User menu"
          >
            <Avatar user={effectiveUser} size="md" />
            <span className="hidden md:inline text-[11px] font-semibold text-[#B6C2CF]">
              {effectiveRole}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-[#8C9BAB] hidden sm:block" />
          </button>

          {userMenuOpen && (
            <div className="absolute right-0 top-10 z-50 w-64 rounded-lg border border-[#38414A] bg-[#22272B] p-2 shadow-jira-modal space-y-2">
              <div className="border-b border-[#2C333A] px-2.5 py-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-bold text-[#DEE4EA] truncate">
                    {actualUser?.name}
                  </span>
                  <span className="rounded bg-[#1C2B41] border border-[#579DFF]/30 px-1.5 py-0.2 text-[9px] font-bold uppercase text-[#579DFF] shrink-0">
                    {getUserRole(actualUser)}
                  </span>
                </div>
                <div className="text-[11px] text-[#8C9BAB] truncate">{actualUser?.email}</div>
              </div>

              {isActualSuperAdmin && (
                <div className="space-y-1 px-1">
                  <div className="flex items-center gap-1.5 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#8C9BAB]">
                    <Eye className="h-3 w-3 text-[#579DFF]" />
                    <span>Preview as Role</span>
                  </div>
                  {ROLES.map((r) => {
                    const active = effectiveRole === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => {
                          setPreviewRole(r === "Super Admin" ? null : r);
                          setUserMenuOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-[12px] transition-colors ${
                          active
                            ? "bg-[#1C2B41] text-[#579DFF] font-semibold"
                            : "text-[#B6C2CF] hover:bg-[#282E33]"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          <span>{r}</span>
                        </span>
                        {active && <Check className="h-3.5 w-3.5" />}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="border-t border-[#2C333A] pt-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    logout();
                  }}
                  className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left text-[12px] font-semibold text-[#F87168] hover:bg-[#42221F]/60 transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out / Switch Account</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

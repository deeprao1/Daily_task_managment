import React from "react";
import { Eye, Loader2, X } from "lucide-react";
import { ToastProvider } from "./context/ToastContext";
import { useWorkspace, WorkspaceProvider } from "./context/WorkspaceContext";
import { LoginScreen } from "./components/auth/LoginScreen";
import { Topbar } from "./components/layout/Topbar";
import { Sidebar } from "./components/layout/Sidebar";
import { ProjectHeader } from "./components/layout/ProjectHeader";
import { GlobalSearchModal } from "./components/layout/GlobalSearchModal";
import { ProjectFormModal } from "./components/layout/ProjectFormModal";
import { SettingsModal } from "./components/layout/SettingsModal";
import { ConfirmModal } from "./components/layout/ConfirmModal";
import { MasterDashboard } from "./components/dashboard/MasterDashboard";
import { ForYouView } from "./components/dashboard/ForYouView";
import { GlobalFiltersView } from "./components/dashboard/GlobalFiltersView";
import { TeamsView } from "./components/dashboard/TeamsView";
import { RecentStarredView } from "./components/dashboard/RecentStarredView";
import { KanbanBoard } from "./components/board/KanbanBoard";
import { ListView } from "./components/views/ListView";
import { SummaryView } from "./components/views/SummaryView";
import { TimelineView } from "./components/views/TimelineView";
import { FormsView } from "./components/views/FormsView";
import { DocsView } from "./components/views/DocsView";
import { TaskDetailModal } from "./components/task/TaskDetailModal";
import {
  CreateTaskModal,
  CustomizeSidebarModal,
} from "./components/task/CreateTaskModal";
import { can } from "./utils/permissions";

function WorkspaceShell() {
  const {
    loading,
    actualUser,
    effectiveUser,
    previewRole,
    setPreviewRole,
    globalSection,
    activeTab,
    fullscreenMode,
  } = useWorkspace();

  if (loading) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center gap-3 bg-[#1D2125] text-[#B6C2CF]">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#579DFF] text-[#1D2125] shadow-lg">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
        <div className="text-[13px] font-semibold text-[#DEE4EA]">
          Syncing Work Console...
        </div>
      </div>
    );
  }

  if (!actualUser) {
    return <LoginScreen />;
  }

  let viewContent = null;
  if (globalSection === "dashboards" && can(effectiveUser, "dashboard:view")) {
    viewContent = <MasterDashboard />;
  } else if (globalSection === "for-you") {
    viewContent = <ForYouView />;
  } else if (globalSection === "recent") {
    viewContent = <RecentStarredView mode="recent" />;
  } else if (globalSection === "starred") {
    viewContent = <RecentStarredView mode="starred" />;
  } else if (globalSection === "filters" && can(effectiveUser, "dashboard:view")) {
    viewContent = <GlobalFiltersView />;
  } else if (globalSection === "teams" && can(effectiveUser, "teams:view")) {
    viewContent = <TeamsView />;
  } else {
    if (activeTab === "list") viewContent = <ListView />;
    else if (activeTab === "summary") viewContent = <SummaryView />;
    else if (activeTab === "timeline") viewContent = <TimelineView />;
    else if (activeTab === "forms") viewContent = <FormsView />;
    else if (activeTab === "docs") viewContent = <DocsView />;
    else viewContent = <KanbanBoard />;
  }

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-[#1D2125] text-[#B6C2CF]">
      {previewRole && (
        <div className="flex h-9 shrink-0 items-center justify-between gap-3 border-b border-[#579DFF]/40 bg-[#1C2B41] px-4 text-[12px] text-[#DEE4EA]">
          <div className="flex items-center gap-2 font-semibold">
            <Eye className="h-4 w-4 text-[#579DFF]" />
            <span>
              Viewing as <strong className="text-[#579DFF]">{previewRole}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setPreviewRole(null)}
            className="inline-flex items-center gap-1 rounded bg-[#579DFF] px-2.5 py-1 text-[11px] font-bold text-[#1D2125] hover:bg-[#85B8FF]"
          >
            <X className="h-3 w-3" /> Exit Preview
          </button>
        </div>
      )}

      {!fullscreenMode && <Topbar />}

      <div className="flex flex-1 min-h-0 overflow-hidden">
        {!fullscreenMode && <Sidebar />}

        <main className="flex flex-1 flex-col min-w-0 min-h-0 bg-[#1D2125] overflow-hidden">
          {(globalSection === "space" ||
            (globalSection === "dashboards" && !can(effectiveUser, "dashboard:view"))) && (
            <ProjectHeader />
          )}
          {viewContent}
        </main>
      </div>

      {/* Modals & Drawers */}
      <GlobalSearchModal />
      <TaskDetailModal />
      <CreateTaskModal />
      <ProjectFormModal />
      <SettingsModal />
      <CustomizeSidebarModal />
      <ConfirmModal />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <WorkspaceProvider>
        <WorkspaceShell />
      </WorkspaceProvider>
    </ToastProvider>
  );
}

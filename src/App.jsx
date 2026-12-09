import React from "react";
import { Loader2 } from "lucide-react";
import { ToastProvider } from "./context/ToastContext";
import { useWorkspace, WorkspaceProvider } from "./context/WorkspaceContext";
import { Topbar } from "./components/layout/Topbar";
import { Sidebar } from "./components/layout/Sidebar";
import { ProjectHeader } from "./components/layout/ProjectHeader";
import { MasterDashboard } from "./components/dashboard/MasterDashboard";
import { KanbanBoard } from "./components/board/KanbanBoard";
import { ListView } from "./components/views/ListView";
import { SummaryView } from "./components/views/SummaryView";
import { TimelineView } from "./components/views/TimelineView";
import { FormsView } from "./components/views/FormsView";
import { DocsView } from "./components/views/DocsView";
import { GlobalHubViews } from "./components/views/GlobalHubViews";
import { TaskDetailModal } from "./components/task/TaskDetailModal";
import {
  CreateSpaceModal,
  CreateTaskModal,
  CustomizeSidebarModal,
  SettingsModal,
} from "./components/task/CreateTaskModal";

function WorkspaceShell() {
  const { loading, globalSection, activeTab, fullscreenMode } = useWorkspace();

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

  let viewContent = null;
  if (globalSection === "dashboards") {
    viewContent = <MasterDashboard />;
  } else if (globalSection !== "space") {
    viewContent = <GlobalHubViews />;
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
      {!fullscreenMode && <Topbar />}

      <div className="flex flex-1 min-h-0 overflow-hidden">
        {!fullscreenMode && <Sidebar />}

        <main className="flex flex-1 flex-col min-w-0 min-h-0 bg-[#1D2125] overflow-hidden">
          {globalSection === "space" && <ProjectHeader />}
          {viewContent}
        </main>
      </div>

      {/* Modals & Drawers */}
      <TaskDetailModal />
      <CreateTaskModal />
      <CreateSpaceModal />
      <SettingsModal />
      <CustomizeSidebarModal />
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

import React, { useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { ChevronDown, ChevronRight, Plus, X } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { PRIORITIES } from "../../services/storageService";
import { can } from "../../utils/permissions";
import { BoardToolbar } from "./BoardToolbar";
import { KanbanColumn } from "./KanbanColumn";
import { TaskCard } from "./TaskCard";

export function KanbanBoard() {
  const {
    activeSpace,
    filteredSpaceTasks,
    employees,
    effectiveUser,
    compactView,
    groupBy,
    setSelectedTaskId,
    createTask,
    moveTask,
    updateTask,
    addSpaceColumn,
    renameSpaceColumn,
    deleteSpaceColumn,
    requestConfirm,
  } = useWorkspace();

  const canCreateTask = can(effectiveUser, "task:create", activeSpace);
  const canManageColumns = can(effectiveUser, "column:manage");

  const [activeDragId, setActiveDragId] = useState(null);
  const [addingColumn, setAddingColumn] = useState(false);
  const [newColTitle, setNewColTitle] = useState("");
  const [collapsedSwimlanes, setCollapsedSwimlanes] = useState({});

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const columns = activeSpace?.columns || [];
  const employeesMap = useMemo(() => new Map(employees.map((e) => [e.id, e])), [employees]);
  const epicsMap = useMemo(
    () => new Map((activeSpace?.epics || []).map((ep) => [ep.id, ep])),
    [activeSpace]
  );

  const activeDragTask = useMemo(
    () => filteredSpaceTasks.find((t) => t.id === activeDragId) || null,
    [activeDragId, filteredSpaceTasks]
  );

  const swimlanes = useMemo(() => {
    if (groupBy === "none") {
      return [{ id: "all", label: null, tasks: filteredSpaceTasks, extraDefaults: {} }];
    }
    if (groupBy === "assignee") {
      const lanes = employees.map((emp) => ({
        id: emp.id,
        label: emp.name,
        tasks: filteredSpaceTasks.filter((t) => t.assigneeId === emp.id),
        extraDefaults: { assigneeId: emp.id },
      }));
      const unassigned = filteredSpaceTasks.filter((t) => !t.assigneeId);
      if (unassigned.length > 0 || lanes.length === 0) {
        lanes.push({
          id: "unassigned",
          label: "Unassigned",
          tasks: unassigned,
          extraDefaults: { assigneeId: "" },
        });
      }
      return lanes;
    }
    if (groupBy === "priority") {
      return PRIORITIES.map((p) => ({
        id: p,
        label: `${p} Priority`,
        tasks: filteredSpaceTasks.filter((t) => t.priority === p),
        extraDefaults: { priority: p },
      }));
    }
    if (groupBy === "epic") {
      const epics = activeSpace?.epics || [];
      const lanes = epics.map((ep) => ({
        id: ep.id,
        label: ep.name,
        tasks: filteredSpaceTasks.filter((t) => t.epicId === ep.id),
        extraDefaults: { epicId: ep.id },
      }));
      lanes.push({
        id: "no-epic",
        label: "No Epic",
        tasks: filteredSpaceTasks.filter((t) => !t.epicId),
        extraDefaults: { epicId: "" },
      });
      return lanes;
    }
    return [{ id: "all", label: null, tasks: filteredSpaceTasks, extraDefaults: {} }];
  }, [activeSpace, employees, filteredSpaceTasks, groupBy]);

  const handleDragEnd = async ({ active, over }) => {
    setActiveDragId(null);
    if (!over) return;

    const draggedId = active.id;
    const draggedTask = filteredSpaceTasks.find((t) => t.id === draggedId);
    if (!draggedTask) return;

    const overData = over.data?.current;
    let targetStatus = draggedTask.status;
    let targetIndex = null;
    let extraPatch = null;

    if (overData?.type === "column") {
      targetStatus = overData.columnId;
      extraPatch = overData.extraDefaults || null;
    } else if (overData?.type === "task") {
      const overTask = overData.task;
      targetStatus = overTask.status;
      const colTasks = filteredSpaceTasks
        .filter((t) => t.status === targetStatus && t.id !== draggedId)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      const idx = colTasks.findIndex((t) => t.id === overTask.id);
      targetIndex = idx >= 0 ? idx : colTasks.length;
    }

    if (extraPatch && Object.keys(extraPatch).length > 0) {
      await updateTask(draggedId, extraPatch);
    }
    await moveTask(draggedId, targetStatus, targetIndex);
  };

  const handleAddColumnSubmit = async (e) => {
    e.preventDefault();
    if (!newColTitle.trim() || !activeSpace) {
      setAddingColumn(false);
      return;
    }
    await addSpaceColumn(activeSpace.id, newColTitle);
    setNewColTitle("");
    setAddingColumn(false);
  };

  const handleDeleteColumn = (column, taskCount) => {
    if (!activeSpace) return;
    if (taskCount === 0) {
      deleteSpaceColumn(activeSpace.id, column.id);
      return;
    }
    requestConfirm({
      title: `Delete column "${column.title}"?`,
      message: `This column currently holds ${taskCount} task(s). Deleting it will automatically move those tasks to the first remaining column.`,
      confirmLabel: "Delete Column",
      onConfirm: () => deleteSpaceColumn(activeSpace.id, column.id),
    });
  };

  return (
    <div className="flex flex-1 flex-col min-h-0">
      <BoardToolbar />

      <div className="flex-1 overflow-x-auto overflow-y-auto px-4 sm:px-6 py-4">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={({ active }) => setActiveDragId(active.id)}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveDragId(null)}
        >
          <div className="space-y-6">
            {swimlanes.map((lane) => {
              const collapsed = collapsedSwimlanes[lane.id];
              return (
                <div key={lane.id} className="space-y-2.5">
                  {lane.label && (
                    <button
                      type="button"
                      onClick={() =>
                        setCollapsedSwimlanes((prev) => ({
                          ...prev,
                          [lane.id]: !prev[lane.id],
                        }))
                      }
                      className="flex items-center gap-2 rounded px-2 py-1 text-[13px] font-bold text-[#DEE4EA] hover:bg-[#282E33] transition-colors"
                    >
                      {collapsed ? (
                        <ChevronRight className="h-4 w-4 text-[#8C9BAB]" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-[#8C9BAB]" />
                      )}
                      <span>{lane.label}</span>
                      <span className="rounded-full bg-[#22272B] border border-[#38414A] px-2 py-0.2 text-[11px] font-semibold text-[#8C9BAB] tabular-nums">
                        {lane.tasks.length}
                      </span>
                    </button>
                  )}

                  {!collapsed && (
                    <div className="flex items-start gap-3 pb-2 min-w-max">
                      {columns.map((col) => {
                        const colTasks = lane.tasks.filter((t) => t.status === col.id);
                        return (
                          <KanbanColumn
                            key={`${lane.id}-${col.id}`}
                            column={col}
                            droppableId={`${lane.id}::${col.id}`}
                            tasks={colTasks}
                            employeesMap={employeesMap}
                            epicsMap={epicsMap}
                            compact={compactView}
                            canCreateTask={canCreateTask}
                            canManageColumns={canManageColumns}
                            canDelete={columns.length > 1}
                            canDragTask={(t) => can(effectiveUser, "board:drag", t)}
                            onOpenTask={(id) => setSelectedTaskId(id)}
                            onInlineCreate={(payload) =>
                              createTask({ spaceId: activeSpace?.id, ...payload })
                            }
                            onRenameColumn={(colId, newTitle) =>
                              renameSpaceColumn(activeSpace.id, colId, newTitle)
                            }
                            onDeleteColumn={handleDeleteColumn}
                            extraDefaults={lane.extraDefaults}
                          />
                        );
                      })}

                      {lane.id === swimlanes[0].id && canManageColumns && (
                        <div className="w-[260px] shrink-0">
                          {addingColumn ? (
                            <form
                              onSubmit={handleAddColumnSubmit}
                              className="rounded-lg border border-[#579DFF] bg-[#161A1D] p-3 space-y-2"
                            >
                              <input
                                type="text"
                                autoFocus
                                value={newColTitle}
                                onChange={(e) => setNewColTitle(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Escape") {
                                    setAddingColumn(false);
                                    setNewColTitle("");
                                  }
                                }}
                                placeholder="Column name (e.g., QA)"
                                className="h-8 w-full rounded border border-[#38414A] bg-[#22272B] px-2.5 text-[13px] text-[#DEE4EA] placeholder:text-[#8C9BAB] focus:border-[#579DFF] focus:outline-none"
                              />
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAddingColumn(false);
                                    setNewColTitle("");
                                  }}
                                  className="rounded p-1 text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA]"
                                  aria-label="Cancel column"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                                <button
                                  type="submit"
                                  className="rounded bg-[#579DFF] px-3 py-1 text-xs font-bold text-[#1D2125] hover:bg-[#85B8FF]"
                                >
                                  Add Column
                                </button>
                              </div>
                            </form>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setAddingColumn(true)}
                              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#2C333A] bg-[#161A1D] text-[#8C9BAB] hover:border-[#38414A] hover:bg-[#22272B] hover:text-[#DEE4EA] transition-colors"
                              title="Add column"
                              aria-label="Add column"
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <DragOverlay>
            {activeDragTask ? (
              <div className="w-[264px]">
                <TaskCard
                  task={activeDragTask}
                  assignee={employeesMap.get(activeDragTask.assigneeId)}
                  epic={epicsMap.get(activeDragTask.epicId)}
                  compact={compactView}
                  isDraggingOverlay
                />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
}

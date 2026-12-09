import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { useToast } from "../../context/ToastContext";
import { PRIORITIES, TEAMS, todayISO } from "../../services/storageService";

export function CreateTaskModal() {
  const {
    createModalState,
    closeCreateModal,
    spaces,
    activeSpace,
    employees,
    customLabels,
    currentUser,
    createTask,
    selectSpace,
  } = useWorkspace();
  const { showToast } = useToast();

  const [spaceId, setSpaceId] = useState(activeSpace?.id || "");
  const [status, setStatus] = useState("To Do");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [assigneeId, setAssigneeId] = useState("");
  const [epicId, setEpicId] = useState("");
  const [startDate, setStartDate] = useState(todayISO());
  const [dueDate, setDueDate] = useState("");
  const [team, setTeam] = useState("");
  const [labels, setLabels] = useState([]);

  useEffect(() => {
    if (createModalState.open) {
      const d = createModalState.defaults || {};
      setSpaceId(d.spaceId || activeSpace?.id || spaces[0]?.id || "");
      setStatus(d.status || "To Do");
      setTitle(d.title || "");
      setDescription(d.description || "");
      setPriority(d.priority || "Medium");
      setAssigneeId(d.assigneeId ?? "");
      setEpicId(d.epicId || "");
      setStartDate(d.startDate || todayISO());
      setDueDate(d.dueDate || "");
      setTeam(d.team || currentUser?.team || "");
      setLabels(d.labels || []);
    }
  }, [activeSpace?.id, createModalState, currentUser?.team, spaces]);

  if (!createModalState.open) return null;

  const targetSpace = spaces.find((s) => s.id === spaceId) || activeSpace;
  const columns = targetSpace?.columns || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast("Summary is required", "error");
      return;
    }
    const created = await createTask({
      spaceId: targetSpace?.id,
      status,
      title: title.trim(),
      description,
      priority,
      assigneeId,
      epicId,
      startDate,
      dueDate,
      team,
      labels,
    });
    if (created) {
      selectSpace(created.spaceId);
      showToast(`Created ${created.key}`);
      closeCreateModal();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3">
      <div className="fixed inset-0 bg-black/75 backdrop-blur-xs" onClick={closeCreateModal} />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-xl rounded-lg border border-[#38414A] bg-[#22272B] shadow-jira-modal overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-[#2C333A] bg-[#1D2125] px-5 py-3.5">
          <h2 className="text-[15px] font-bold text-[#DEE4EA]">Create Work Item</h2>
          <button
            type="button"
            onClick={closeCreateModal}
            className="rounded p-1 text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA]"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[75vh] overflow-y-auto p-5 space-y-4 text-[13px]">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
                Space <span className="text-[#F87168]">*</span>
              </label>
              <select
                value={spaceId}
                onChange={(e) => setSpaceId(e.target.value)}
                className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-2.5 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              >
                {spaces.map((sp) => (
                  <option key={sp.id} value={sp.id}>
                    {sp.name} ({sp.key})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-2.5 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              >
                {columns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
              Summary <span className="text-[#F87168]">*</span>
            </label>
            <input
              type="text"
              autoFocus
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-3 text-[#DEE4EA] placeholder:text-[#8C9BAB] focus:border-[#579DFF] focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add context, links, or acceptance criteria..."
              className="w-full rounded border border-[#38414A] bg-[#1D2125] p-3 text-[#DEE4EA] placeholder:text-[#8C9BAB] focus:border-[#579DFF] focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
                Assignee
              </label>
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-2.5 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              >
                <option value="">Unassigned</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-2.5 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-2.5 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-2.5 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
                Team
              </label>
              <select
                value={team}
                onChange={(e) => setTeam(e.target.value)}
                className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-2.5 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              >
                <option value="">None</option>
                {TEAMS.map((tm) => (
                  <option key={tm} value={tm}>
                    {tm}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">Labels</label>
            <div className="flex flex-wrap gap-1.5">
              {customLabels.map((lbl) => {
                const active = labels.includes(lbl);
                return (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() =>
                      setLabels((prev) =>
                        active ? prev.filter((x) => x !== lbl) : [...prev, lbl]
                      )
                    }
                    className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${
                      active
                        ? "border-[#579DFF] bg-[#1C2B41] text-[#579DFF]"
                        : "border-[#38414A] bg-[#1D2125] text-[#8C9BAB] hover:text-[#DEE4EA]"
                    }`}
                  >
                    {lbl}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#2C333A] bg-[#1D2125] px-5 py-3">
          <button
            type="button"
            onClick={closeCreateModal}
            className="rounded px-3 py-1.5 text-[13px] font-semibold text-[#B6C2CF] hover:bg-[#282E33]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded bg-[#579DFF] px-4 py-1.5 text-[13px] font-bold text-[#1D2125] hover:bg-[#85B8FF]"
          >
            Create
          </button>
        </div>
      </form>
    </div>
  );
}

export function CustomizeSidebarModal() {
  const {
    customizeSidebarOpen,
    setCustomizeSidebarOpen,
    sidebarSections,
    setSidebarSections,
  } = useWorkspace();

  if (!customizeSidebarOpen) return null;

  const items = [
    { key: "forYou", label: "For you" },
    { key: "recent", label: "Recent" },
    { key: "starred", label: "Starred" },
    { key: "dashboards", label: "Dashboards" },
    { key: "filters", label: "Filters" },
    { key: "teams", label: "Teams" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3">
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-xs"
        onClick={() => setCustomizeSidebarOpen(false)}
      />
      <div className="relative z-10 w-full max-w-sm rounded-lg border border-[#38414A] bg-[#22272B] shadow-jira-modal overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#2C333A] bg-[#1D2125] px-4 py-3">
          <h2 className="text-[14px] font-bold text-[#DEE4EA]">Customize Sidebar</h2>
          <button
            type="button"
            onClick={() => setCustomizeSidebarOpen(false)}
            className="rounded p-1 text-[#8C9BAB] hover:bg-[#282E33]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-4 space-y-2 text-[13px]">
          {items.map((item) => (
            <label
              key={item.key}
              className="flex items-center justify-between rounded border border-[#2C333A] bg-[#1D2125] px-3 py-2 cursor-pointer"
            >
              <span className="font-medium text-[#DEE4EA]">{item.label}</span>
              <input
                type="checkbox"
                checked={sidebarSections[item.key]}
                onChange={() =>
                  setSidebarSections((prev) => ({
                    ...prev,
                    [item.key]: !prev[item.key],
                  }))
                }
                className="accent-[#579DFF]"
              />
            </label>
          ))}
        </div>
        <div className="flex justify-end border-t border-[#2C333A] bg-[#1D2125] px-4 py-2.5">
          <button
            type="button"
            onClick={() => setCustomizeSidebarOpen(false)}
            className="rounded bg-[#579DFF] px-3.5 py-1.5 text-[12px] font-bold text-[#1D2125] hover:bg-[#85B8FF]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

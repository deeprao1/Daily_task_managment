import React, { useEffect, useState } from "react";
import { RefreshCw, X } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { useToast } from "../../context/ToastContext";
import {
  DEFAULT_LABELS,
  PRIORITIES,
  SPACE_STATUSES,
  TEAMS,
  todayISO,
} from "../../services/storageService";

export function CreateTaskModal() {
  const {
    createModalState,
    closeCreateModal,
    spaces,
    activeSpace,
    employees,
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
      startDate: todayISO(),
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
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-2.5 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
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
              {DEFAULT_LABELS.map((lbl) => {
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

const SPACE_COLORS = [
  "bg-[#579DFF]",
  "bg-emerald-500",
  "bg-violet-500",
  "bg-amber-500",
  "bg-rose-500",
  "bg-cyan-500",
];

export function CreateSpaceModal() {
  const { createSpaceModalOpen, setCreateSpaceModalOpen, createSpace } = useWorkspace();
  const [name, setName] = useState("");
  const [key, setKey] = useState("");
  const [url, setUrl] = useState("");
  const [niche, setNiche] = useState("");
  const [platform, setPlatform] = useState("Custom HTML");
  const [servicesText, setServicesText] = useState("SEO");
  const [status, setStatus] = useState("Active");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState(SPACE_COLORS[0]);

  if (!createSpaceModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const services = servicesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    await createSpace({ name, key, url, niche, platform, services, status, description, color });
    setName("");
    setKey("");
    setUrl("");
    setNiche("");
    setServicesText("SEO");
    setDescription("");
    setCreateSpaceModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3">
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-xs"
        onClick={() => setCreateSpaceModalOpen(false)}
      />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-lg rounded-lg border border-[#38414A] bg-[#22272B] shadow-jira-modal overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-[#2C333A] bg-[#1D2125] px-5 py-3.5">
          <h2 className="text-[15px] font-bold text-[#DEE4EA]">Create Client Space</h2>
          <button
            type="button"
            onClick={() => setCreateSpaceModalOpen(false)}
            className="rounded p-1 text-[#8C9BAB] hover:bg-[#282E33]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[75vh] overflow-y-auto p-5 space-y-3.5 text-[13px]">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2 space-y-1">
              <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
                Client / Space Name <span className="text-[#F87168]">*</span>
              </label>
              <input
                type="text"
                autoFocus
                required
                value={name}
                onChange={(e) => {
                  const v = e.target.value;
                  setName(v);
                  if (!key) {
                    setKey(
                      v
                        .replace(/[^a-zA-Z0-9\s]/g, "")
                        .trim()
                        .split(/\s+/)
                        .map((w) => w[0])
                        .join("")
                        .slice(0, 3)
                        .toUpperCase()
                    );
                  }
                }}
                placeholder="e.g., Infique Classes"
                className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-3 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">Key</label>
              <input
                type="text"
                value={key}
                maxLength={5}
                onChange={(e) => setKey(e.target.value.toUpperCase())}
                placeholder="INF"
                className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-3 font-mono uppercase text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
                Domain / URL
              </label>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="example.com"
                className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-3 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
                Niche
              </label>
              <input
                type="text"
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                placeholder="Education / SaaS / E-com"
                className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-3 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
                Platform
              </label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-2.5 text-[#DEE4EA]"
              >
                {["Custom HTML", "Next.js", "WordPress", "React App", "Shopify", "Wix"].map((pl) => (
                  <option key={pl} value={pl}>
                    {pl}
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
                className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-2.5 text-[#DEE4EA]"
              >
                {SPACE_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
              Services (comma separated)
            </label>
            <input
              type="text"
              value={servicesText}
              onChange={(e) => setServicesText(e.target.value)}
              placeholder="SEO, Social, Video, Ads"
              className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-3 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
              Notes / Current Focus
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Initial goals, cadence, or remarks..."
              className="w-full rounded border border-[#38414A] bg-[#1D2125] p-2.5 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
              Accent Color
            </label>
            <div className="flex gap-2">
              {SPACE_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`h-7 w-7 rounded ${c} ${
                    color === c ? "ring-2 ring-white ring-offset-2 ring-offset-[#22272B]" : ""
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-[#2C333A] bg-[#1D2125] px-5 py-3">
          <button
            type="button"
            onClick={() => setCreateSpaceModalOpen(false)}
            className="rounded px-3 py-1.5 text-[13px] font-semibold text-[#B6C2CF] hover:bg-[#282E33]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded bg-[#579DFF] px-4 py-1.5 text-[13px] font-bold text-[#1D2125] hover:bg-[#85B8FF]"
          >
            Create Space
          </button>
        </div>
      </form>
    </div>
  );
}

export function SettingsModal() {
  const {
    settingsModalOpen,
    setSettingsModalOpen,
    settings,
    saveSettings,
    syncDefaultProjects,
  } = useWorkspace();
  const [deadline, setDeadline] = useState(settings.reportDeadline || "18:30");
  const [reminderMessage, setReminderMessage] = useState(settings.reminderMessage || "");
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    setDeadline(settings.reportDeadline || "18:30");
    setReminderMessage(settings.reminderMessage || "");
  }, [settings]);

  if (!settingsModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3">
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-xs"
        onClick={() => setSettingsModalOpen(false)}
      />
      <div className="relative z-10 w-full max-w-md rounded-lg border border-[#38414A] bg-[#22272B] shadow-jira-modal overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#2C333A] bg-[#1D2125] px-5 py-3.5">
          <h2 className="text-[15px] font-bold text-[#DEE4EA]">Workspace Settings</h2>
          <button
            type="button"
            onClick={() => setSettingsModalOpen(false)}
            className="rounded p-1 text-[#8C9BAB] hover:bg-[#282E33]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5 space-y-4 text-[13px]">
          <div className="rounded border border-[#4BCE97]/30 bg-[#1C3329] px-3 py-2 text-[12px] text-[#4BCE97]">
            Firebase Firestore Cloud Sync active (`dailytaskmanagment-7ef10`).
          </div>

          <div className="rounded border border-[#38414A] bg-[#1D2125] p-3 flex items-center justify-between gap-3">
            <div>
              <div className="text-[12px] font-bold text-[#DEE4EA]">
                Sync 21 Default Agency Projects
              </div>
              <div className="text-[11px] text-[#8C9BAB]">
                Merges any missing client Spaces &amp; starter tasks safely.
              </div>
            </div>
            <button
              type="button"
              disabled={syncing}
              onClick={async () => {
                setSyncing(true);
                try {
                  await syncDefaultProjects();
                } finally {
                  setSyncing(false);
                }
              }}
              className="inline-flex shrink-0 items-center gap-1.5 rounded bg-[#282E33] border border-[#38414A] px-2.5 py-1.5 text-[11px] font-bold text-[#DEE4EA] hover:bg-[#31383F]"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-[#579DFF] ${syncing ? "animate-spin" : ""}`} />
              Sync Now
            </button>
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
              Daily Report Cutoff
            </label>
            <input
              type="time"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-3 text-[#DEE4EA]"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
              Reminder Banner Copy
            </label>
            <textarea
              rows={3}
              value={reminderMessage}
              onChange={(e) => setReminderMessage(e.target.value)}
              className="w-full rounded border border-[#38414A] bg-[#1D2125] p-2.5 text-[#DEE4EA]"
            />
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-[#2C333A] bg-[#1D2125] px-5 py-3">
          <button
            type="button"
            onClick={() => setSettingsModalOpen(false)}
            className="rounded px-3 py-1.5 text-[13px] font-semibold text-[#B6C2CF] hover:bg-[#282E33]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={async () => {
              await saveSettings({ reportDeadline: deadline, reminderMessage });
              setSettingsModalOpen(false);
            }}
            className="rounded bg-[#579DFF] px-4 py-1.5 text-[13px] font-bold text-[#1D2125] hover:bg-[#85B8FF]"
          >
            Save
          </button>
        </div>
      </div>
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
    { key: "filters", label: "Filters" },
    { key: "dashboards", label: "Dashboards" },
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

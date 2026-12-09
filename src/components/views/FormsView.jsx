import React, { useEffect, useState } from "react";
import { Check, CheckCircle2, Copy, Eye, FileSpreadsheet, Settings2 } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { useToast } from "../../context/ToastContext";
import { PRIORITIES } from "../../services/storageService";
import { can } from "../../utils/permissions";

export function FormsView() {
  const {
    activeSpace,
    employees,
    effectiveUser,
    customLabels,
    getFormConfig,
    saveFormConfig,
    createTask,
    setActiveTab,
  } = useWorkspace();
  const { showToast } = useToast();

  const canConfigureForm = can(effectiveUser, "project:edit", activeSpace);

  const spaceId = activeSpace?.id;
  const savedConfig = getFormConfig(spaceId);
  const [config, setConfig] = useState(savedConfig);
  const [previewOnly, setPreviewOnly] = useState(false);

  // Live submission state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [assigneeId, setAssigneeId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [selectedLabels, setSelectedLabels] = useState([]);
  const [submittedKey, setSubmittedKey] = useState(null);

  useEffect(() => {
    setConfig(getFormConfig(spaceId));
    setSubmittedKey(null);
  }, [getFormConfig, spaceId]);

  const toggleField = (fieldId, prop) => {
    const next = {
      ...config,
      fields: config.fields.map((f) => (f.id === fieldId ? { ...f, [prop]: !f[prop] } : f)),
    };
    setConfig(next);
  };

  const handleSaveBuilder = async () => {
    await saveFormConfig(spaceId, config);
  };

  const handleCopyFormLink = () => {
    const link = `${window.location.origin}${window.location.pathname}?space=${activeSpace?.key}&tab=forms`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(link).catch(() => {});
    }
    showToast("Shareable form URL copied to clipboard");
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast("Please enter a task summary", "error");
      return;
    }
    const created = await createTask({
      spaceId,
      title: title.trim(),
      description,
      priority,
      assigneeId,
      dueDate,
      labels: selectedLabels,
      status: config.targetColumn || "To Do",
      createdViaForm: true,
    });
    setTitle("");
    setDescription("");
    setPriority("Medium");
    setAssigneeId("");
    setDueDate("");
    setSelectedLabels([]);
    if (created) {
      setSubmittedKey(created.key);
      showToast(`Created ${created.key} in ${config.targetColumn || "To Do"}`);
    }
  };

  const enabledMap = new Map(config.fields.map((f) => [f.id, f]));

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-bold text-[#DEE4EA]">Intake Form Builder</h2>
          <p className="text-[12px] text-[#8C9BAB]">
            Shareable request form that routes submissions directly to{" "}
            <strong className="text-[#DEE4EA]">{config.targetColumn || "To Do"}</strong>
          </p>
        </div>
        <div className="flex items-center gap-2">
          {canConfigureForm && (
            <button
              type="button"
              onClick={() => setPreviewOnly((v) => !v)}
              className={`inline-flex h-8 items-center gap-1.5 rounded border px-3 text-[12px] font-semibold transition-colors ${
                previewOnly
                  ? "border-[#579DFF] bg-[#1C2B41] text-[#579DFF]"
                  : "border-[#38414A] bg-[#22272B] text-[#B6C2CF] hover:bg-[#282E33]"
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>{previewOnly ? "Edit Builder" : "Preview Mode"}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopyFormLink}
            className="inline-flex h-8 items-center gap-1.5 rounded border border-[#38414A] bg-[#22272B] px-3 text-[12px] font-semibold text-[#DEE4EA] hover:bg-[#282E33]"
          >
            <Copy className="h-3.5 w-3.5" />
            <span>Copy Link</span>
          </button>
        </div>
      </div>

      <div
        className={`grid gap-5 ${
          previewOnly || !canConfigureForm ? "max-w-2xl mx-auto" : "lg:grid-cols-12"
        }`}
      >
        {/* Left Builder Controls */}
        {!previewOnly && canConfigureForm && (
          <div className="lg:col-span-5 rounded-lg border border-[#38414A] bg-[#22272B] p-4 space-y-4 h-fit">
            <div className="flex items-center justify-between border-b border-[#2C333A] pb-2.5">
              <span className="flex items-center gap-2 text-[13px] font-bold text-[#DEE4EA]">
                <Settings2 className="h-4 w-4 text-[#579DFF]" />
                Form Settings
              </span>
              <button
                type="button"
                onClick={handleSaveBuilder}
                className="rounded bg-[#579DFF] px-2.5 py-1 text-[11px] font-bold text-[#1D2125] hover:bg-[#85B8FF]"
              >
                Save Config
              </button>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8C9BAB]">
                Form Title
              </label>
              <input
                type="text"
                value={config.title}
                onChange={(e) => setConfig({ ...config, title: e.target.value })}
                className="h-8 w-full rounded border border-[#38414A] bg-[#1D2125] px-2.5 text-[13px] text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8C9BAB]">
                Instructions
              </label>
              <textarea
                rows={2}
                value={config.description}
                onChange={(e) => setConfig({ ...config, description: e.target.value })}
                className="w-full rounded border border-[#38414A] bg-[#1D2125] p-2.5 text-[12px] text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8C9BAB]">
                Destination Column
              </label>
              <select
                value={config.targetColumn || "To Do"}
                onChange={(e) => setConfig({ ...config, targetColumn: e.target.value })}
                className="h-8 w-full rounded border border-[#38414A] bg-[#1D2125] px-2 text-[12px] text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              >
                {(activeSpace?.columns || []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2 pt-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#8C9BAB]">
                Active Form Fields
              </div>
              {config.fields.map((f) => (
                <div
                  key={f.id}
                  className="flex items-center justify-between rounded border border-[#2C333A] bg-[#1D2125] px-3 py-2 text-[12px]"
                >
                  <span className="font-medium text-[#DEE4EA]">{f.label}</span>
                  <div className="flex items-center gap-3">
                    {f.id !== "title" && (
                      <label className="flex items-center gap-1.5 text-[11px] text-[#8C9BAB] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={f.enabled}
                          onChange={() => toggleField(f.id, "enabled")}
                          className="accent-[#579DFF]"
                        />
                        Show
                      </label>
                    )}
                    <label className="flex items-center gap-1.5 text-[11px] text-[#8C9BAB] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={f.required}
                        disabled={f.id === "title"}
                        onChange={() => toggleField(f.id, "required")}
                        className="accent-[#579DFF]"
                      />
                      Required
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Right Live Intake Form */}
        <div className={previewOnly || !canConfigureForm ? "w-full" : "lg:col-span-7"}>
          <form
            onSubmit={handleSubmitForm}
            className="rounded-lg border border-[#38414A] bg-[#22272B] p-6 shadow-jira-card space-y-4"
          >
            <div className="border-b border-[#2C333A] pb-4">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#579DFF]">
                <FileSpreadsheet className="h-3.5 w-3.5" />
                <span>{activeSpace?.name}</span>
              </div>
              <h3 className="mt-1 text-[18px] font-bold text-[#DEE4EA]">{config.title}</h3>
              <p className="mt-1 text-[13px] text-[#8C9BAB]">{config.description}</p>
            </div>

            {submittedKey && (
              <div className="flex items-center justify-between rounded border border-[#4BCE97]/30 bg-[#1C3329] px-3.5 py-2.5 text-[12px] text-[#4BCE97]">
                <span className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="h-4 w-4" />
                  Submitted! Created {submittedKey} in {config.targetColumn || "To Do"}.
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab("board")}
                  className="font-bold underline hover:text-white"
                >
                  View on Board
                </button>
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-[12px] font-semibold text-[#DEE4EA]">
                Summary <span className="text-[#F87168]">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={enabledMap.get("title")?.placeholder || "What needs to be done?"}
                className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-3 text-[13px] text-[#DEE4EA] placeholder:text-[#8C9BAB] focus:border-[#579DFF] focus:outline-none"
              />
            </div>

            {enabledMap.get("description")?.enabled && (
              <div className="space-y-1">
                <label className="block text-[12px] font-semibold text-[#DEE4EA]">
                  Description{" "}
                  {enabledMap.get("description")?.required && <span className="text-[#F87168]">*</span>}
                </label>
                <textarea
                  rows={4}
                  required={enabledMap.get("description")?.required}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={enabledMap.get("description")?.placeholder}
                  className="w-full rounded border border-[#38414A] bg-[#1D2125] p-3 text-[13px] text-[#DEE4EA] placeholder:text-[#8C9BAB] focus:border-[#579DFF] focus:outline-none"
                />
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              {enabledMap.get("priority")?.enabled && (
                <div className="space-y-1">
                  <label className="block text-[12px] font-semibold text-[#DEE4EA]">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-2.5 text-[13px] text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {enabledMap.get("assigneeId")?.enabled && (
                <div className="space-y-1">
                  <label className="block text-[12px] font-semibold text-[#DEE4EA]">
                    Assignee{" "}
                    {enabledMap.get("assigneeId")?.required && <span className="text-[#F87168]">*</span>}
                  </label>
                  <select
                    required={enabledMap.get("assigneeId")?.required}
                    value={assigneeId}
                    onChange={(e) => setAssigneeId(e.target.value)}
                    className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-2.5 text-[13px] text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
                  >
                    <option value="">Unassigned</option>
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {enabledMap.get("dueDate")?.enabled && (
                <div className="space-y-1">
                  <label className="block text-[12px] font-semibold text-[#DEE4EA]">
                    Due Date{" "}
                    {enabledMap.get("dueDate")?.required && <span className="text-[#F87168]">*</span>}
                  </label>
                  <input
                    type="date"
                    required={enabledMap.get("dueDate")?.required}
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-2.5 text-[13px] text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
                  />
                </div>
              )}
            </div>

            {enabledMap.get("labels")?.enabled && (
              <div className="space-y-1.5">
                <label className="block text-[12px] font-semibold text-[#DEE4EA]">Labels</label>
                <div className="flex flex-wrap gap-1.5">
                  {customLabels.map((lbl) => {
                    const active = selectedLabels.includes(lbl);
                    return (
                      <button
                        key={lbl}
                        type="button"
                        onClick={() =>
                          setSelectedLabels((prev) =>
                            active ? prev.filter((x) => x !== lbl) : [...prev, lbl]
                          )
                        }
                        className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-semibold transition-colors ${
                          active
                            ? "border-[#579DFF] bg-[#1C2B41] text-[#579DFF]"
                            : "border-[#38414A] bg-[#1D2125] text-[#8C9BAB] hover:text-[#DEE4EA]"
                        }`}
                      >
                        {active && <Check className="h-3 w-3" />}
                        {lbl}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex items-center justify-end pt-2 border-t border-[#2C333A]">
              <button
                type="submit"
                className="rounded bg-[#579DFF] px-4 py-2 text-[13px] font-bold text-[#1D2125] hover:bg-[#85B8FF] transition-colors"
              >
                Submit to Board
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

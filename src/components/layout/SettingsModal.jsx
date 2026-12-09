import React, { useEffect, useRef, useState } from "react";
import { Download, Plus, RefreshCw, Tag, Upload, X } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";

export function SettingsModal() {
  const {
    settingsModalOpen,
    setSettingsModalOpen,
    settings,
    saveSettings,
    syncDefaultProjects,
    customLabels,
    addCustomLabel,
    removeCustomLabel,
    compactView,
    setCompactView,
    exportWorkspaceBackup,
    importWorkspaceBackup,
  } = useWorkspace();

  const [deadline, setDeadline] = useState(settings.reportDeadline || "18:30");
  const [reminderMessage, setReminderMessage] = useState(settings.reminderMessage || "");
  const [newLabel, setNewLabel] = useState("");
  const [syncing, setSyncing] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setDeadline(settings.reportDeadline || "18:30");
    setReminderMessage(settings.reminderMessage || "");
  }, [settings]);

  if (!settingsModalOpen) return null;

  const handleAddLabel = async (e) => {
    e.preventDefault();
    if (!newLabel.trim()) return;
    await addCustomLabel(newLabel);
    setNewLabel("");
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      await importWorkspaceBackup(String(reader.result || ""));
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3">
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-xs"
        onClick={() => setSettingsModalOpen(false)}
      />
      <div className="relative z-10 flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-lg border border-[#38414A] bg-[#22272B] shadow-jira-modal">
        <div className="flex items-center justify-between border-b border-[#2C333A] bg-[#1D2125] px-5 py-3.5">
          <h2 className="text-[15px] font-bold text-[#DEE4EA]">Workspace Settings</h2>
          <button
            type="button"
            onClick={() => setSettingsModalOpen(false)}
            className="rounded p-1 text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA]"
            aria-label="Close settings"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-[13px]">
          <div className="rounded border border-[#4BCE97]/30 bg-[#1C3329] px-3 py-2 text-[12px] text-[#4BCE97]">
            Firebase Firestore Cloud Sync active (`dailytaskmanagment-7ef10`).
          </div>

          {/* Compact View Toggle */}
          <label className="flex items-center justify-between rounded border border-[#38414A] bg-[#1D2125] p-3 cursor-pointer">
            <div>
              <div className="text-[12px] font-bold text-[#DEE4EA]">Compact Density View</div>
              <div className="text-[11px] text-[#8C9BAB]">
                Tighter padding on Kanban cards and matrix table rows.
              </div>
            </div>
            <input
              type="checkbox"
              checked={compactView}
              onChange={(e) => setCompactView(e.target.checked)}
              className="h-4 w-4 accent-[#579DFF]"
            />
          </label>

          {/* Manage Custom Labels */}
          <div className="space-y-2 rounded border border-[#38414A] bg-[#1D2125] p-3.5">
            <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#DEE4EA]">
              <Tag className="h-3.5 w-3.5 text-[#579DFF]" />
              <span>Workspace Labels ({customLabels.length})</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {customLabels.map((lbl) => (
                <span
                  key={lbl}
                  className="inline-flex items-center gap-1 rounded bg-[#22272B] border border-[#38414A] px-2 py-0.5 text-[11px] font-semibold text-[#B6C2CF]"
                >
                  {lbl}
                  <button
                    type="button"
                    onClick={() => removeCustomLabel(lbl)}
                    className="text-[#8C9BAB] hover:text-[#F87168]"
                    aria-label={`Remove label ${lbl}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <form onSubmit={handleAddLabel} className="flex gap-2 pt-1">
              <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="Add new label..."
                className="h-8 flex-1 rounded border border-[#38414A] bg-[#22272B] px-2.5 text-[12px] text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex h-8 items-center gap-1 rounded bg-[#579DFF] px-3 text-[11px] font-bold text-[#1D2125] hover:bg-[#85B8FF]"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </form>
          </div>

          {/* Backup / Import JSON + Sync Defaults */}
          <div className="space-y-2.5 rounded border border-[#38414A] bg-[#1D2125] p-3.5">
            <div className="text-[12px] font-bold text-[#DEE4EA]">Data Sync &amp; Backup</div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={exportWorkspaceBackup}
                className="inline-flex h-8 items-center gap-1.5 rounded border border-[#38414A] bg-[#22272B] px-3 text-[12px] font-semibold text-[#DEE4EA] hover:bg-[#282E33]"
              >
                <Download className="h-3.5 w-3.5 text-[#4BCE97]" /> Backup JSON
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-8 items-center gap-1.5 rounded border border-[#38414A] bg-[#22272B] px-3 text-[12px] font-semibold text-[#DEE4EA] hover:bg-[#282E33]"
              >
                <Upload className="h-3.5 w-3.5 text-[#579DFF]" /> Import JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
              />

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
                className="inline-flex h-8 items-center gap-1.5 rounded border border-[#38414A] bg-[#22272B] px-3 text-[12px] font-semibold text-[#DEE4EA] hover:bg-[#282E33]"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 text-[#579DFF] ${syncing ? "animate-spin" : ""}`}
                />
                Sync Default 21 Projects
              </button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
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
          </div>
          <div className="space-y-1">
            <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
              Reminder Banner Copy
            </label>
            <textarea
              rows={2}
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

import React from "react";
import { AlertTriangle, X } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";

export function ConfirmModal() {
  const { confirmState, closeConfirm } = useWorkspace();

  if (!confirmState) return null;

  const {
    title = "Confirm Action",
    message = "Are you sure you want to proceed?",
    confirmLabel = "Delete",
    tone = "danger",
    onConfirm,
  } = confirmState;

  const handleConfirm = async () => {
    closeConfirm();
    if (onConfirm) await onConfirm();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-3">
      <div className="fixed inset-0 bg-black/75 backdrop-blur-xs" onClick={closeConfirm} />
      <div className="relative z-10 w-full max-w-md rounded-lg border border-[#38414A] bg-[#22272B] shadow-jira-modal overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#2C333A] bg-[#1D2125] px-5 py-3.5">
          <h3 className="flex items-center gap-2 text-[15px] font-bold text-[#DEE4EA]">
            <AlertTriangle
              className={`h-4 w-4 ${tone === "danger" ? "text-[#F87168]" : "text-[#F5CD47]"}`}
            />
            {title}
          </h3>
          <button
            type="button"
            onClick={closeConfirm}
            className="rounded p-1 text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA]"
            aria-label="Close confirmation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 text-[13px] leading-relaxed text-[#B6C2CF]">{message}</div>

        <div className="flex items-center justify-end gap-2 border-t border-[#2C333A] bg-[#1D2125] px-5 py-3">
          <button
            type="button"
            onClick={closeConfirm}
            className="rounded px-3 py-1.5 text-[13px] font-semibold text-[#B6C2CF] hover:bg-[#282E33]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className={`rounded px-4 py-1.5 text-[13px] font-bold transition-colors ${
              tone === "danger"
                ? "bg-[#E34935] text-white hover:bg-[#F87168]"
                : "bg-[#579DFF] text-[#1D2125] hover:bg-[#85B8FF]"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

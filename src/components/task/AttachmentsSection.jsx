import React, { useRef, useState } from "react";
import { ChevronDown, ChevronRight, File, Paperclip, Trash2, UploadCloud } from "lucide-react";
import { uid } from "../../services/storageService";

function formatBytes(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function AttachmentsSection({
  attachments = [],
  onChange,
  open,
  setOpen,
}) {
  const inputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);

  const handleFiles = (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const entry = {
          id: uid("att"),
          name: file.name,
          size: file.size,
          type: file.type || "application/octet-stream",
          previewUrl: file.type?.startsWith("image/") && file.size < 350000 ? reader.result : "",
          addedAt: new Date().toISOString(),
        };
        onChange((prev) => [...prev, entry]);
      };
      if (file.type?.startsWith("image/") && file.size < 350000) {
        reader.readAsDataURL(file);
      } else {
        onChange((prev) => [
          ...prev,
          {
            id: uid("att"),
            name: file.name,
            size: file.size,
            type: file.type || "application/octet-stream",
            previewUrl: "",
            addedAt: new Date().toISOString(),
          },
        ]);
      }
    });
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="flex items-center gap-1.5 text-[13px] font-bold text-[#DEE4EA]"
        >
          {open ? (
            <ChevronDown className="h-4 w-4 text-[#8C9BAB]" />
          ) : (
            <ChevronRight className="h-4 w-4 text-[#8C9BAB]" />
          )}
          <span>Attachments</span>
          <span className="rounded-full bg-[#1D2125] border border-[#38414A] px-1.5 py-0.2 text-[11px] font-semibold text-[#8C9BAB] tabular-nums">
            {attachments.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setOpen(true);
            inputRef.current?.click();
          }}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-[12px] font-semibold text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA]"
        >
          <Paperclip className="h-3.5 w-3.5" /> Add attachment
        </button>
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {open && (
        <div className="space-y-2.5">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              handleFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed px-4 py-4 text-center transition-colors ${
              dragActive
                ? "border-[#579DFF] bg-[#1C2B41]/40"
                : "border-[#38414A] bg-[#1D2125] hover:border-[#579DFF]/60"
            }`}
          >
            <UploadCloud className="h-5 w-5 text-[#8C9BAB] mb-1" />
            <div className="text-[12px] text-[#B6C2CF]">
              Drop files to attach, or <span className="text-[#579DFF] font-semibold">browse</span>
            </div>
          </div>

          {attachments.length > 0 && (
            <div className="grid gap-2 sm:grid-cols-2">
              {attachments.map((att) => (
                <div
                  key={att.id}
                  className="group flex items-center justify-between gap-2 rounded border border-[#38414A] bg-[#1D2125] p-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {att.previewUrl ? (
                      <img
                        src={att.previewUrl}
                        alt={att.name}
                        className="h-9 w-9 rounded object-cover shrink-0 border border-[#38414A]"
                      />
                    ) : (
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-[#22272B] border border-[#38414A] text-[#8C9BAB]">
                        <File className="h-4 w-4" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="truncate text-[12px] font-medium text-[#DEE4EA]">
                        {att.name}
                      </div>
                      <div className="text-[10px] text-[#8C9BAB] tabular-nums">
                        {formatBytes(att.size)}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => prev.filter((item) => item.id !== att.id))
                    }
                    className="rounded p-1 text-[#8C9BAB] opacity-0 group-hover:opacity-100 hover:bg-[#282E33] hover:text-[#F87168]"
                    aria-label={`Delete ${att.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

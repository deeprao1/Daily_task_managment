import React from "react";

const STATUS_STYLES = {
  "To Do": "bg-[#282E33] text-[#B6C2CF] border-[#38414A]",
  "In Progress": "bg-[#1C2B41] text-[#579DFF] border-[#579DFF]/35",
  "In Review": "bg-[#332E1B] text-[#F5CD47] border-[#F5CD47]/35",
  Done: "bg-[#1C3329] text-[#4BCE97] border-[#4BCE97]/35",
  Active: "bg-[#1C3329] text-[#4BCE97] border-[#4BCE97]/35",
  "On Hold": "bg-[#332E1B] text-[#F5CD47] border-[#F5CD47]/35",
  Pending: "bg-[#332E1B] text-[#F5CD47] border-[#F5CD47]/35",
  Stopped: "bg-[#42221F] text-[#F87168] border-[#F87168]/35",
  "Site Down": "bg-[#42221F] text-[#F87168] border-[#F87168]/45",
  "N/A": "bg-[#22272B] text-[#8C9BAB] border-[#38414A]",
};

export function getStatusStyle(status) {
  return STATUS_STYLES[status] || "bg-[#282E33] text-[#B6C2CF] border-[#38414A]";
}

export function getSpaceStatusDot(status) {
  if (status === "Active") return "bg-[#4BCE97]";
  if (status === "On Hold") return "bg-[#F5CD47]";
  if (status === "Stopped" || status === "Site Down") return "bg-[#F87168]";
  return "bg-[#8C9BAB]";
}

export function StatusPill({ status, className = "" }) {
  return (
    <span
      className={`inline-flex items-center rounded px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide border whitespace-nowrap ${getStatusStyle(
        status
      )} ${className}`}
    >
      {status}
    </span>
  );
}

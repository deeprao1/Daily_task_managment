import React from "react";
import { ArrowDown, ArrowUp, ChevronsUp, Equal } from "lucide-react";

const PRIORITY_MAP = {
  Highest: {
    label: "Highest",
    color: "text-[#F87168]",
    bg: "bg-[#F87168]/10 border-[#F87168]/30",
    Icon: ChevronsUp,
  },
  High: {
    label: "High",
    color: "text-[#FEA362]",
    bg: "bg-[#FEA362]/10 border-[#FEA362]/30",
    Icon: ArrowUp,
  },
  Medium: {
    label: "Medium",
    color: "text-[#F5CD47]",
    bg: "bg-[#F5CD47]/10 border-[#F5CD47]/30",
    Icon: Equal,
  },
  Low: {
    label: "Low",
    color: "text-[#579DFF]",
    bg: "bg-[#579DFF]/10 border-[#579DFF]/30",
    Icon: ArrowDown,
  },
};

export function PriorityBadge({ priority = "Medium", showLabel = false }) {
  const cfg = PRIORITY_MAP[priority] || PRIORITY_MAP.Medium;
  const Icon = cfg.Icon;

  if (!showLabel) {
    return (
      <span className={`inline-flex items-center justify-center ${cfg.color}`} title={`Priority: ${cfg.label}`}>
        <Icon className="h-4 w-4" />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[11px] font-semibold ${cfg.bg} ${cfg.color}`}
    >
      <Icon className="h-3.5 w-3.5" />
      <span>{cfg.label}</span>
    </span>
  );
}

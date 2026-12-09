import React from "react";
import { User } from "lucide-react";

export function Avatar({ user, size = "sm", ring = false, className = "" }) {
  const sizes = {
    xs: "h-5 w-5 text-[9px]",
    sm: "h-6 w-6 text-[10px]",
    md: "h-7 w-7 text-[11px]",
    lg: "h-9 w-9 text-xs",
  };
  const sz = sizes[size] || sizes.sm;

  if (!user) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-full border border-[#38414A] bg-[#282E33] text-[#8C9BAB] ${sz} ${
          ring ? "ring-2 ring-[#579DFF]" : ""
        } ${className}`}
        title="Unassigned"
      >
        <User className="h-3.5 w-3.5" />
      </span>
    );
  }

  const initials = user.name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white bg-gradient-to-tr ${
        user.avatarColor || "from-[#579DFF] to-indigo-600"
      } ${sz} ${ring ? "ring-2 ring-[#579DFF] ring-offset-1 ring-offset-[#1D2125]" : ""} ${className}`}
      title={`${user.name}${user.role ? ` — ${user.role}` : ""}`}
    >
      {initials}
    </span>
  );
}

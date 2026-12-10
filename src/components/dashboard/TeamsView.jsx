import React, { useState } from "react";
import { Lock, Mail, Pencil, Plus, RefreshCw, ShieldCheck, Trash2, Users, X } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { AVATAR_COLORS, TEAMS, uid } from "../../services/storageService";
import { can, getUserRole, ROLES } from "../../utils/permissions";
import { Avatar } from "../common/Avatar";
import { PermissionGuard } from "../common/PermissionGuard";

function rolePillStyle(role) {
  if (role === "Super Admin") return "bg-[#1C2B41] border-[#579DFF]/40 text-[#579DFF]";
  if (role === "Manager") return "bg-[#1C3329] border-[#4BCE97]/40 text-[#4BCE97]";
  if (role === "Team Member") return "bg-[#332E1B] border-[#F5CD47]/40 text-[#F5CD47]";
  return "bg-[#282E33] border-[#38414A] text-[#B6C2CF]";
}

export function TeamsView() {
  const {
    employees,
    allSpaces,
    tasks,
    effectiveUser,
    saveEmployee,
    deleteEmployee,
    syncDefaultTeam,
    requestConfirm,
  } = useWorkspace();

  const canManageTeams = can(effectiveUser, "teams:manage");

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [accessRole, setAccessRole] = useState("Team Member");
  const [email, setEmail] = useState("");
  const [initialPassword, setInitialPassword] = useState("");
  const [team, setTeam] = useState(TEAMS[0]);
  const [bio, setBio] = useState("");
  const [avatarColor, setAvatarColor] = useState(AVATAR_COLORS[0]);
  const [assignedSpaceIds, setAssignedSpaceIds] = useState([]);

  const openAdd = () => {
    setEditingId(null);
    setName("");
    setRole("");
    setAccessRole("Team Member");
    setEmail("");
    setInitialPassword("");
    setTeam(TEAMS[0]);
    setBio("");
    setAvatarColor(AVATAR_COLORS[0]);
    setAssignedSpaceIds([]);
    setFormOpen(true);
  };

  const openEdit = (emp) => {
    setEditingId(emp.id);
    setName(emp.name || "");
    setRole(emp.role || "");
    setAccessRole(getUserRole(emp));
    setEmail(emp.email || "");
    setInitialPassword("");
    setTeam(emp.team || TEAMS[0]);
    setBio(emp.bio || "");
    setAvatarColor(emp.avatarColor || AVATAR_COLORS[0]);
    setAssignedSpaceIds(
      allSpaces
        .filter((sp) => Array.isArray(sp.assignedMemberIds) && sp.assignedMemberIds.includes(emp.id))
        .map((sp) => sp.id)
    );
    setFormOpen(true);
  };

  const toggleSpaceAccess = (spaceId) => {
    setAssignedSpaceIds((prev) =>
      prev.includes(spaceId) ? prev.filter((id) => id !== spaceId) : [...prev, spaceId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const existing = employees.find((x) => x.id === editingId);
    const ok = await saveEmployee(
      {
        ...existing,
        id: editingId || uid("emp"),
        name: name.trim(),
        role: role.trim() || "Team Member",
        accessRole,
        isAdmin: accessRole === "Super Admin",
        email: email.trim().toLowerCase(),
        team,
        bio: bio.trim(),
        avatarColor,
        categories: existing?.categories || ["SEO", "Development"],
      },
      assignedSpaceIds,
      { initialPassword: initialPassword.trim() }
    );
    if (ok !== false) {
      setFormOpen(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-[20px] font-bold text-[#DEE4EA]">
            <Users className="h-5 w-5 text-[#579DFF]" />
            Team Directory ({employees.length})
          </h1>
          <p className="text-[13px] text-[#8C9BAB]">
            {canManageTeams
              ? "Manage team members, RBAC roles, and assigned Spaces"
              : "View-only team directory (Super Admin access required to edit roles)"}
          </p>
        </div>

        <PermissionGuard
          action="teams:manage"
          fallback={
            <span className="inline-flex items-center gap-1.5 rounded border border-[#38414A] bg-[#22272B] px-3 py-1.5 text-[12px] font-semibold text-[#8C9BAB]">
              <Lock className="h-3.5 w-3.5" /> View-only access
            </span>
          }
        >
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={syncDefaultTeam}
              className="inline-flex items-center gap-1.5 rounded border border-[#38414A] bg-[#22272B] px-3 py-1.5 text-[13px] font-semibold text-[#DEE4EA] hover:bg-[#282E33]"
              title="Restore any missing team members to Firestore"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#579DFF]" /> Sync All Members
            </button>
            <button
              type="button"
              onClick={openAdd}
              className="inline-flex items-center gap-1.5 rounded bg-[#579DFF] px-3 py-1.5 text-[13px] font-bold text-[#1D2125] hover:bg-[#85B8FF]"
            >
              <Plus className="h-4 w-4" /> Add Member
            </button>
          </div>
        </PermissionGuard>
      </div>

      {/* Add / Edit Member Modal (Super Admin only) */}
      {formOpen && canManageTeams && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            onClick={() => setFormOpen(false)}
          />
          <form
            onSubmit={handleSubmit}
            className="relative z-10 flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-lg border border-[#38414A] bg-[#22272B] shadow-jira-modal"
          >
            <div className="flex items-center justify-between border-b border-[#2C333A] bg-[#1D2125] px-5 py-3.5">
              <h2 className="text-[15px] font-bold text-[#DEE4EA]">
                {editingId ? "Edit Team Member & Permissions" : "Add Team Member"}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded p-1 text-[#8C9BAB] hover:bg-[#282E33]"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3.5 text-[13px]">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
                    Full Name <span className="text-[#F87168]">*</span>
                  </label>
                  <input
                    type="text"
                    autoFocus
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-3 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
                    RBAC Access Role
                  </label>
                  <select
                    value={accessRole}
                    onChange={(e) => setAccessRole(e.target.value)}
                    className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-2.5 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
                    Job Title
                  </label>
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g., SEO Specialist"
                    className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-3 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
                    Team
                  </label>
                  <select
                    value={team}
                    onChange={(e) => setTeam(e.target.value)}
                    className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-2.5 text-[#DEE4EA]"
                  >
                    {TEAMS.map((tm) => (
                      <option key={tm} value={tm}>
                        {tm}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
                    Email {editingId ? "" : "(Firebase Auth / Invite)"}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="member@company.com"
                    className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-3 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
                  />
                </div>

                {(() => {
                  const editingEmp = employees.find((x) => x.id === editingId);
                  const emailChanged =
                    Boolean(editingEmp?.email) &&
                    email.trim().toLowerCase() !== editingEmp.email.toLowerCase();
                  if (!editingId || !editingEmp?.uid || emailChanged) {
                    return (
                      <div className="space-y-1">
                        <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
                          {emailChanged
                            ? "New Login Password (Optional, 6+ chars)"
                            : editingId
                            ? "Create Login Password (Optional)"
                            : "Initial Password (Optional, 6+ chars)"}
                        </label>
                        <input
                          type="password"
                          value={initialPassword}
                          onChange={(e) => setInitialPassword(e.target.value)}
                          placeholder={
                            emailChanged
                              ? "Set password to create Auth login for new email"
                              : "Set 6+ char password or leave blank"
                          }
                          className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-3 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
                        />
                      </div>
                    );
                  }
                  return (
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
                        Auth Status
                      </label>
                      <div className="flex h-9 items-center rounded border border-[#4BCE97]/30 bg-[#1C3329] px-3 text-[12px] font-semibold text-[#4BCE97]">
                        Linked to Firebase Auth
                      </div>
                    </div>
                  );
                })()}
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
                  Bio / Responsibilities
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Key focus areas..."
                  className="w-full rounded border border-[#38414A] bg-[#1D2125] p-2.5 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
                />
              </div>

              {/* Assigned Spaces Multi-select */}
              <div className="space-y-1.5 rounded border border-[#38414A] bg-[#1D2125] p-3">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold uppercase text-[#8C9BAB]">
                    Assigned Spaces ({assignedSpaceIds.length}/{allSpaces.length})
                  </label>
                  <span className="text-[10px] text-[#8C9BAB]">
                    {accessRole === "Super Admin"
                      ? "Super Admins always see all Spaces"
                      : "Spaces visible to this user"}
                  </span>
                </div>
                <div className="grid gap-1.5 sm:grid-cols-2 max-h-36 overflow-y-auto pr-1">
                  {allSpaces.map((sp) => {
                    const checked = assignedSpaceIds.includes(sp.id);
                    return (
                      <label
                        key={sp.id}
                        className={`flex items-center gap-2 rounded border px-2 py-1 text-[12px] cursor-pointer ${
                          checked
                            ? "border-[#579DFF]/50 bg-[#1C2B41]/60 text-[#DEE4EA]"
                            : "border-[#2C333A] bg-[#22272B] text-[#8C9BAB]"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSpaceAccess(sp.id)}
                          className="accent-[#579DFF]"
                        />
                        <span className="font-mono text-[10px] font-bold text-[#579DFF]">
                          {sp.key}
                        </span>
                        <span className="truncate">{sp.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
                  Avatar Color
                </label>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setAvatarColor(c)}
                      className={`h-7 w-7 rounded-full bg-gradient-to-tr ${c} ${
                        avatarColor === c
                          ? "ring-2 ring-white ring-offset-2 ring-offset-[#22272B]"
                          : ""
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-[#2C333A] bg-[#1D2125] px-5 py-3">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded px-3 py-1.5 text-[13px] font-semibold text-[#B6C2CF] hover:bg-[#282E33]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded bg-[#579DFF] px-4 py-1.5 text-[13px] font-bold text-[#1D2125] hover:bg-[#85B8FF]"
              >
                {editingId ? "Save Member" : "Add Member"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Member Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {employees.map((emp) => {
          const empTasks = tasks.filter((t) => t.assigneeId === emp.id);
          const openCount = empTasks.filter((t) => t.status !== "Done").length;
          const empRole = getUserRole(emp);
          const assignedCount =
            empRole === "Super Admin"
              ? allSpaces.length
              : allSpaces.filter(
                  (sp) =>
                    Array.isArray(sp.assignedMemberIds) && sp.assignedMemberIds.includes(emp.id)
                ).length;

          return (
            <div
              key={emp.id}
              className="group rounded-lg border border-[#38414A] bg-[#22272B] p-4 space-y-3 flex flex-col justify-between hover:border-[#4C5763]"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar user={emp} size="lg" />
                    <div className="min-w-0">
                      <div className="truncate text-[14px] font-bold text-[#DEE4EA]">
                        {emp.name}
                      </div>
                      <div className="truncate text-[12px] text-[#8C9BAB]">{emp.role}</div>
                      <span
                        className={`mt-1 inline-flex items-center gap-1 rounded border px-1.5 py-0.2 text-[10px] font-bold ${rolePillStyle(
                          empRole
                        )}`}
                      >
                        <ShieldCheck className="h-3 w-3" />
                        {empRole}
                      </span>
                    </div>
                  </div>

                  {canManageTeams && (
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => openEdit(emp)}
                        className="rounded p-1 text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#579DFF]"
                        title={`Edit ${emp.name}`}
                        aria-label={`Edit ${emp.name}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      {employees.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            requestConfirm({
                              title: `Remove ${emp.name}?`,
                              message:
                                "Tasks currently assigned to this member will become unassigned.",
                              confirmLabel: "Remove Member",
                              onConfirm: () => deleteEmployee(emp.id),
                            })
                          }
                          className="rounded p-1 text-[#8C9BAB] hover:bg-[#42221F] hover:text-[#F87168]"
                          title={`Remove ${emp.name}`}
                          aria-label={`Remove ${emp.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 text-[11px] text-[#8C9BAB]">
                  {emp.email ? (
                    <div className="flex items-center gap-1.5 truncate">
                      <Mail className="h-3 w-3 shrink-0" />
                      <span className="truncate">{emp.email}</span>
                    </div>
                  ) : (
                    <span />
                  )}
                  <span
                    className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                      emp.uid
                        ? "bg-[#1C3329] text-[#4BCE97]"
                        : "bg-[#1D2125] text-[#8C9BAB]"
                    }`}
                  >
                    {emp.uid ? "Auth Active" : "Invited"}
                  </span>
                </div>

                {emp.bio && (
                  <p className="text-[12px] leading-relaxed text-[#8C9BAB] line-clamp-2">
                    {emp.bio}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-[#2C333A] pt-2.5 text-[12px] text-[#8C9BAB] tabular-nums">
                <span>
                  {emp.team || "SEO"} · {assignedCount} space{assignedCount !== 1 ? "s" : ""}
                </span>
                <span className="font-semibold text-[#579DFF]">{openCount} open items</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

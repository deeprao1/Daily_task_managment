import React, { useEffect, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { useToast } from "../../context/ToastContext";
import { PLATFORMS, SEO_REPORT_STATUSES, SPACE_STATUSES } from "../../services/storageService";
import { can, getUserRole } from "../../utils/permissions";
import { Avatar } from "../common/Avatar";

const SPACE_COLORS = [
  "bg-[#579DFF]",
  "bg-emerald-500",
  "bg-violet-500",
  "bg-amber-500",
  "bg-rose-500",
  "bg-cyan-500",
  "bg-indigo-500",
  "bg-teal-500",
];

function deriveKey(name) {
  const words = String(name || "")
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length >= 2) {
    return words
      .slice(0, 3)
      .map((w) => w[0])
      .join("")
      .toUpperCase();
  }
  return (words[0] || "").slice(0, 3).toUpperCase();
}

export function ProjectFormModal() {
  const {
    projectModalState,
    closeProjectModal,
    employees,
    effectiveUser,
    createSpace,
    updateSpace,
    deleteSpace,
    requestConfirm,
  } = useWorkspace();
  const { showToast } = useToast();

  const { open, mode, space } = projectModalState;
  const isEdit = mode === "edit" && space;

  const [name, setName] = useState("");
  const [key, setKey] = useState("");
  const [keyTouched, setKeyTouched] = useState(false);
  const [url, setUrl] = useState("");
  const [niche, setNiche] = useState("");
  const [platform, setPlatform] = useState("Custom HTML");
  const [services, setServices] = useState([]);
  const [serviceInput, setServiceInput] = useState("");
  const [status, setStatus] = useState("Active");
  const [seoReport, setSeoReport] = useState("N/A");
  const [currentFocus, setCurrentFocus] = useState("");
  const [cadence, setCadence] = useState("");
  const [notes, setNotes] = useState("");
  const [projection, setProjection] = useState("");
  const [remarks, setRemarks] = useState("");
  const [color, setColor] = useState(SPACE_COLORS[0]);
  const [assignedMemberIds, setAssignedMemberIds] = useState([]);

  useEffect(() => {
    if (!open) return;
    if (isEdit) {
      setName(space.name || "");
      setKey(space.key || "");
      setKeyTouched(true);
      setUrl(space.url || "");
      setNiche(space.niche || "");
      setPlatform(space.platform || "Custom HTML");
      setServices(Array.isArray(space.services) ? space.services : []);
      setServiceInput("");
      setStatus(space.status || "Active");
      setSeoReport(space.seoReport || "N/A");
      setCurrentFocus(space.currentFocus || "");
      setCadence(space.cadence || "");
      setNotes(space.notes || space.assignedToName || "");
      setProjection(space.projection || "");
      setRemarks(space.remarks || "");
      setColor(space.color || SPACE_COLORS[0]);
      setAssignedMemberIds(
        Array.isArray(space.assignedMemberIds) ? space.assignedMemberIds : []
      );
    } else {
      setName("");
      setKey("");
      setKeyTouched(false);
      setUrl("");
      setNiche("");
      setPlatform("Custom HTML");
      setServices(["SEO"]);
      setServiceInput("");
      setStatus("Active");
      setSeoReport("N/A");
      setCurrentFocus("");
      setCadence("");
      setNotes("");
      setProjection("");
      setRemarks("");
      setColor(SPACE_COLORS[0]);
      setAssignedMemberIds(
        employees
          .filter((e) => ["Super Admin", "Manager"].includes(getUserRole(e)))
          .map((e) => e.id)
      );
    }
  }, [employees, isEdit, open, space]);

  if (!open) return null;

  const toggleMember = (empId) => {
    setAssignedMemberIds((prev) =>
      prev.includes(empId) ? prev.filter((x) => x !== empId) : [...prev, empId]
    );
  };

  const addServiceTag = (tag) => {
    const clean = tag.trim();
    if (!clean) return;
    if (!services.includes(clean)) setServices([...services, clean]);
    setServiceInput("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast("Client / Project Name is required", "error");
      return;
    }

    const payload = {
      name: name.trim(),
      key: (key || deriveKey(name) || "PRJ").toUpperCase().slice(0, 5),
      url: url.trim(),
      niche: niche.trim(),
      platform,
      services,
      status,
      seoReport,
      currentFocus: currentFocus.trim(),
      cadence: cadence.trim(),
      notes: notes.trim(),
      projection: projection.trim(),
      remarks: remarks.trim(),
      color,
      assignedMemberIds,
    };

    if (isEdit) {
      await updateSpace(space.id, payload);
      showToast(`Updated "${payload.name}"`);
    } else {
      await createSpace(payload);
    }
    closeProjectModal();
  };

  const handleDelete = () => {
    if (!isEdit) return;
    requestConfirm({
      title: `Delete "${space.name}"?`,
      message:
        "This permanently deletes this Project Space along with all its tasks and project docs. This cannot be undone.",
      confirmLabel: "Delete Project",
      onConfirm: async () => {
        await deleteSpace(space.id);
        closeProjectModal();
      },
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3">
      <div className="fixed inset-0 bg-black/75 backdrop-blur-xs" onClick={closeProjectModal} />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-[#38414A] bg-[#22272B] shadow-jira-modal"
      >
        <div className="flex items-center justify-between border-b border-[#2C333A] bg-[#1D2125] px-5 py-3.5">
          <h2 className="text-[15px] font-bold text-[#DEE4EA]">
            {isEdit ? `Edit Project — ${space.name}` : "Create New Project Space"}
          </h2>
          <button
            type="button"
            onClick={closeProjectModal}
            className="rounded p-1 text-[#8C9BAB] hover:bg-[#282E33] hover:text-[#DEE4EA]"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-[13px]">
          <div className="grid gap-3 sm:grid-cols-4">
            <div className="sm:col-span-3 space-y-1">
              <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
                Client / Project Name <span className="text-[#F87168]">*</span>
              </label>
              <input
                type="text"
                autoFocus
                required
                value={name}
                onChange={(e) => {
                  const v = e.target.value;
                  setName(v);
                  if (!keyTouched) setKey(deriveKey(v));
                }}
                placeholder="e.g., Infique Classes"
                className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-3 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
                3-Letter Key
              </label>
              <input
                type="text"
                maxLength={5}
                value={key}
                onChange={(e) => {
                  setKeyTouched(true);
                  setKey(e.target.value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase());
                }}
                placeholder="INF"
                className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-3 font-mono uppercase text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">URL / Domain</label>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="example.com"
                className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-3 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">Niche</label>
              <input
                type="text"
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                placeholder="Education / SaaS / E-com"
                className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-3 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">Platform</label>
              <select
                value={PLATFORMS.includes(platform) ? platform : "Other"}
                onChange={(e) => setPlatform(e.target.value)}
                className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-2.5 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              >
                {PLATFORMS.map((pl) => (
                  <option key={pl} value={pl}>
                    {pl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-2.5 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              >
                {SPACE_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">SEO Report</label>
              <select
                value={seoReport}
                onChange={(e) => setSeoReport(e.target.value)}
                className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-2.5 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              >
                {SEO_REPORT_STATUSES.map((sr) => (
                  <option key={sr} value={sr}>
                    {sr}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Multi-tag Services Provided */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
              Services Provided
            </label>
            <div className="flex flex-wrap items-center gap-1.5 rounded border border-[#38414A] bg-[#1D2125] p-2">
              {services.map((sv) => (
                <span
                  key={sv}
                  className="inline-flex items-center gap-1 rounded bg-[#282E33] border border-[#38414A] px-2 py-0.5 text-[11px] font-semibold text-[#DEE4EA]"
                >
                  {sv}
                  <button
                    type="button"
                    onClick={() => setServices(services.filter((x) => x !== sv))}
                    className="text-[#8C9BAB] hover:text-[#F87168]"
                    aria-label={`Remove ${sv}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              <input
                type="text"
                value={serviceInput}
                onChange={(e) => setServiceInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault();
                    addServiceTag(serviceInput);
                  }
                }}
                placeholder="Type service & press Enter..."
                className="flex-1 min-w-[140px] bg-transparent px-1 py-0.5 text-[12px] text-[#DEE4EA] placeholder:text-[#8C9BAB] focus:outline-none"
              />
              {serviceInput.trim() && (
                <button
                  type="button"
                  onClick={() => addServiceTag(serviceInput)}
                  className="inline-flex items-center gap-0.5 rounded bg-[#579DFF] px-2 py-0.5 text-[11px] font-bold text-[#1D2125]"
                >
                  <Plus className="h-3 w-3" /> Add
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1">
              {["SEO", "Ads performance marketing", "Social", "Video", "Shoot", "GMB", "Shopify SEO", "Technical Development"].map(
                (preset) =>
                  !services.includes(preset) && (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => addServiceTag(preset)}
                      className="rounded bg-[#1D2125] border border-[#2C333A] px-2 py-0.5 text-[10px] text-[#8C9BAB] hover:border-[#579DFF] hover:text-[#DEE4EA]"
                    >
                      +{preset}
                    </button>
                  )
              )}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
                Current Focus
              </label>
              <input
                type="text"
                value={currentFocus}
                onChange={(e) => setCurrentFocus(e.target.value)}
                placeholder="e.g., Every 5 days indexing"
                className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-3 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
                Schedule / Cadence
              </label>
              <input
                type="text"
                value={cadence}
                onChange={(e) => setCadence(e.target.value)}
                placeholder="e.g., Every Wednesday"
                className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-3 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
                Assigned / Notes
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Notes or lead owner..."
                className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-3 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
                Projection
              </label>
              <input
                type="text"
                value={projection}
                onChange={(e) => setProjection(e.target.value)}
                placeholder="Target KPIs or growth projection..."
                className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-3 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">Remarks</label>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g., Site not working / SEO stopped"
              className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] px-3 text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold uppercase text-[#8C9BAB]">
              Icon Color
            </label>
            <div className="flex flex-wrap gap-2">
              {SPACE_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`h-7 w-7 rounded ${c} ${
                    color === c ? "ring-2 ring-white ring-offset-2 ring-offset-[#22272B]" : ""
                  }`}
                  aria-label={`Select color ${c}`}
                />
              ))}
            </div>
          </div>

          {can(effectiveUser, "project:assign_members") && (
            <div className="space-y-2 rounded border border-[#38414A] bg-[#1D2125] p-3">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold uppercase text-[#8C9BAB]">
                  Assigned Members ({assignedMemberIds.length}/{employees.length})
                </label>
                <span className="text-[10px] text-[#8C9BAB]">
                  Controls who can see &amp; open this Space
                </span>
              </div>
              <div className="grid gap-1.5 sm:grid-cols-2 max-h-40 overflow-y-auto pr-1">
                {employees.map((emp) => {
                  const checked = assignedMemberIds.includes(emp.id);
                  return (
                    <label
                      key={emp.id}
                      className={`flex items-center justify-between gap-2 rounded border px-2.5 py-1.5 cursor-pointer text-[12px] ${
                        checked
                          ? "border-[#579DFF]/50 bg-[#1C2B41]/60 text-[#DEE4EA]"
                          : "border-[#2C333A] bg-[#22272B] text-[#8C9BAB]"
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleMember(emp.id)}
                          className="accent-[#579DFF]"
                        />
                        <Avatar user={emp} size="xs" />
                        <span className="truncate font-medium">{emp.name}</span>
                      </span>
                      <span className="text-[10px] text-[#8C9BAB] shrink-0">
                        {getUserRole(emp).split(" ")[0]}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-[#2C333A] bg-[#1D2125] px-5 py-3">
          {isEdit && can(effectiveUser, "project:delete", space) ? (
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-[12px] font-bold text-[#F87168] hover:bg-[#42221F]"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete Project
            </button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={closeProjectModal}
              className="rounded px-3 py-1.5 text-[13px] font-semibold text-[#B6C2CF] hover:bg-[#282E33]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-[#579DFF] px-4 py-1.5 text-[13px] font-bold text-[#1D2125] hover:bg-[#85B8FF]"
            >
              {isEdit ? "Save Changes" : "Create Project"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

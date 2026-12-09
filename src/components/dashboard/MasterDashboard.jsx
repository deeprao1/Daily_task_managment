import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  FolderKanban,
  PauseCircle,
  Plus,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { useToast } from "../../context/ToastContext";
import { SEO_REPORT_STATUSES, SPACE_STATUSES } from "../../services/storageService";
import { getSpaceStatusDot, getStatusStyle } from "../common/StatusPill";

function normalizeExternalUrl(url) {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `https://${url}`;
}

export function MasterDashboard() {
  const {
    spaces,
    tasks,
    selectSpace,
    updateSpace,
    syncDefaultProjects,
    setCreateSpaceModalOpen,
  } = useWorkspace();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [seoFilter, setSeoFilter] = useState("all");
  const [syncing, setSyncing] = useState(false);

  const kpis = useMemo(() => {
    const total = spaces.length;
    const active = spaces.filter((s) => s.status === "Active").length;
    const onHold = spaces.filter((s) => s.status === "On Hold").length;
    const stoppedOrDown = spaces.filter(
      (s) => s.status === "Stopped" || s.status === "Site Down"
    ).length;
    const siteDown = spaces.filter((s) => s.status === "Site Down").length;
    const seoDone = spaces.filter((s) => s.seoReport === "Done").length;
    const seoPending = spaces.filter((s) => s.seoReport === "Pending").length;
    return { total, active, onHold, stoppedOrDown, siteDown, seoDone, seoPending };
  }, [spaces]);

  const filteredSpaces = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...spaces]
      .sort((a, b) => (a.orderIndex ?? 999) - (b.orderIndex ?? 999))
      .filter((sp) => {
        if (statusFilter !== "all" && sp.status !== statusFilter) return false;
        if (seoFilter !== "all" && sp.seoReport !== seoFilter) return false;
        if (
          platformFilter !== "all" &&
          !(sp.platform || "").toLowerCase().includes(platformFilter.toLowerCase())
        ) {
          return false;
        }
        if (serviceFilter !== "all") {
          const svcStr = (sp.services || []).join(" ").toLowerCase();
          if (serviceFilter === "Dev") {
            if (!svcStr.includes("technical") && !(sp.platform || "").toLowerCase().includes("react app")) {
              return false;
            }
          } else if (!svcStr.includes(serviceFilter.toLowerCase())) {
            return false;
          }
        }
        if (q) {
          const hay = [
            sp.name,
            sp.key,
            sp.url,
            sp.niche,
            sp.platform,
            sp.currentFocus,
            sp.cadence,
            sp.notes,
            sp.remarks,
            ...(sp.services || []),
          ]
            .join(" ")
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }, [platformFilter, search, seoFilter, serviceFilter, spaces, statusFilter]);

  const taskCountsBySpace = useMemo(() => {
    const map = new Map();
    tasks.forEach((t) => {
      if (t.status !== "Done") {
        map.set(t.spaceId, (map.get(t.spaceId) || 0) + 1);
      }
    });
    return map;
  }, [tasks]);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await syncDefaultProjects();
    } finally {
      setSyncing(false);
    }
  };

  const hasFilters = Boolean(
    search.trim() ||
      statusFilter !== "all" ||
      platformFilter !== "all" ||
      serviceFilter !== "all" ||
      seoFilter !== "all"
  );

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-[20px] font-bold tracking-tight text-[#DEE4EA]">
            <FolderKanban className="h-5 w-5 text-[#579DFF]" />
            All Projects — Regular Follow-Up
          </h1>
          <p className="mt-0.5 text-[13px] text-[#8C9BAB]">
            Agency-wide client matrix, live SEO report tracking, recurring cadences &amp; one-click board access
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSync}
            disabled={syncing}
            className="inline-flex h-8 items-center gap-1.5 rounded border border-[#38414A] bg-[#22272B] px-3 text-[12px] font-semibold text-[#DEE4EA] hover:bg-[#282E33] disabled:opacity-50 transition-colors"
            title="Ensure all 21 default agency Spaces & starter tasks are synced"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-[#579DFF] ${syncing ? "animate-spin" : ""}`} />
            <span>Sync Default Projects</span>
          </button>
          <button
            type="button"
            onClick={() => setCreateSpaceModalOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded bg-[#579DFF] px-3 text-[12px] font-bold text-[#1D2125] hover:bg-[#85B8FF] transition-colors"
          >
            <Plus className="h-4 w-4" /> New Client Space
          </button>
        </div>
      </div>

      {/* Live KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-lg border border-[#38414A] bg-[#22272B] p-3.5 flex items-start justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#8C9BAB]">
              Total Clients
            </div>
            <div className="mt-1 text-2xl font-extrabold text-[#DEE4EA] tabular-nums">
              {kpis.total}
            </div>
            <div className="mt-0.5 text-[11px] text-[#8C9BAB]">Managed Spaces</div>
          </div>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1C2B41] text-[#579DFF] border border-[#579DFF]/30">
            <FolderKanban className="h-4 w-4" />
          </span>
        </div>

        <div className="rounded-lg border border-[#38414A] bg-[#22272B] p-3.5 flex items-start justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#8C9BAB]">
              Active Projects
            </div>
            <div className="mt-1 text-2xl font-extrabold text-[#4BCE97] tabular-nums">
              {kpis.active}
            </div>
            <div className="mt-0.5 text-[11px] text-[#8C9BAB]">
              {kpis.total ? Math.round((kpis.active / kpis.total) * 100) : 0}% of portfolio
            </div>
          </div>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1C3329] text-[#4BCE97] border border-[#4BCE97]/30">
            <CheckCircle2 className="h-4 w-4" />
          </span>
        </div>

        <div className="rounded-lg border border-[#38414A] bg-[#22272B] p-3.5 flex items-start justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#8C9BAB]">
              On Hold
            </div>
            <div className="mt-1 text-2xl font-extrabold text-[#F5CD47] tabular-nums">
              {kpis.onHold}
            </div>
            <div className="mt-0.5 text-[11px] text-[#8C9BAB]">Paused campaigns</div>
          </div>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#332E1B] text-[#F5CD47] border border-[#F5CD47]/30">
            <PauseCircle className="h-4 w-4" />
          </span>
        </div>

        <div className="rounded-lg border border-[#38414A] bg-[#22272B] p-3.5 flex items-start justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#8C9BAB]">
              Stopped / Site Down
            </div>
            <div className="mt-1 text-2xl font-extrabold text-[#F87168] tabular-nums">
              {kpis.stoppedOrDown}
            </div>
            <div className="mt-0.5 text-[11px] text-[#8C9BAB]">
              {kpis.siteDown > 0 ? `${kpis.siteDown} site down alert` : "0 outages"}
            </div>
          </div>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#42221F] text-[#F87168] border border-[#F87168]/30">
            <AlertTriangle className="h-4 w-4" />
          </span>
        </div>

        <div className="col-span-2 sm:col-span-1 rounded-lg border border-[#38414A] bg-[#22272B] p-3.5 flex items-start justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#8C9BAB]">
              SEO Reports
            </div>
            <div className="mt-1 flex items-baseline gap-1.5 tabular-nums">
              <span className="text-2xl font-extrabold text-[#4BCE97]">{kpis.seoDone}</span>
              <span className="text-xs font-semibold text-[#8C9BAB]">Done</span>
              <span className="text-[#38414A]">/</span>
              <span className="text-lg font-extrabold text-[#F5CD47]">{kpis.seoPending}</span>
              <span className="text-xs font-semibold text-[#8C9BAB]">Pending</span>
            </div>
            <div className="mt-0.5 text-[11px] text-[#8C9BAB]">Click table to toggle</div>
          </div>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1C2B41] text-[#579DFF] border border-[#579DFF]/30">
            <FileCheck2 className="h-4 w-4" />
          </span>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#2C333A] bg-[#161A1D] p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-56">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8C9BAB]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search client, domain, focus..."
              className="h-8 w-full rounded border border-[#38414A] bg-[#22272B] pl-8 pr-2.5 text-[12px] text-[#DEE4EA] placeholder:text-[#8C9BAB] focus:border-[#579DFF] focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="h-8 rounded border border-[#38414A] bg-[#22272B] px-2.5 text-[12px] text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
          >
            <option value="all">Status: All</option>
            {SPACE_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            aria-label="Filter by platform"
            className="h-8 rounded border border-[#38414A] bg-[#22272B] px-2.5 text-[12px] text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
          >
            <option value="all">Platform: All</option>
            {["Custom HTML", "Next.js", "WordPress", "React App", "Shopify", "Wix"].map((pl) => (
              <option key={pl} value={pl}>
                {pl}
              </option>
            ))}
          </select>

          <select
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            aria-label="Filter by service"
            className="h-8 rounded border border-[#38414A] bg-[#22272B] px-2.5 text-[12px] text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
          >
            <option value="all">Service: All</option>
            {["SEO", "Ads", "Social", "Video", "GMB", "Dev"].map((sv) => (
              <option key={sv} value={sv}>
                {sv}
              </option>
            ))}
          </select>

          <select
            value={seoFilter}
            onChange={(e) => setSeoFilter(e.target.value)}
            aria-label="Filter by SEO report status"
            className="h-8 rounded border border-[#38414A] bg-[#22272B] px-2.5 text-[12px] text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
          >
            <option value="all">SEO Report: All</option>
            {SEO_REPORT_STATUSES.map((sr) => (
              <option key={sr} value={sr}>
                SEO: {sr}
              </option>
            ))}
          </select>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
                setPlatformFilter("all");
                setServiceFilter("all");
                setSeoFilter("all");
              }}
              className="inline-flex h-8 items-center gap-1 rounded px-2 text-[12px] font-semibold text-[#579DFF] hover:bg-[#1C2B41]"
            >
              <X className="h-3.5 w-3.5" /> Reset
            </button>
          )}
        </div>

        <span className="text-[12px] font-semibold text-[#8C9BAB] tabular-nums">
          Showing {filteredSpaces.length} of {spaces.length} clients
        </span>
      </div>

      {/* Interactive Client Matrix Table */}
      <div className="overflow-x-auto rounded-lg border border-[#38414A] bg-[#161A1D]">
        <table className="w-full min-w-[1280px] border-collapse text-left text-[12.5px]">
          <thead>
            <tr className="border-b border-[#2C333A] bg-[#1D2125] text-[11px] font-bold uppercase tracking-wider text-[#8C9BAB]">
              <th className="px-3 py-2.5 w-10">#</th>
              <th className="px-3 py-2.5 min-w-[190px]">Client / Site</th>
              <th className="px-3 py-2.5 w-36">URL</th>
              <th className="px-3 py-2.5 w-36">Niche</th>
              <th className="px-3 py-2.5 w-32">Platform</th>
              <th className="px-3 py-2.5 min-w-[170px]">Services Provided</th>
              <th className="px-3 py-2.5 w-32">Status</th>
              <th className="px-3 py-2.5 w-28">SEO Report</th>
              <th className="px-3 py-2.5 min-w-[150px]">Current Focus</th>
              <th className="px-3 py-2.5 min-w-[170px]">Schedule / Cadence</th>
              <th className="px-3 py-2.5 min-w-[150px]">Assigned / Notes</th>
              <th className="px-3 py-2.5 min-w-[120px]">Remarks</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2C333A] bg-[#22272B]">
            {filteredSpaces.map((sp, idx) => {
              const openCount = taskCountsBySpace.get(sp.id) || 0;
              return (
                <tr key={sp.id} className="hover:bg-[#282E33] transition-colors">
                  <td className="px-3 py-2.5 font-mono text-[11px] text-[#8C9BAB] tabular-nums">
                    {sp.orderIndex ?? idx + 1}
                  </td>

                  <td className="px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => selectSpace(sp.id, "board")}
                      className="group flex items-center gap-2 text-left"
                    >
                      <span className={`h-2 w-2 rounded-full shrink-0 ${getSpaceStatusDot(sp.status)}`} />
                      <span className="font-mono text-[11px] font-bold text-[#579DFF] tabular-nums">
                        {sp.key}
                      </span>
                      <span className="font-semibold text-[#DEE4EA] group-hover:text-[#579DFF] group-hover:underline">
                        {sp.name}
                      </span>
                      {openCount > 0 && (
                        <span className="rounded-full bg-[#1D2125] border border-[#38414A] px-1.5 py-0.2 text-[10px] font-bold text-[#8C9BAB] tabular-nums">
                          {openCount}
                        </span>
                      )}
                    </button>
                  </td>

                  <td className="px-3 py-2.5">
                    {sp.url ? (
                      <a
                        href={normalizeExternalUrl(sp.url)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[12px] text-[#579DFF] hover:text-[#85B8FF] hover:underline max-w-[140px]"
                        title={sp.url}
                      >
                        <span className="truncate">{sp.url}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    ) : (
                      <span className="text-[#8C9BAB]">—</span>
                    )}
                  </td>

                  <td className="px-3 py-2.5 text-[#B6C2CF]">{sp.niche || "—"}</td>
                  <td className="px-3 py-2.5 text-[#B6C2CF]">{sp.platform || "—"}</td>

                  <td className="px-3 py-2.5">
                    {sp.services && sp.services.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {sp.services.map((sv) => (
                          <span
                            key={sv}
                            className="rounded bg-[#1D2125] border border-[#38414A] px-1.5 py-0.5 text-[10px] font-semibold text-[#B6C2CF]"
                          >
                            {sv}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-[#8C9BAB]">—</span>
                    )}
                  </td>

                  <td className="px-3 py-2.5">
                    <select
                      value={sp.status}
                      onChange={async (e) => {
                        await updateSpace(sp.id, { status: e.target.value });
                        showToast(`${sp.name} status → ${e.target.value}`);
                      }}
                      aria-label={`Status for ${sp.name}`}
                      className={`h-7 w-full rounded border px-2 text-[11px] font-bold uppercase tracking-wide focus:border-[#579DFF] focus:outline-none cursor-pointer ${getStatusStyle(
                        sp.status
                      )}`}
                    >
                      {SPACE_STATUSES.map((st) => (
                        <option key={st} value={st} className="bg-[#22272B] text-[#DEE4EA]">
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="px-3 py-2.5">
                    <select
                      value={sp.seoReport || "N/A"}
                      onChange={async (e) => {
                        await updateSpace(sp.id, { seoReport: e.target.value });
                        showToast(`${sp.name} SEO Report → ${e.target.value}`);
                      }}
                      aria-label={`SEO Report for ${sp.name}`}
                      className={`h-7 w-full rounded border px-2 text-[11px] font-bold uppercase tracking-wide focus:border-[#579DFF] focus:outline-none cursor-pointer ${getStatusStyle(
                        sp.seoReport || "N/A"
                      )}`}
                    >
                      {SEO_REPORT_STATUSES.map((sr) => (
                        <option key={sr} value={sr} className="bg-[#22272B] text-[#DEE4EA]">
                          {sr}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="px-3 py-2.5 text-[#DEE4EA]">{sp.currentFocus || "—"}</td>
                  <td className="px-3 py-2.5 text-[#B6C2CF]">{sp.cadence || "—"}</td>
                  <td className="px-3 py-2.5 text-[#B6C2CF]">
                    {sp.notes || sp.assignedToName || "—"}
                  </td>
                  <td className="px-3 py-2.5">
                    {sp.remarks ? (
                      <span className="inline-flex items-center rounded bg-[#42221F] border border-[#F87168]/30 px-1.5 py-0.5 text-[11px] font-semibold text-[#F87168]">
                        {sp.remarks}
                      </span>
                    ) : (
                      <span className="text-[#8C9BAB]">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

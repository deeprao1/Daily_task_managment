import { firestoreSubscribe } from "../firebase";
import {
  AGENCY_LABELS,
  AGENCY_TEAMS,
  DEFAULT_COLUMNS,
  generateStarterTasksForSpaces,
  PLATFORMS,
  SEED_PROJECTS,
  SEO_REPORT_STATUSES,
  SPACE_STATUSES,
} from "../data/seedProjects";
import { normalizeRole } from "../utils/permissions";

export {
  AGENCY_LABELS,
  AGENCY_TEAMS,
  DEFAULT_COLUMNS,
  generateStarterTasksForSpaces,
  PLATFORMS,
  SEED_PROJECTS,
  SEO_REPORT_STATUSES,
  SPACE_STATUSES,
};

/* ---------------------------------------------------------------------- */
/* Storage Wrappers (Preserves existing window.storage + Firestore sync)  */
/* ---------------------------------------------------------------------- */

export async function storageGet(key, fallback) {
  try {
    const res = await window.storage.get(key, true);
    if (!res) return fallback;
    return JSON.parse(res.value);
  } catch (e) {
    return fallback;
  }
}

export async function storageSet(key, value) {
  try {
    await window.storage.set(key, JSON.stringify(value), true);
    return true;
  } catch (e) {
    console.error("storage set failed", key, e);
    return false;
  }
}

export function subscribeKey(key, callback) {
  return firestoreSubscribe(key, callback);
}

const SESSION_KEY = "workconsole_session_uid";

export function getStoredSessionUserId() {
  try {
    return window.localStorage.getItem(SESSION_KEY) || null;
  } catch {
    return null;
  }
}

export function setStoredSessionUserId(userId) {
  try {
    if (userId) window.localStorage.setItem(SESSION_KEY, userId);
    else window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore storage quota errors
  }
}

/* ---------------------------------------------------------------------- */
/* Date, CSV & ID Helpers                                                 */
/* ---------------------------------------------------------------------- */

export function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function offsetISO(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function uid(prefix = "id") {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function fmtShortDate(iso) {
  if (!iso) return "";
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function fmtDateTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function exportProjectsCSV(spaces) {
  const esc = (v) => {
    const s = String(v ?? "").replace(/\r?\n/g, " ");
    return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const headers = [
    "#",
    "Key",
    "Client / Project Name",
    "URL",
    "Niche",
    "Platform",
    "Services Provided",
    "Status",
    "SEO Report",
    "Current Focus",
    "Schedule / Cadence",
    "Assigned / Notes",
    "Projection",
    "Remarks",
  ];
  const rows = [...spaces]
    .sort((a, b) => (a.orderIndex ?? 999) - (b.orderIndex ?? 999))
    .map((sp, i) => [
      sp.orderIndex ?? i + 1,
      sp.key,
      sp.name,
      sp.url,
      sp.niche,
      sp.platform,
      (sp.services || []).join(", "),
      sp.status,
      sp.seoReport,
      sp.currentFocus,
      sp.cadence,
      sp.notes || sp.assignedToName || "",
      sp.projection || "",
      sp.remarks || "",
    ]);

  const csv = [headers, ...rows].map((r) => r.map(esc).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `agency-projects-${todayISO()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/* ---------------------------------------------------------------------- */
/* Constants & Schema Options                                             */
/* ---------------------------------------------------------------------- */

export const PRIORITIES = ["Highest", "High", "Medium", "Low"];
export const DEFAULT_LABELS = AGENCY_LABELS;
export const TEAMS = AGENCY_TEAMS;
export const DEFAULT_SPACE_ID = "proj-infique";

export const AVATAR_COLORS = [
  "from-[#579DFF] to-indigo-600",
  "from-blue-500 to-indigo-600",
  "from-emerald-500 to-teal-600",
  "from-violet-500 to-purple-600",
  "from-cyan-500 to-blue-600",
  "from-amber-500 to-orange-600",
  "from-pink-500 to-rose-600",
  "from-orange-500 to-red-600",
];

/* ---------------------------------------------------------------------- */
/* Team Seed Data with RBAC Roles                                         */
/* ---------------------------------------------------------------------- */

export const SEED_EMPLOYEES = [
  {
    id: "pawan",
    name: "Pawan Harish",
    email: "pawan@workconsole.io",
    role: "Founder & CEO",
    accessRole: "Super Admin",
    team: "Performance Ads",
    isAdmin: true,
    avatarColor: "from-[#579DFF] to-indigo-600",
    bio: "12+ years of tech agency experience leading business architecture and marketing horizons.",
    categories: ["Strategy", "Leadership", "Performance Ads", "Architecture"],
  },
  {
    id: "deepesh",
    name: "Deepesh Yadav",
    email: "deepesh@workconsole.io",
    role: "Head of Digital Strategy & SEO",
    accessRole: "Super Admin",
    team: "SEO",
    isAdmin: true,
    avatarColor: "from-blue-500 to-indigo-600",
    bio: "6+ years of experience engineering scalable web architectures and data-driven SEO strategies.",
    categories: ["SEO", "Indexing", "GMB", "Analytics"],
  },
  {
    id: "shivam",
    name: "Shivam Sharma",
    email: "shivam@workconsole.io",
    role: "Head of Development & Operations",
    accessRole: "Manager",
    team: "Dev",
    avatarColor: "from-emerald-500 to-teal-600",
    bio: "Specializes in full-stack ecosystems, site optimization, deployments, and database safety.",
    categories: ["Team Leadership", "Architecture", "Deployments", "Dev"],
  },
  {
    id: "pakhie",
    name: "Pakhie",
    email: "pakhie@workconsole.io",
    role: "Management",
    accessRole: "Manager",
    team: "Management",
    avatarColor: "from-pink-500 to-rose-600",
    bio: "Managing agency operations, client coordination, and cross-functional delivery schedules.",
    categories: ["Management", "Operations", "Client Coordination", "Reporting"],
  },
  {
    id: "manish",
    name: "Manish Kumar",
    email: "manish@workconsole.io",
    role: "Software Engineer & AI Developer",
    accessRole: "Team Member",
    team: "Dev",
    avatarColor: "from-violet-500 to-purple-600",
    bio: "Engineering intelligent, scalable, and high-performance digital solutions combining software dev and AI.",
    categories: ["AI", "React Native", "API Integration", "Dev"],
  },
  {
    id: "aryan",
    name: "Aryan Dadheech",
    email: "aryan@workconsole.io",
    role: "Software Development Engineer",
    accessRole: "Team Member",
    team: "Dev",
    avatarColor: "from-cyan-500 to-blue-600",
    bio: "Crafting modern user interfaces and cross-platform mobile experiences with React, Next.js, and React Native.",
    categories: ["React", "Next.js", "React Native", "UI Development"],
  },
  {
    id: "tushar",
    name: "Tushar Chaudhary",
    email: "tushar@workconsole.io",
    role: "SEO & Social Media Designer",
    accessRole: "Team Member",
    team: "Social & Video",
    avatarColor: "from-amber-500 to-orange-600",
    bio: "Driving digital growth through strategic SEO, engaging social media creatives, and data-driven content.",
    categories: ["SEO", "Social", "Shopify", "Design"],
  },
  {
    id: "somya",
    name: "Somya",
    email: "somya@workconsole.io",
    role: "Video Editor & Creative Director",
    accessRole: "Team Member",
    team: "Social & Video",
    avatarColor: "from-orange-500 to-red-600",
    bio: "Telling stories through video, from reels to brand films, turning raw footage into memorable narratives.",
    categories: ["Video", "Shoot", "Reels", "Creative Direction"],
  },
  {
    id: "client-infique",
    name: "Infique Client",
    email: "client@infiqueclasses.com",
    role: "Client Stakeholder",
    accessRole: "Client / Viewer",
    clientSpaceId: "proj-infique",
    team: "Client",
    avatarColor: "from-slate-500 to-slate-700",
    bio: "Client stakeholder access scoped strictly to Infique Classes.",
    categories: ["Review", "Requests"],
  },
];

/* ---------------------------------------------------------------------- */
/* Data Normalization & Compatibility Mappers                             */
/* ---------------------------------------------------------------------- */

function deriveSpaceKey(name, fallbackIndex = 1) {
  if (!name) return `SP${fallbackIndex}`;
  const words = name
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
  return (words[0] || `SP${fallbackIndex}`).slice(0, 3).toUpperCase();
}

function defaultAssignedMembersForSpace(space) {
  const members = ["pawan", "deepesh", "shivam", "pakhie"];
  const svcText = (Array.isArray(space.services) ? space.services : []).join(" ").toLowerCase();
  const platText = (space.platform || "").toLowerCase();

  if (svcText.includes("seo") || svcText.includes("social") || platText.includes("shopify")) {
    members.push("tushar");
  }
  if (svcText.includes("video") || svcText.includes("shoot")) {
    members.push("somya");
  }
  if (
    platText.includes("react") ||
    platText.includes("next") ||
    svcText.includes("technical") ||
    space.status === "Site Down"
  ) {
    members.push("manish", "aryan");
  }
  if (space.id === "proj-infique") {
    members.push("client-infique");
  }
  return Array.from(new Set(members));
}

export function normalizeEmployee(emp) {
  const accessRole = normalizeRole(
    emp.accessRole || (emp.isAdmin ? "Super Admin" : "Team Member")
  );
  return {
    ...emp,
    accessRole,
    isAdmin: accessRole === "Super Admin",
    email: emp.email || "",
  };
}

export function normalizeStatus(status) {
  if (!status) return "To Do";
  const s = String(status).trim();
  if (s === "Todo" || s === "Pending" || s === "To Do") return "To Do";
  if (s === "Completed" || s === "Done") return "Done";
  if (s === "In Progress" || s === "Blocked") return "In Progress";
  if (s === "In Review") return "In Review";
  return s;
}

export function normalizePriority(priority) {
  if (!priority) return "Medium";
  if (PRIORITIES.includes(priority)) return priority;
  return "Medium";
}

export function normalizeSpace(space, idx = 0) {
  const seedMatch = SEED_PROJECTS.find(
    (sp) =>
      sp.id === space.id ||
      (space.key && sp.key === space.key) ||
      (space.name && sp.name.toLowerCase() === space.name.toLowerCase())
  );

  const key = space.key || seedMatch?.key || deriveSpaceKey(space.name, idx + 1);
  const rawServices = space.services ?? seedMatch?.services ?? [];
  const services = Array.isArray(rawServices)
    ? rawServices
    : String(rawServices)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

  const merged = {
    ...seedMatch,
    ...space,
    key,
    orderIndex: space.orderIndex ?? seedMatch?.orderIndex ?? idx + 1,
    url: space.url ?? seedMatch?.url ?? "",
    niche: space.niche ?? seedMatch?.niche ?? "",
    platform: space.platform ?? seedMatch?.platform ?? "",
    services,
    status: SPACE_STATUSES.includes(space.status)
      ? space.status
      : seedMatch?.status || "Active",
    seoReport: SEO_REPORT_STATUSES.includes(space.seoReport)
      ? space.seoReport
      : seedMatch?.seoReport || "N/A",
    currentFocus: space.currentFocus ?? seedMatch?.currentFocus ?? "",
    cadence: space.cadence ?? seedMatch?.cadence ?? "",
    assignedToName: space.assignedToName ?? seedMatch?.assignedToName ?? "",
    notes: space.notes ?? seedMatch?.notes ?? "",
    projection: space.projection ?? seedMatch?.projection ?? "",
    remarks: space.remarks ?? seedMatch?.remarks ?? "",
    starred: space.starred !== undefined ? Boolean(space.starred) : Boolean(seedMatch?.starred),
    columns: Array.isArray(space.columns) && space.columns.length ? space.columns : DEFAULT_COLUMNS,
    epics: Array.isArray(space.epics) ? space.epics : seedMatch?.epics || [],
  };

  merged.assignedMemberIds = Array.isArray(space.assignedMemberIds)
    ? space.assignedMemberIds
    : defaultAssignedMembersForSpace(merged);

  return merged;
}

export function normalizeTask(task, spacesMap, keyCounters) {
  const spaceId = task.spaceId || task.projectId || DEFAULT_SPACE_ID;
  const space = spacesMap.get(spaceId);
  const prefix = space?.key || "INF";
  let key = task.key;
  if (!key) {
    const nextNum = (keyCounters.get(prefix) || 0) + 1;
    keyCounters.set(prefix, nextNum);
    key = `${prefix}-${nextNum}`;
  } else {
    const match = String(key).match(/^([A-Z0-9]+)-(\d+)$/);
    if (match) {
      const n = Number(match[2]);
      keyCounters.set(match[1], Math.max(keyCounters.get(match[1]) || 0, n));
    }
  }

  const normalizedStatus = normalizeStatus(task.status);
  const assigneeId = task.assigneeId !== undefined ? task.assigneeId : task.assignedTo || "";

  return {
    ...task,
    key,
    spaceId,
    projectId: spaceId,
    status: normalizedStatus,
    priority: normalizePriority(task.priority),
    assigneeId,
    assignedTo: assigneeId,
    starred: Boolean(task.starred),
    labels: Array.isArray(task.labels)
      ? task.labels
      : task.status === "Blocked"
      ? ["Bug"]
      : [],
    subtasks: Array.isArray(task.subtasks) ? task.subtasks : [],
    attachments: Array.isArray(task.attachments) ? task.attachments : [],
    linkedItems: Array.isArray(task.linkedItems) ? task.linkedItems : [],
    comments: Array.isArray(task.comments) ? task.comments : [],
    history: Array.isArray(task.history) ? task.history : [],
    watchers: Array.isArray(task.watchers) ? task.watchers : [],
    epicId: task.epicId || "",
    team: task.team || "",
    startDate: task.startDate || (task.createdAt ? task.createdAt.slice(0, 10) : todayISO()),
    dueDate: task.dueDate || "",
    reporterId: task.reporterId || "pawan",
    order: typeof task.order === "number" ? task.order : 0,
    createdAt: task.createdAt || new Date().toISOString(),
    updatedAt: task.updatedAt || task.createdAt || new Date().toISOString(),
  };
}

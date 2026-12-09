import { where } from "firebase/firestore";
import {
  firestoreGet,
  fsBatchWrite,
  fsDeleteDoc,
  fsGetCollection,
  fsGetDoc,
  fsGetDocByPath,
  fsSetDoc,
  fsSetDocByPath,
  fsSubscribeCollection,
  fsSubscribeDocByPath,
} from "../firebase";
import {
  AGENCY_LABELS,
  DEFAULT_COLUMNS,
  generateStarterTasksForSpaces,
  SEED_PROJECTS,
} from "../data/seedProjects";
import { normalizeRole } from "../utils/permissions";
import {
  AVATAR_COLORS,
  normalizeEmployee,
  normalizeSpace,
  normalizeTask,
  SEED_EMPLOYEES,
  todayISO,
} from "./storageService";

export const BOOTSTRAP_ADMIN_EMAIL = "ydeepesh0369@gmail.com";

/* ---------------------------------------------------------------------- */
/* Strict Schema Sanitizers (100% aligned with firestore.rules)           */
/* ---------------------------------------------------------------------- */

export function toFirestoreUser(u) {
  const now = new Date().toISOString();
  return {
    uid: String(u.uid || ""),
    memberId: String(u.memberId || u.id || u.uid || ""),
    email: String(u.email || "").trim().toLowerCase(),
    name: String(u.name || "Team User").slice(0, 100),
    accessRole: normalizeRole(u.accessRole || "Team Member"),
    role: String(u.role || "Team Member").slice(0, 100),
    team: String(u.team || "SEO").slice(0, 60),
    clientSpaceId: String(u.clientSpaceId || "").slice(0, 100),
    avatarColor: String(u.avatarColor || AVATAR_COLORS[0]).slice(0, 100),
    createdAt: String(u.createdAt || now),
    updatedAt: String(u.updatedAt || now),
  };
}

export function toFirestoreMember(m) {
  const now = new Date().toISOString();
  return {
    id: String(m.id || m.uid || ""),
    uid: String(m.uid || ""),
    name: String(m.name || "Team Member").slice(0, 100),
    role: String(m.role || "Team Member").slice(0, 100),
    accessRole: normalizeRole(m.accessRole || "Team Member"),
    team: String(m.team || "SEO").slice(0, 60),
    avatarColor: String(m.avatarColor || AVATAR_COLORS[0]).slice(0, 100),
    bio: String(m.bio || "").slice(0, 1000),
    categories: Array.isArray(m.categories) ? m.categories.slice(0, 20).map(String) : [],
    clientSpaceId: String(m.clientSpaceId || "").slice(0, 100),
    updatedAt: String(m.updatedAt || now),
  };
}

export function toFirestoreInvite(inv, actorUid = "") {
  const now = new Date().toISOString();
  return {
    email: String(inv.email || "").trim().toLowerCase(),
    memberId: String(inv.memberId || inv.id || ""),
    name: String(inv.name || "Team Member").slice(0, 100),
    accessRole: normalizeRole(inv.accessRole || "Team Member"),
    role: String(inv.role || "Team Member").slice(0, 100),
    team: String(inv.team || "SEO").slice(0, 60),
    avatarColor: String(inv.avatarColor || AVATAR_COLORS[0]).slice(0, 100),
    bio: String(inv.bio || "").slice(0, 1000),
    categories: Array.isArray(inv.categories) ? inv.categories.slice(0, 20).map(String) : [],
    clientSpaceId: String(inv.clientSpaceId || "").slice(0, 100),
    assignedSpaceIds: Array.isArray(inv.assignedSpaceIds)
      ? inv.assignedSpaceIds.slice(0, 200).map(String)
      : [],
    createdBy: String(inv.createdBy || actorUid || ""),
    createdAt: String(inv.createdAt || now),
    updatedAt: now,
  };
}

export function toFirestoreProject(p) {
  const now = new Date().toISOString();
  const cols =
    Array.isArray(p.columns) && p.columns.length > 0 ? p.columns.slice(0, 20) : DEFAULT_COLUMNS;
  return {
    id: String(p.id || ""),
    orderIndex: typeof p.orderIndex === "number" ? p.orderIndex : 1,
    key: String(p.key || "PRJ").slice(0, 16),
    name: String(p.name || "Untitled Project").slice(0, 120),
    description: String(p.description || "").slice(0, 2000),
    url: String(p.url || "").slice(0, 300),
    niche: String(p.niche || "").slice(0, 120),
    platform: String(p.platform || "").slice(0, 80),
    services: Array.isArray(p.services) ? p.services.slice(0, 25).map(String) : [],
    status: ["Active", "On Hold", "Stopped", "Site Down"].includes(p.status) ? p.status : "Active",
    seoReport: ["Done", "Pending", "N/A"].includes(p.seoReport) ? p.seoReport : "N/A",
    currentFocus: String(p.currentFocus || "").slice(0, 300),
    cadence: String(p.cadence || "").slice(0, 300),
    assignedToName: String(p.assignedToName || "").slice(0, 120),
    notes: String(p.notes || "").slice(0, 2000),
    projection: String(p.projection || "").slice(0, 500),
    remarks: String(p.remarks || "").slice(0, 1000),
    color: String(p.color || "bg-[#579DFF]").slice(0, 80),
    starred: Boolean(p.starred),
    restrictManagers: Boolean(p.restrictManagers),
    assignedMemberIds: Array.isArray(p.assignedMemberIds)
      ? p.assignedMemberIds.slice(0, 100).map(String)
      : [],
    columns: cols,
    epics: Array.isArray(p.epics) ? p.epics.slice(0, 50) : [],
    createdAt: String(p.createdAt || now),
    updatedAt: String(p.updatedAt || now),
  };
}

export function toFirestoreTask(t) {
  const now = new Date().toISOString();
  const spaceId = String(t.spaceId || t.projectId || "proj-infique");
  return {
    id: String(t.id || ""),
    key: String(t.key || "TSK-1").slice(0, 30),
    title: String(t.title || "Untitled task").slice(0, 300),
    description: String(t.description || "").slice(0, 10000),
    spaceId,
    projectId: spaceId,
    status: String(t.status || "To Do").slice(0, 60),
    priority: ["Highest", "High", "Medium", "Low"].includes(t.priority) ? t.priority : "Medium",
    assigneeId: String(t.assigneeId || "").slice(0, 128),
    assignedTo: String(t.assignedTo ?? t.assigneeId ?? "").slice(0, 128),
    reporterId: String(t.reporterId || "").slice(0, 128),
    epicId: String(t.epicId || "").slice(0, 100),
    team: String(t.team || "").slice(0, 80),
    labels: Array.isArray(t.labels) ? t.labels.slice(0, 30).map(String) : [],
    starred: Boolean(t.starred),
    createdViaForm: Boolean(t.createdViaForm),
    startDate: String(t.startDate || "").slice(0, 40),
    dueDate: String(t.dueDate || "").slice(0, 40),
    subtasks: Array.isArray(t.subtasks) ? t.subtasks.slice(0, 100) : [],
    attachments: Array.isArray(t.attachments) ? t.attachments.slice(0, 50) : [],
    linkedItems: Array.isArray(t.linkedItems) ? t.linkedItems.slice(0, 50) : [],
    comments: Array.isArray(t.comments) ? t.comments.slice(0, 200) : [],
    history: Array.isArray(t.history) ? t.history.slice(0, 300) : [],
    watchers: Array.isArray(t.watchers) ? t.watchers.slice(0, 100).map(String) : [],
    order: typeof t.order === "number" ? t.order : 0,
    createdAt: String(t.createdAt || now),
    updatedAt: String(t.updatedAt || now),
  };
}

export function toFirestoreDoc(d) {
  const now = new Date().toISOString();
  return {
    id: String(d.id || ""),
    spaceId: String(d.spaceId || "proj-infique"),
    title: String(d.title || "Untitled page").slice(0, 200),
    content: String(d.content || "").slice(0, 50000),
    authorId: String(d.authorId || ""),
    createdAt: String(d.createdAt || now),
    updatedAt: String(d.updatedAt || now),
  };
}

export function toFirestoreForm(spaceId, cfg) {
  return {
    spaceId: String(spaceId),
    title: String(cfg.title || "Task Request").slice(0, 160),
    description: String(cfg.description || "").slice(0, 1000),
    targetColumn: String(cfg.targetColumn || "To Do").slice(0, 60),
    fields: Array.isArray(cfg.fields) ? cfg.fields.slice(0, 20) : [],
    updatedAt: new Date().toISOString(),
  };
}

export function toFirestoreSettings(s) {
  return {
    reportDeadline: String(s.reportDeadline || "18:30").slice(0, 20),
    reminderMessage: String(s.reminderMessage || "").slice(0, 500),
    customLabels: Array.isArray(s.customLabels)
      ? s.customLabels.slice(0, 60).map(String)
      : AGENCY_LABELS,
    migratedFromLegacy: Boolean(s.migratedFromLegacy),
    seededMembersV1: Boolean(s.seededMembersV1),
    updatedAt: new Date().toISOString(),
  };
}

export function toFirestoreUserPrefs(p) {
  return {
    sidebarCollapsed: Boolean(p.sidebarCollapsed),
    compactView: Boolean(p.compactView),
    customLabels: Array.isArray(p.customLabels)
      ? p.customLabels.slice(0, 60).map(String)
      : AGENCY_LABELS,
    recentSpaceIds: Array.isArray(p.recentSpaceIds) ? p.recentSpaceIds.slice(0, 20).map(String) : [],
    recentTaskIds: Array.isArray(p.recentTaskIds) ? p.recentTaskIds.slice(0, 30).map(String) : [],
    sidebarSections: p.sidebarSections && typeof p.sidebarSections === "object" ? p.sidebarSections : {},
    updatedAt: new Date().toISOString(),
  };
}

/* ---------------------------------------------------------------------- */
/* Auth User <-> Firestore Profile Resolution                             */
/* ---------------------------------------------------------------------- */

export async function resolveOrCreateUserProfile(firebaseUser) {
  if (!firebaseUser) return null;

  const emailLower = String(firebaseUser.email || "").trim().toLowerCase();
  const isBootstrapOwner = emailLower === BOOTSTRAP_ADMIN_EMAIL;
  const now = new Date().toISOString();

  let userDoc = await fsGetDoc("users", firebaseUser.uid);

  if (!userDoc) {
    const invite = emailLower ? await fsGetDoc("invites", emailLower) : null;
    const seedMatch = SEED_EMPLOYEES.find((e) => e.email.toLowerCase() === emailLower);

    const memberId = isBootstrapOwner
      ? "deepesh"
      : invite?.memberId || firebaseUser.uid;

    const accessRole = isBootstrapOwner
      ? "Super Admin"
      : invite?.accessRole || "Team Member";

    const profile = toFirestoreUser({
      uid: firebaseUser.uid,
      memberId,
      email: emailLower,
      name:
        firebaseUser.displayName ||
        invite?.name ||
        (isBootstrapOwner ? "Deepesh Yadav" : seedMatch?.name) ||
        emailLower.split("@")[0] ||
        "Team User",
      accessRole,
      role: invite?.role || (isBootstrapOwner ? "Head of Digital Strategy & SEO" : "Team Member"),
      team: invite?.team || (isBootstrapOwner ? "SEO" : "SEO"),
      clientSpaceId: invite?.clientSpaceId || "",
      avatarColor:
        invite?.avatarColor ||
        (isBootstrapOwner ? "from-blue-500 to-indigo-600" : AVATAR_COLORS[0]),
      createdAt: now,
      updatedAt: now,
    });

    await fsSetDoc("users", firebaseUser.uid, profile);

    // Ensure non-PII public member profile exists / links UID
    const existingMember = await fsGetDoc("members", memberId);
    if (!existingMember) {
      await fsSetDoc(
        "members",
        memberId,
        toFirestoreMember({
          id: memberId,
          uid: firebaseUser.uid,
          name: profile.name,
          role: profile.role,
          accessRole: profile.accessRole,
          team: profile.team,
          avatarColor: profile.avatarColor,
          bio: invite?.bio || (isBootstrapOwner ? "Agency Strategist & Super Admin" : ""),
          categories: invite?.categories || ["Workspace"],
          clientSpaceId: profile.clientSpaceId,
          updatedAt: now,
        })
      );
    } else if (!existingMember.uid) {
      await fsSetDoc(
        "members",
        memberId,
        { uid: firebaseUser.uid, updatedAt: now },
        true
      );
    }

    userDoc = profile;
  } else if (isBootstrapOwner && userDoc.accessRole !== "Super Admin") {
    const upgraded = toFirestoreUser({
      ...userDoc,
      accessRole: "Super Admin",
      updatedAt: now,
    });
    await fsSetDoc("users", firebaseUser.uid, upgraded, true);
    userDoc = upgraded;
  }

  return {
    ...userDoc,
    id: userDoc.memberId || userDoc.uid,
    uid: firebaseUser.uid,
    emailVerified: Boolean(firebaseUser.emailVerified),
    isAdmin: userDoc.accessRole === "Super Admin",
  };
}

/* ---------------------------------------------------------------------- */
/* Seed / One-Time Legacy Migration in Firestore                          */
/* ---------------------------------------------------------------------- */

export async function ensureSeedOrMigrateFirestore(currentUser, seedDocs) {
  const role = normalizeRole(currentUser?.accessRole);
  const canBootstrap = role === "Super Admin" || role === "Manager";
  if (!canBootstrap) return null;

  const [existingProjects, existingMembers, settingsDoc] = await Promise.all([
    fsGetCollection("projects"),
    fsGetCollection("members"),
    fsGetDoc("workspace_settings", "general"),
  ]);

  const ops = [];
  const existingMemberIds = new Set((existingMembers || []).map((m) => m.id));

  // Seed any missing agency team members (and their invites for Super Admin)
  if (!settingsDoc?.seededMembersV1 || existingMemberIds.size <= 1) {
    SEED_EMPLOYEES.forEach((emp) => {
      const norm = normalizeEmployee(emp);
      if (!existingMemberIds.has(norm.id)) {
        ops.push({
          type: "set",
          collection: "members",
          id: norm.id,
          data: toFirestoreMember(norm),
        });
      }
      if (role === "Super Admin" && norm.email && norm.id !== "deepesh") {
        ops.push({
          type: "set",
          collection: "invites",
          id: norm.email.toLowerCase(),
          data: toFirestoreInvite({ ...norm, memberId: norm.id }, currentUser?.uid),
          merge: true,
        });
      }
    });

    if (role === "Super Admin") {
      ops.push({
        type: "set",
        collection: "workspace_settings",
        id: "general",
        data: toFirestoreSettings({
          ...(settingsDoc || {}),
          seededMembersV1: true,
        }),
        merge: true,
      });
    }
  }

  // Migrate legacy work_system_data or seed 21 projects if projects collection is empty
  if (!existingProjects || existingProjects.length === 0) {
    const [legacyProj, legacyTasks, legacyDocs, legacyForms, legacySettings] = await Promise.all([
      firestoreGet("projects", null),
      firestoreGet("tasks", null),
      firestoreGet("space_docs", null),
      firestoreGet("space_forms", null),
      firestoreGet("settings", null),
    ]);

    const useLegacy = Array.isArray(legacyProj) && legacyProj.length > 0;
    const rawSpaces = useLegacy ? legacyProj : SEED_PROJECTS;
    const normSpaces = rawSpaces.map((p, idx) => normalizeSpace(p, idx));
    const spacesMap = new Map(normSpaces.map((s) => [s.id, s]));

    normSpaces.forEach((sp) => {
      ops.push({
        type: "set",
        collection: "projects",
        id: sp.id,
        data: toFirestoreProject(sp),
      });
    });

    const rawTasks =
      Array.isArray(legacyTasks) && legacyTasks.length > 0
        ? legacyTasks
        : generateStarterTasksForSpaces(normSpaces, SEED_EMPLOYEES);

    const keyCounters = new Map();
    rawTasks.forEach((t, idx) => {
      const nt = normalizeTask(t, spacesMap, keyCounters);
      if (typeof t.order !== "number") nt.order = idx;
      ops.push({
        type: "set",
        collection: "tasks",
        id: nt.id,
        data: toFirestoreTask(nt),
      });
    });

    const docsToWrite =
      Array.isArray(legacyDocs) && legacyDocs.length > 0 ? legacyDocs : seedDocs;
    docsToWrite.forEach((d) => {
      ops.push({
        type: "set",
        collection: "docs",
        id: d.id,
        data: toFirestoreDoc(d),
      });
    });

    if (legacyForms && typeof legacyForms === "object") {
      Object.entries(legacyForms).forEach(([spaceId, cfg]) => {
        ops.push({
          type: "set",
          collection: "forms",
          id: spaceId,
          data: toFirestoreForm(spaceId, cfg),
        });
      });
    }

    if (role === "Super Admin") {
      ops.push({
        type: "set",
        collection: "workspace_settings",
        id: "general",
        data: toFirestoreSettings({
          ...(legacySettings || {}),
          migratedFromLegacy: useLegacy,
        }),
      });
    }
  }

  if (ops.length > 0) {
    await fsBatchWrite(ops);
  }
  return true;
}

/* ---------------------------------------------------------------------- */
/* Scoped Real-Time Subscriptions (Compatible with Firestore Rules!)      */
/* ---------------------------------------------------------------------- */

export function subscribeProjectsForUser(user, onData) {
  const role = normalizeRole(user?.accessRole);
  if (role === "Super Admin") {
    return fsSubscribeCollection("projects", [], onData);
  }

  const ids = Array.from(new Set([user?.uid, user?.memberId, user?.id].filter(Boolean))).slice(0, 10);

  if (role === "Manager") {
    const buckets = { open: [], assigned: [] };
    const emit = () => {
      const merged = new Map();
      [...buckets.open, ...buckets.assigned].forEach((p) => merged.set(p.id, p));
      onData(Array.from(merged.values()));
    };
    const unsubOpen = fsSubscribeCollection(
      "projects",
      [where("restrictManagers", "==", false)],
      (rows) => {
        buckets.open = rows;
        emit();
      }
    );
    const unsubAssigned = ids.length
      ? fsSubscribeCollection(
          "projects",
          [where("assignedMemberIds", "array-contains-any", ids)],
          (rows) => {
            buckets.assigned = rows;
            emit();
          }
        )
      : () => {};

    return () => {
      unsubOpen();
      unsubAssigned();
    };
  }

  if (!ids.length) {
    onData([]);
    return () => {};
  }

  return fsSubscribeCollection(
    "projects",
    [where("assignedMemberIds", "array-contains-any", ids)],
    onData
  );
}

/**
 * For Team Members & Clients, chunk spaceIds in batches of 8 (`in` filter)
 * so every Firestore query evaluates <= 9 get() calls (under Firestore's 10 limit).
 */
export function subscribeSpaceScopedCollection(collectionName, user, spaceIds, onData) {
  const role = normalizeRole(user?.accessRole);
  if (role === "Super Admin") {
    return fsSubscribeCollection(collectionName, [], onData);
  }

  const uniqueIds = Array.from(new Set(spaceIds.filter(Boolean)));
  if (uniqueIds.length === 0) {
    onData([]);
    return () => {};
  }

  const CHUNK = 8;
  const chunks = [];
  for (let i = 0; i < uniqueIds.length; i += CHUNK) {
    chunks.push(uniqueIds.slice(i, i + CHUNK));
  }

  const chunkResults = new Map();
  const emit = () => {
    const merged = new Map();
    chunks.forEach((_, idx) => {
      (chunkResults.get(idx) || []).forEach((item) => merged.set(item.id, item));
    });
    onData(Array.from(merged.values()));
  };

  const unsubs = chunks.map((chunk, idx) =>
    fsSubscribeCollection(
      collectionName,
      [where("spaceId", "in", chunk)],
      (rows) => {
        chunkResults.set(idx, rows);
        emit();
      }
    )
  );

  return () => {
    unsubs.forEach((u) => u());
  };
}

export async function saveUserPrefsToFirestore(uid, prefs) {
  if (!uid) return false;
  return fsSetDocByPath(["users", uid, "preferences", "workspace"], toFirestoreUserPrefs(prefs), true);
}

export async function getUserPrefsFromFirestore(uid) {
  if (!uid) return null;
  return fsGetDocByPath(["users", uid, "preferences", "workspace"]);
}

export function subscribeUserPrefsFromFirestore(uid, cb) {
  if (!uid) return () => {};
  return fsSubscribeDocByPath(["users", uid, "preferences", "workspace"], cb);
}

export async function saveGlobalSettingsToFirestore(settings, customLabels) {
  return fsSetDoc(
    "workspace_settings",
    "general",
    toFirestoreSettings({ ...settings, customLabels }),
    true
  );
}

export function subscribeGlobalSettingsFromFirestore(cb) {
  return fsSubscribeDocByPath(["workspace_settings", "general"], cb);
}

export {
  fsBatchWrite,
  fsDeleteDoc,
  fsGetCollection,
  fsGetDoc,
  fsSetDoc,
  fsSubscribeCollection,
  todayISO,
};

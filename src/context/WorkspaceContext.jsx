import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  firebaseCreateMemberAccount,
  firebaseSendPasswordReset,
  firebaseSignIn,
  firebaseSignOut,
  firebaseSignUp,
  subscribeAuthState,
} from "../firebase";
import {
  AGENCY_LABELS,
  DEFAULT_SPACE_ID,
  generateStarterTasksForSpaces,
  normalizeEmployee,
  normalizeSpace,
  normalizeStatus,
  normalizeTask,
  SEED_EMPLOYEES,
  SEED_PROJECTS,
  todayISO,
  uid,
} from "../services/storageService";
import {
  ensureSeedOrMigrateFirestore,
  fsBatchWrite,
  fsDeleteDoc,
  fsGetDoc,
  fsSetDoc,
  fsSubscribeCollection,
  getUserPrefsFromFirestore,
  resolveOrCreateUserProfile,
  saveGlobalSettingsToFirestore,
  saveUserPrefsToFirestore,
  subscribeGlobalSettingsFromFirestore,
  subscribeProjectsForUser,
  subscribeSpaceScopedCollection,
  subscribeUserPrefsFromFirestore,
  toFirestoreDoc,
  toFirestoreForm,
  toFirestoreInvite,
  toFirestoreMember,
  toFirestoreProject,
  toFirestoreTask,
  toFirestoreUser,
} from "../services/firestoreBackend";
import { DEFAULT_COLUMNS } from "../data/seedProjects";
import { can, getUserRole, getVisibleProjects } from "../utils/permissions";
import { useToast } from "./ToastContext";

const WorkspaceContext = createContext(null);

function defaultFormConfig(space) {
  return {
    spaceId: space?.id || DEFAULT_SPACE_ID,
    title: `${space?.name || "Client"} Task Request`,
    description:
      "Submit an SEO update, bug fix, ad campaign, or content request directly to To Do.",
    targetColumn: "To Do",
    fields: [
      {
        id: "title",
        label: "Summary",
        type: "text",
        required: true,
        enabled: true,
        placeholder: "Brief summary of what needs to be done",
      },
      {
        id: "description",
        label: "Description",
        type: "textarea",
        required: false,
        enabled: true,
        placeholder: "Links, keywords, context, or acceptance criteria",
      },
      { id: "priority", label: "Priority", type: "select", required: true, enabled: true },
      { id: "assigneeId", label: "Assignee", type: "assignee", required: false, enabled: true },
      { id: "dueDate", label: "Due Date", type: "date", required: false, enabled: true },
      { id: "labels", label: "Labels", type: "labels", required: false, enabled: true },
    ],
  };
}

function buildSeedDocs() {
  const now = new Date().toISOString();
  return [
    {
      id: "doc-inf-cadence",
      spaceId: "proj-infique",
      title: "Infique Classes — 5-Day & Wednesday Indexing Log",
      content:
        "# Indexing & Keyword Cadence\n\n- **Schedule:** Every Wednesday indexing + pages with new keywords\n- **Focus:** Every 5 days Search Console URL inspection\n\n## Checklist\n1. Submit newly published blog & course pages\n2. Track organic keyword ranking movement\n3. Update monthly SEO report status",
      authorId: "deepesh",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "doc-kcs-gmb",
      spaceId: "proj-kings-court",
      title: "Kings Court — Wednesday SEO & GMB Checklist",
      content:
        "# Wednesday Cadence\n\n- Publish or optimize weekly SEO blog posts\n- Post GMB review replies enriched with local school & pre-school keywords\n- Verify map pack visibility",
      authorId: "deepesh",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "doc-chd-images",
      spaceId: "proj-chisel-drop",
      title: "Chisel Drop — Shopify & AI Imagery SOP",
      content:
        "# Daily Image & Shopify Window\n\n- **Schedule:** 10:30 - 12:00\n- **Rule:** Chisel drop image 10:30 to 12:00; AI image 8 only\n- Optimize Shopify collection titles, alt text, and meta tags.",
      authorId: "tushar",
      createdAt: now,
      updatedAt: now,
    },
  ];
}

const DEFAULT_PREFS = {
  sidebarCollapsed: false,
  compactView: false,
  customLabels: AGENCY_LABELS,
  recentSpaceIds: ["proj-infique", "proj-jec", "proj-medical365", "proj-chisel-drop"],
  recentTaskIds: [],
  sidebarSections: {
    forYou: true,
    recent: true,
    starred: true,
    dashboards: true,
    filters: true,
    teams: true,
  },
};

export function WorkspaceProvider({ children }) {
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [actualUser, setActualUser] = useState(null);
  const [previewRole, setPreviewRole] = useState(null);

  const [members, setMembers] = useState([]);
  const [invites, setInvites] = useState([]);
  const [userDocs, setUserDocs] = useState([]);
  const [spaces, setSpaces] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [reports] = useState([]);
  const [docs, setDocs] = useState([]);
  const [formConfigs, setFormConfigs] = useState({});
  const [prefs, setPrefs] = useState(DEFAULT_PREFS);
  const [settings, setSettings] = useState({
    reportDeadline: "18:30",
    reminderMessage:
      "Your daily work report has not been submitted. Please submit it before the reporting deadline.",
  });

  // Navigation & UI state
  const [activeSpaceId, setActiveSpaceId] = useState(DEFAULT_SPACE_ID);
  const [activeTab, setActiveTab] = useState("board");
  const [globalSection, setGlobalSection] = useState("dashboards");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [fullscreenMode, setFullscreenMode] = useState(false);

  // Board filters & grouping
  const [boardSearch, setBoardSearch] = useState("");
  const [assigneeFilter, setAssigneeFilter] = useState(null);
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [labelFilter, setLabelFilter] = useState("all");
  const [epicFilter, setEpicFilter] = useState("all");
  const [dueFilter, setDueFilter] = useState("all");
  const [groupBy, setGroupBy] = useState("none");

  // Modals & notifications
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [createModalState, setCreateModalState] = useState({ open: false, defaults: {} });
  const [projectModalState, setProjectModalState] = useState({
    open: false,
    mode: "create",
    space: null,
  });
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [customizeSidebarOpen, setCustomizeSidebarOpen] = useState(false);
  const [confirmState, setConfirmState] = useState(null);
  const [activityNotifications, setActivityNotifications] = useState([]);
  const [dismissedNotifIds, setDismissedNotifIds] = useState([]);

  const pendingDisplayNameRef = useRef("");

  const updatePrefs = useCallback(
    async (patchOrUpdater) => {
      setPrefs((prev) => {
        const next =
          typeof patchOrUpdater === "function"
            ? patchOrUpdater(prev)
            : { ...prev, ...patchOrUpdater };
        if (actualUser?.uid) {
          saveUserPrefsToFirestore(actualUser.uid, next);
        }
        return next;
      });
    },
    [actualUser?.uid]
  );

  // 1. Firebase Auth listener + initial Firestore bootstrap & top-level subscriptions
  useEffect(() => {
    let active = true;
    let baseUnsubs = [];

    const clearBaseSubs = () => {
      baseUnsubs.forEach((u) => {
        if (typeof u === "function") u();
      });
      baseUnsubs = [];
    };

    const unsubAuth = subscribeAuthState(async (fbUser) => {
      clearBaseSubs();

      if (!fbUser) {
        if (!active) return;
        setActualUser(null);
        setPreviewRole(null);
        setMembers([]);
        setInvites([]);
        setUserDocs([]);
        setSpaces([]);
        setTasks([]);
        setDocs([]);
        setFormConfigs({});
        setPrefs(DEFAULT_PREFS);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const userWithFallbackName =
          fbUser.displayName || !pendingDisplayNameRef.current
            ? fbUser
            : {
                uid: fbUser.uid,
                email: fbUser.email,
                emailVerified: fbUser.emailVerified,
                displayName: pendingDisplayNameRef.current,
              };
        pendingDisplayNameRef.current = "";

        const profile = await resolveOrCreateUserProfile(userWithFallbackName);
        if (!active || !profile) return;

        setActualUser(profile);
        setGlobalSection(getUserRole(profile) === "Client / Viewer" ? "space" : "dashboards");

        await ensureSeedOrMigrateFirestore(profile, buildSeedDocs());
        if (!active) return;

        const savedPrefs = await getUserPrefsFromFirestore(fbUser.uid);
        if (savedPrefs && typeof savedPrefs === "object" && active) {
          setPrefs({
            ...DEFAULT_PREFS,
            ...savedPrefs,
            sidebarSections: {
              ...DEFAULT_PREFS.sidebarSections,
              ...(savedPrefs.sidebarSections || {}),
            },
            customLabels:
              Array.isArray(savedPrefs.customLabels) && savedPrefs.customLabels.length
                ? savedPrefs.customLabels
                : DEFAULT_PREFS.customLabels,
          });
        }

        baseUnsubs = [
          fsSubscribeCollection("members", [], (rows) => {
            if (!active) return;
            setMembers(rows.map(normalizeEmployee));
          }),
          subscribeProjectsForUser(profile, (rows) => {
            if (!active) return;
            const norm = rows
              .map((p, idx) => normalizeSpace(p, idx))
              .sort((a, b) => (a.orderIndex ?? 999) - (b.orderIndex ?? 999));
            setSpaces(norm);
          }),
          subscribeGlobalSettingsFromFirestore((val) => {
            if (!active || !val) return;
            setSettings((prev) => ({
              ...prev,
              reportDeadline: val.reportDeadline || prev.reportDeadline,
              reminderMessage: val.reminderMessage || prev.reminderMessage,
            }));
            if (Array.isArray(val.customLabels) && val.customLabels.length) {
              setPrefs((prev) => ({ ...prev, customLabels: val.customLabels }));
            }
          }),
          subscribeUserPrefsFromFirestore(fbUser.uid, (val) => {
            if (!active || !val) return;
            setPrefs((prev) => ({
              ...DEFAULT_PREFS,
              ...prev,
              ...val,
              sidebarSections: {
                ...DEFAULT_PREFS.sidebarSections,
                ...(val.sidebarSections || {}),
              },
              customLabels:
                Array.isArray(val.customLabels) && val.customLabels.length
                  ? val.customLabels
                  : prev.customLabels,
            }));
          }),
        ];

        if (getUserRole(profile) === "Super Admin") {
          baseUnsubs.push(
            fsSubscribeCollection("invites", [], (rows) => {
              if (!active) return;
              setInvites(rows);
            }),
            fsSubscribeCollection("users", [], (rows) => {
              if (!active) return;
              setUserDocs(rows);
            })
          );
        }
      } catch (err) {
        console.error("Workspace auth bootstrap failed:", err);
      } finally {
        if (active) setLoading(false);
      }
    });

    return () => {
      active = false;
      clearBaseSubs();
      if (typeof unsubAuth === "function") unsubAuth();
    };
  }, []);

  // Merge non-PII members with users & invite emails (visible to Super Admin only)
  const employees = useMemo(() => {
    const userByUid = new Map();
    const userByMemberId = new Map();
    userDocs.forEach((u) => {
      if (u.uid) userByUid.set(u.uid, u);
      if (u.memberId) userByMemberId.set(u.memberId, u);
    });

    const inviteByMemberId = new Map();
    [...invites]
      .sort((a, b) => String(a.updatedAt || "").localeCompare(String(b.updatedAt || "")))
      .forEach((inv) => {
        if (inv.memberId) inviteByMemberId.set(inv.memberId, inv.email);
      });

    const list = members.map((m) => {
      const linkedUser = userByUid.get(m.uid) || userByMemberId.get(m.id);
      const selfEmail =
        m.id === actualUser?.id || m.uid === actualUser?.uid ? actualUser?.email || "" : "";
      const resolvedEmail =
        inviteByMemberId.get(m.id) || linkedUser?.email || selfEmail || m.email || "";

      return {
        ...m,
        email: resolvedEmail,
        createdAt: linkedUser?.createdAt || m.createdAt,
      };
    });

    const seedOrder = new Map(SEED_EMPLOYEES.map((e, i) => [e.id, i]));
    return list.sort((a, b) => {
      const ia = seedOrder.has(a.id) ? seedOrder.get(a.id) : 999;
      const ib = seedOrder.has(b.id) ? seedOrder.get(b.id) : 999;
      return ia - ib || String(a.name || "").localeCompare(String(b.name || ""));
    });
  }, [actualUser?.email, actualUser?.id, actualUser?.uid, invites, members, userDocs]);

  // 2. Scoped Firestore subscriptions for tasks, docs, and forms
  const spaceIdsSignature = useMemo(
    () => spaces.map((s) => s.id).sort().join(","),
    [spaces]
  );

  useEffect(() => {
    if (!actualUser?.uid) return;
    const spaceIds = spaces.map((s) => s.id);
    const spacesMap = new Map(spaces.map((s) => [s.id, s]));

    const unsubTasks = subscribeSpaceScopedCollection("tasks", actualUser, spaceIds, (rows) => {
      const counters = new Map();
      const norm = rows.map((t, idx) => {
        const nt = normalizeTask(t, spacesMap, counters);
        if (typeof t.order !== "number") nt.order = idx;
        return nt;
      });
      setTasks(norm);
    });

    const unsubDocs = subscribeSpaceScopedCollection("docs", actualUser, spaceIds, (rows) => {
      setDocs(rows);
    });

    const unsubForms = subscribeSpaceScopedCollection("forms", actualUser, spaceIds, (rows) => {
      const map = {};
      rows.forEach((cfg) => {
        if (cfg.spaceId) map[cfg.spaceId] = cfg;
      });
      setFormConfigs(map);
    });

    return () => {
      unsubTasks();
      unsubDocs();
      unsubForms();
    };
  }, [actualUser?.uid, actualUser?.accessRole, spaceIdsSignature]); // eslint-disable-line react-hooks/exhaustive-deps

  // Effective RBAC user (supports Super Admin Preview-as-Role)
  const effectiveUser = useMemo(() => {
    if (!actualUser) return null;
    const isSuperAdmin = getUserRole(actualUser) === "Super Admin";
    if (isSuperAdmin && previewRole) {
      return {
        ...actualUser,
        accessRole: previewRole,
        isAdmin: previewRole === "Super Admin",
        isPreviewing: true,
      };
    }
    return { ...actualUser, isPreviewing: false };
  }, [actualUser, previewRole]);

  // Visible Spaces & Tasks scoped by RBAC
  const visibleSpaces = useMemo(
    () => getVisibleProjects(effectiveUser, spaces),
    [effectiveUser, spaces]
  );

  const visibleSpaceIds = useMemo(
    () => new Set(visibleSpaces.map((s) => s.id)),
    [visibleSpaces]
  );

  const visibleTasks = useMemo(
    () => tasks.filter((t) => visibleSpaceIds.has(t.spaceId)),
    [tasks, visibleSpaceIds]
  );

  const visibleDocs = useMemo(
    () => docs.filter((d) => visibleSpaceIds.has(d.spaceId)),
    [docs, visibleSpaceIds]
  );

  const activeSpace = useMemo(
    () => visibleSpaces.find((s) => s.id === activeSpaceId) || visibleSpaces[0] || null,
    [visibleSpaces, activeSpaceId]
  );

  // Enforce allowed sections & active space whenever role/preview changes
  useEffect(() => {
    if (!effectiveUser) return;
    if (visibleSpaces.length > 0 && !visibleSpaceIds.has(activeSpaceId)) {
      setActiveSpaceId(visibleSpaces[0].id);
    }
    if (!can(effectiveUser, "dashboard:view") && globalSection === "dashboards") {
      setGlobalSection("space");
    }
    if (!can(effectiveUser, "teams:view") && globalSection === "teams") {
      setGlobalSection("space");
    }
    if (!can(effectiveUser, "dashboard:view") && globalSection === "filters") {
      setGlobalSection("space");
    }
  }, [activeSpaceId, effectiveUser, globalSection, visibleSpaceIds, visibleSpaces]);

  const selectedTask = useMemo(
    () => visibleTasks.find((t) => t.id === selectedTaskId) || null,
    [visibleTasks, selectedTaskId]
  );

  const assertPermission = useCallback(
    (action, resource = null) => {
      if (!can(effectiveUser, action, resource)) {
        showToast("Permission denied", "error");
        return false;
      }
      return true;
    },
    [effectiveUser, showToast]
  );

  /* -------------------- Firebase Email/Password Auth Actions -------------------- */

  const signInWithEmail = useCallback(
    async (email, password) => {
      const res = await firebaseSignIn(email, password);
      if (res.ok) {
        showToast(`Signed in as ${res.user.email}`);
      }
      return res;
    },
    [showToast]
  );

  const signUpWithEmail = useCallback(
    async (email, password, fullName) => {
      pendingDisplayNameRef.current = fullName;
      const res = await firebaseSignUp(email, password, fullName);
      if (res.ok) {
        showToast(`Account created for ${res.user.email}`);
      } else {
        pendingDisplayNameRef.current = "";
      }
      return res;
    },
    [showToast]
  );

  const sendPasswordReset = useCallback(async (email) => {
    return firebaseSendPasswordReset(email);
  }, []);

  const logout = useCallback(async () => {
    await firebaseSignOut();
    setPreviewRole(null);
    setSelectedTaskId(null);
    setSettingsModalOpen(false);
  }, []);

  const requestConfirm = useCallback((config) => {
    setConfirmState(config);
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmState(null);
  }, []);

  /* -------------------- Notifications -------------------- */

  const notifications = useMemo(() => {
    const today = todayISO();
    const isWednesday = new Date().getDay() === 3;
    const derived = [];

    visibleSpaces.forEach((sp) => {
      if (sp.status === "Site Down") {
        derived.push({
          id: `alert-down-${sp.id}`,
          title: `${sp.key}: ${sp.name} is Site Down`,
          detail: sp.remarks || "Site not working — requires immediate investigation",
          time: "Critical",
          type: "danger",
          spaceId: sp.id,
          read: dismissedNotifIds.includes(`alert-down-${sp.id}`),
        });
      }
      if ((sp.cadence || "").toLowerCase().includes("wednesday")) {
        derived.push({
          id: `alert-wed-${sp.id}`,
          title: `${sp.key}: Wednesday Recurring Cadence`,
          detail: sp.cadence,
          time: isWednesday ? "Today (Wed)" : "Every Wed",
          type: "cadence",
          spaceId: sp.id,
          read: dismissedNotifIds.includes(`alert-wed-${sp.id}`),
        });
      }
      if (sp.seoReport === "Pending" && sp.status === "Active") {
        derived.push({
          id: `alert-seo-${sp.id}`,
          title: `${sp.key}: Pending SEO Report`,
          detail: `${sp.name} SEO report needs completion`,
          time: "Pending",
          type: "warning",
          spaceId: sp.id,
          read: dismissedNotifIds.includes(`alert-seo-${sp.id}`),
        });
      }
    });

    visibleTasks.forEach((t) => {
      if (t.dueDate && t.dueDate < today && t.status !== "Done") {
        derived.push({
          id: `alert-over-${t.id}`,
          title: `Overdue: ${t.key}`,
          detail: `${t.title} (due ${t.dueDate})`,
          time: "Overdue",
          type: "danger",
          taskId: t.id,
          spaceId: t.spaceId,
          read: dismissedNotifIds.includes(`alert-over-${t.id}`),
        });
      }
    });

    return [
      ...activityNotifications.filter((n) => !n.spaceId || visibleSpaceIds.has(n.spaceId)),
      ...derived,
    ].slice(0, 25);
  }, [activityNotifications, dismissedNotifIds, visibleSpaceIds, visibleSpaces, visibleTasks]);

  const pushNotification = useCallback((title, detail, taskId = null, spaceId = null) => {
    setActivityNotifications((prev) => [
      { id: uid("notif"), title, detail, time: "Just now", read: false, taskId, spaceId },
      ...prev.slice(0, 12),
    ]);
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setActivityNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setDismissedNotifIds(notifications.map((n) => n.id));
  }, [notifications]);

  const selectSpace = useCallback(
    (spaceId, tab = null) => {
      const target = spaces.find((s) => s.id === spaceId);
      if (target && !can(effectiveUser, "project:view", target)) {
        showToast("Permission denied", "error");
        return;
      }
      setActiveSpaceId(spaceId);
      setGlobalSection("space");
      if (tab) setActiveTab(tab);
      updatePrefs((prev) => ({
        ...prev,
        recentSpaceIds: [
          spaceId,
          ...(prev.recentSpaceIds || []).filter((id) => id !== spaceId),
        ].slice(0, 10),
      }));
      setMobileSidebarOpen(false);
    },
    [effectiveUser, showToast, spaces, updatePrefs]
  );

  const openTaskDetail = useCallback(
    (taskId) => {
      setSelectedTaskId(taskId);
      if (taskId) {
        updatePrefs((prev) => ({
          ...prev,
          recentTaskIds: [
            taskId,
            ...(prev.recentTaskIds || []).filter((id) => id !== taskId),
          ].slice(0, 12),
        }));
      }
    },
    [updatePrefs]
  );

  const syncDefaultProjects = useCallback(async () => {
    if (!assertPermission("dashboard:reset")) return;

    const existingById = new Map(spaces.map((s) => [s.id, s]));
    const existingByKey = new Map(spaces.map((s) => [s.key, s]));
    const nextSpaces = [...spaces];
    let addedSpaces = 0;

    SEED_PROJECTS.forEach((sp, idx) => {
      const match = existingById.get(sp.id) || existingByKey.get(sp.key);
      if (!match) {
        nextSpaces.push(normalizeSpace(sp, idx));
        addedSpaces += 1;
      } else {
        const i = nextSpaces.findIndex((x) => x.id === match.id);
        if (i >= 0) {
          nextSpaces[i] = normalizeSpace(
            {
              ...sp,
              ...match,
              url: match.url || sp.url,
              niche: match.niche || sp.niche,
              platform: match.platform || sp.platform,
              services: match.services?.length ? match.services : sp.services,
              currentFocus: match.currentFocus || sp.currentFocus,
              cadence: match.cadence || sp.cadence,
              notes: match.notes || sp.notes,
              remarks: match.remarks || sp.remarks,
            },
            idx
          );
        }
      }
    });

    const spacesWithTasks = new Set(tasks.map((t) => t.spaceId));
    const missingStarterSpaces = nextSpaces.filter((sp) => !spacesWithTasks.has(sp.id));
    const generated = generateStarterTasksForSpaces(missingStarterSpaces, employees);

    const sMap = new Map(nextSpaces.map((s) => [s.id, s]));
    const counters = new Map();
    const existingNorm = tasks.map((t) => normalizeTask(t, sMap, counters));
    const addedTasksNorm = generated.map((t) => normalizeTask(t, sMap, counters));
    const nextTasks = [...existingNorm, ...addedTasksNorm];

    setSpaces(nextSpaces);
    setTasks(nextTasks);

    const ops = [
      ...nextSpaces.map((sp) => ({
        type: "set",
        collection: "projects",
        id: sp.id,
        data: toFirestoreProject(sp),
      })),
      ...addedTasksNorm.map((t) => ({
        type: "set",
        collection: "tasks",
        id: t.id,
        data: toFirestoreTask(t),
      })),
    ];
    await fsBatchWrite(ops);

    showToast(
      `Synced ${nextSpaces.length} Spaces (${addedSpaces} added, ${addedTasksNorm.length} starter tasks created)`
    );
  }, [assertPermission, employees, showToast, spaces, tasks]);

  const nextKeyForSpace = useCallback(
    (spaceId, taskList) => {
      const sp = spaces.find((s) => s.id === spaceId);
      const prefix = sp?.key || "INF";
      let maxNum = 0;
      taskList.forEach((t) => {
        const m = String(t.key || "").match(/^([A-Z0-9]+)-(\d+)$/);
        if (m && m[1] === prefix) {
          maxNum = Math.max(maxNum, Number(m[2]));
        }
      });
      return `${prefix}-${maxNum + 1}`;
    },
    [spaces]
  );

  /* -------------------- Tasks CRUD (Cloud Firestore) -------------------- */

  const createTask = useCallback(
    async (input) => {
      const targetSpaceId =
        input.spaceId || activeSpace?.id || visibleSpaces[0]?.id || DEFAULT_SPACE_ID;
      const sp = spaces.find((s) => s.id === targetSpaceId);
      const requiredAction = input.createdViaForm ? "task:create:form" : "task:create";
      if (!assertPermission(requiredAction, sp)) return null;

      const now = new Date().toISOString();
      const key = input.key || nextKeyForSpace(targetSpaceId, tasks);
      const status = input.status || "To Do";
      const columnTasks = tasks.filter((t) => t.spaceId === targetSpaceId && t.status === status);

      const newTask = {
        id: uid("task"),
        key,
        title: (input.title || "Untitled task").trim(),
        description: input.description || "",
        spaceId: targetSpaceId,
        projectId: targetSpaceId,
        status,
        priority: input.priority || "Medium",
        assigneeId: input.assigneeId ?? "",
        assignedTo: input.assigneeId ?? "",
        reporterId: input.reporterId || effectiveUser?.id || effectiveUser?.uid || "",
        epicId: input.epicId || "",
        team: input.team || effectiveUser?.team || "SEO",
        labels: Array.isArray(input.labels) ? input.labels : [],
        starred: Boolean(input.starred),
        createdViaForm: Boolean(input.createdViaForm),
        startDate: input.startDate || todayISO(),
        dueDate: input.dueDate || "",
        subtasks: Array.isArray(input.subtasks) ? input.subtasks : [],
        attachments: Array.isArray(input.attachments) ? input.attachments : [],
        linkedItems: Array.isArray(input.linkedItems) ? input.linkedItems : [],
        comments: [],
        history: [
          {
            id: uid("hist"),
            actorId: effectiveUser?.id || effectiveUser?.uid || "",
            text: `created ${key} in ${sp?.name || "Space"}`,
            createdAt: now,
          },
        ],
        watchers: effectiveUser?.id ? [effectiveUser.id] : [],
        order: columnTasks.length,
        createdAt: now,
        updatedAt: now,
      };

      setTasks((prev) => [...prev, newTask]);
      const ok = await fsSetDoc("tasks", newTask.id, toFirestoreTask(newTask));
      if (!ok) showToast("Failed to save task to Firestore", "error");
      pushNotification(`${key} created`, newTask.title, newTask.id, newTask.spaceId);
      return newTask;
    },
    [activeSpace, assertPermission, effectiveUser, nextKeyForSpace, pushNotification, showToast, spaces, tasks, visibleSpaces]
  );

  const updateTask = useCallback(
    async (taskId, patch, explicitHistoryText = null) => {
      const target = tasks.find((t) => t.id === taskId);
      if (!target) return;

      const patchKeys = Object.keys(patch);
      const isOnlyComments = patchKeys.length === 1 && patchKeys[0] === "comments";
      const isOnlyAttachments = patchKeys.length === 1 && patchKeys[0] === "attachments";
      const isOnlyWatchersOrStar = patchKeys.every((k) => k === "watchers" || k === "starred");

      if (isOnlyComments) {
        const prevComments = target.comments || [];
        const nextComments = patch.comments || [];
        if (nextComments.length > prevComments.length) {
          if (!assertPermission("comment:add", target)) return;
        } else if (nextComments.length < prevComments.length) {
          if (!assertPermission("comment:delete", target)) return;
        } else {
          const edited = nextComments.find(
            (c, i) => prevComments[i] && c.text !== prevComments[i].text
          );
          if (!assertPermission("comment:edit", edited || target)) return;
        }
      } else if (isOnlyAttachments) {
        if (!assertPermission("attachment:manage", target)) return;
      } else if (!isOnlyWatchersOrStar) {
        if (!assertPermission("task:edit", target)) return;
      }

      const now = new Date().toISOString();
      const employeesMap = new Map(employees.map((e) => [e.id, e]));
      let updatedDoc = null;

      const next = tasks.map((t) => {
        if (t.id !== taskId) return t;
        const autoHist = [];

        if (explicitHistoryText) {
          autoHist.push(explicitHistoryText);
        } else {
          if (patch.status && patch.status !== t.status) {
            autoHist.push(`changed status from ${t.status} to ${patch.status}`);
          }
          if (patch.assigneeId !== undefined && patch.assigneeId !== t.assigneeId) {
            const emp = employeesMap.get(patch.assigneeId);
            autoHist.push(`assigned to ${emp ? emp.name : "Unassigned"}`);
          }
          if (patch.priority && patch.priority !== t.priority) {
            autoHist.push(`changed priority from ${t.priority} to ${patch.priority}`);
          }
          if (patch.dueDate !== undefined && patch.dueDate !== t.dueDate) {
            autoHist.push(patch.dueDate ? `set due date to ${patch.dueDate}` : "cleared due date");
          }
          if (patch.startDate !== undefined && patch.startDate !== t.startDate) {
            autoHist.push(
              patch.startDate ? `set start date to ${patch.startDate}` : "cleared start date"
            );
          }
          if (patch.reporterId !== undefined && patch.reporterId !== t.reporterId) {
            const rep = employeesMap.get(patch.reporterId);
            autoHist.push(`changed reporter to ${rep ? rep.name : "System"}`);
          }
        }

        const nextSpaceId = patch.spaceId ?? t.spaceId;
        const nextAssignee = patch.assigneeId !== undefined ? patch.assigneeId : t.assigneeId;
        const newHistEntries = autoHist.map((text) => ({
          id: uid("hist"),
          actorId: effectiveUser?.id || effectiveUser?.uid || "",
          text,
          createdAt: now,
        }));

        updatedDoc = {
          ...t,
          ...patch,
          spaceId: nextSpaceId,
          projectId: nextSpaceId,
          assigneeId: nextAssignee,
          assignedTo: nextAssignee,
          history: [...(t.history || []), ...newHistEntries],
          updatedAt: now,
        };
        return updatedDoc;
      });

      setTasks(next);
      if (updatedDoc) {
        const ok = await fsSetDoc("tasks", taskId, toFirestoreTask(updatedDoc));
        if (!ok) showToast("Permission or sync error updating task", "error");
      }
    },
    [assertPermission, effectiveUser, employees, showToast, tasks]
  );

  const toggleStarTask = useCallback(
    async (taskId) => {
      const target = tasks.find((t) => t.id === taskId);
      if (!target) return;
      await updateTask(
        taskId,
        { starred: !target.starred },
        target.starred ? "unstarred task" : "starred task"
      );
    },
    [tasks, updateTask]
  );

  const deleteTask = useCallback(
    async (taskId) => {
      const removed = tasks.find((t) => t.id === taskId);
      if (!assertPermission("task:delete", removed)) return;

      const ops = [{ type: "delete", collection: "tasks", id: taskId }];
      const next = tasks
        .filter((t) => t.id !== taskId)
        .map((t) => {
          const hadLink = (t.linkedItems || []).some((l) => l.targetId === taskId);
          if (!hadLink) return t;
          const updated = {
            ...t,
            linkedItems: (t.linkedItems || []).filter((l) => l.targetId !== taskId),
          };
          ops.push({ type: "set", collection: "tasks", id: updated.id, data: toFirestoreTask(updated) });
          return updated;
        });

      setTasks(next);
      if (selectedTaskId === taskId) setSelectedTaskId(null);
      await fsBatchWrite(ops);
      if (removed) showToast(`Deleted ${removed.key}`, "info");
    },
    [assertPermission, selectedTaskId, showToast, tasks]
  );

  const bulkDeleteTasks = useCallback(
    async (taskIds) => {
      if (!assertPermission("task:delete")) return;
      const idSet = new Set(taskIds);
      const ops = taskIds.map((id) => ({ type: "delete", collection: "tasks", id }));
      const next = tasks
        .filter((t) => !idSet.has(t.id))
        .map((t) => {
          const hadLink = (t.linkedItems || []).some((l) => idSet.has(l.targetId));
          if (!hadLink) return t;
          const updated = {
            ...t,
            linkedItems: (t.linkedItems || []).filter((l) => !idSet.has(l.targetId)),
          };
          ops.push({ type: "set", collection: "tasks", id: updated.id, data: toFirestoreTask(updated) });
          return updated;
        });

      setTasks(next);
      if (selectedTaskId && idSet.has(selectedTaskId)) setSelectedTaskId(null);
      await fsBatchWrite(ops);
      showToast(`Deleted ${idSet.size} task(s)`, "info");
    },
    [assertPermission, selectedTaskId, showToast, tasks]
  );

  const bulkUpdateTasks = useCallback(
    async (taskIds, patch) => {
      const idSet = new Set(taskIds);
      const targetTasks = tasks.filter((t) => idSet.has(t.id));
      const unauthorized = targetTasks.some((t) => !can(effectiveUser, "task:edit", t));
      if (unauthorized) {
        showToast("Permission denied for one or more selected tasks", "error");
        return;
      }

      const now = new Date().toISOString();
      const ops = [];
      const next = tasks.map((t) => {
        if (!idSet.has(t.id)) return t;
        const nextAssignee = patch.assigneeId !== undefined ? patch.assigneeId : t.assigneeId;
        const updated = {
          ...t,
          ...patch,
          assigneeId: nextAssignee,
          assignedTo: nextAssignee,
          updatedAt: now,
        };
        ops.push({ type: "set", collection: "tasks", id: updated.id, data: toFirestoreTask(updated) });
        return updated;
      });
      setTasks(next);
      await fsBatchWrite(ops);
      showToast(`Updated ${idSet.size} task(s)`);
    },
    [effectiveUser, showToast, tasks]
  );

  const cloneTask = useCallback(
    async (taskId) => {
      const source = tasks.find((t) => t.id === taskId);
      if (!source) return null;
      const sp = spaces.find((s) => s.id === source.spaceId);
      if (!assertPermission("task:create", sp)) return null;
      const cloned = await createTask({
        ...source,
        id: undefined,
        key: undefined,
        title: `${source.title} (Copy)`,
        subtasks: (source.subtasks || []).map((s) => ({ ...s, id: uid("sub") })),
        attachments: [...(source.attachments || [])],
        linkedItems: [],
      });
      if (cloned) {
        openTaskDetail(cloned.id);
        showToast(`Cloned as ${cloned.key}`);
      }
      return cloned;
    },
    [assertPermission, createTask, openTaskDetail, showToast, spaces, tasks]
  );

  const moveTask = useCallback(
    async (taskId, targetStatus, targetIndex = null) => {
      const moving = tasks.find((t) => t.id === taskId);
      if (!moving) return;
      if (!assertPermission("board:drag", moving)) return;

      const spaceId = moving.spaceId;
      const sameCol = moving.status === targetStatus;
      const destList = tasks
        .filter((t) => t.spaceId === spaceId && t.status === targetStatus && t.id !== taskId)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

      const insertAt =
        targetIndex !== null && targetIndex >= 0 && targetIndex <= destList.length
          ? targetIndex
          : destList.length;

      const now = new Date().toISOString();
      const updatedMoving = {
        ...moving,
        status: targetStatus,
        updatedAt: now,
        history: sameCol
          ? moving.history || []
          : [
              ...(moving.history || []),
              {
                id: uid("hist"),
                actorId: effectiveUser?.id || effectiveUser?.uid || "",
                text: `changed status from ${moving.status} to ${targetStatus}`,
                createdAt: now,
              },
            ],
      };

      destList.splice(insertAt, 0, updatedMoving);
      const orderById = new Map(destList.map((item, idx) => [item.id, idx]));

      const ops = [];
      const next = tasks.map((t) => {
        if (t.id === taskId) {
          const item = { ...updatedMoving, order: orderById.get(t.id) ?? insertAt };
          ops.push({ type: "set", collection: "tasks", id: item.id, data: toFirestoreTask(item) });
          return item;
        }
        if (orderById.has(t.id)) {
          const item = { ...t, order: orderById.get(t.id), updatedAt: now };
          if (can(effectiveUser, "task:edit", item)) {
            ops.push({ type: "set", collection: "tasks", id: item.id, data: toFirestoreTask(item) });
          }
          return item;
        }
        return t;
      });

      setTasks(next);
      await fsBatchWrite(ops);

      if (!sameCol) {
        pushNotification(`${moving.key} → ${targetStatus}`, `${moving.title}`, moving.id, moving.spaceId);
      }
    },
    [assertPermission, effectiveUser, pushNotification, tasks]
  );

  /* -------------------- Projects / Spaces CRUD (Cloud Firestore) -------------------- */

  const createSpace = useCallback(
    async (input) => {
      if (!assertPermission("project:create")) return null;
      const cleanKey =
        (input.key || input.name?.slice(0, 3) || "PRJ")
          .replace(/[^a-zA-Z0-9]/g, "")
          .toUpperCase() || "PRJ";

      const initialMembers = Array.isArray(input.assignedMemberIds)
        ? Array.from(
            new Set([
              ...input.assignedMemberIds,
              effectiveUser?.id,
              effectiveUser?.uid,
            ].filter(Boolean))
          )
        : [effectiveUser?.id, effectiveUser?.uid].filter(Boolean);

      const newSpace = normalizeSpace({
        id: uid("proj"),
        orderIndex: spaces.length + 1,
        key: cleanKey,
        name: (input.name || "Untitled Project").trim(),
        description: input.description || "",
        url: input.url || "",
        niche: input.niche || "",
        platform: input.platform || "Custom HTML",
        services: Array.isArray(input.services) ? input.services : [],
        status: input.status || "Active",
        seoReport: input.seoReport || "N/A",
        currentFocus: input.currentFocus || "",
        cadence: input.cadence || "",
        assignedToName: input.assignedToName || "",
        notes: input.notes || "",
        projection: input.projection || "",
        remarks: input.remarks || "",
        color: input.color || "bg-[#579DFF]",
        starred: input.starred !== undefined ? input.starred : true,
        restrictManagers: Boolean(input.restrictManagers),
        assignedMemberIds: initialMembers,
        columns: DEFAULT_COLUMNS,
        epics: [],
      });

      setSpaces((prev) => [...prev, newSpace]);
      await fsSetDoc("projects", newSpace.id, toFirestoreProject(newSpace));
      selectSpace(newSpace.id, "board");
      showToast(`Created space "${newSpace.name}"`);
      return newSpace;
    },
    [assertPermission, effectiveUser?.id, effectiveUser?.uid, selectSpace, showToast, spaces.length]
  );

  const updateSpace = useCallback(
    async (spaceId, patch) => {
      const target = spaces.find((s) => s.id === spaceId);
      if (!target) return;
      const isOnlyStar = Object.keys(patch).length === 1 && "starred" in patch;
      if (!isOnlyStar && !assertPermission("project:edit", target)) return;

      const updated = { ...target, ...patch, updatedAt: new Date().toISOString() };
      setSpaces((prev) => prev.map((s) => (s.id === spaceId ? updated : s)));
      const ok = await fsSetDoc("projects", spaceId, toFirestoreProject(updated));
      if (!ok) showToast("Failed to save space update to Firestore", "error");
    },
    [assertPermission, showToast, spaces]
  );

  const duplicateSpace = useCallback(
    async (spaceId) => {
      if (!assertPermission("project:create")) return null;
      const src = spaces.find((s) => s.id === spaceId);
      if (!src) return null;
      return createSpace({
        ...src,
        id: undefined,
        name: `${src.name} (Copy)`,
        key: `${src.key.slice(0, 2)}C`,
      });
    },
    [assertPermission, createSpace, spaces]
  );

  const deleteSpace = useCallback(
    async (spaceId) => {
      const removed = spaces.find((s) => s.id === spaceId);
      if (!assertPermission("project:delete", removed)) return;

      const spaceTasks = tasks.filter((t) => t.spaceId === spaceId);
      const spaceDocs = docs.filter((d) => d.spaceId === spaceId);

      const ops = [
        { type: "delete", collection: "projects", id: spaceId },
        ...spaceTasks.map((t) => ({ type: "delete", collection: "tasks", id: t.id })),
        ...spaceDocs.map((d) => ({ type: "delete", collection: "docs", id: d.id })),
      ];

      const nextSpaces = spaces.filter((s) => s.id !== spaceId);
      setSpaces(nextSpaces);
      setTasks((prev) => prev.filter((t) => t.spaceId !== spaceId));
      setDocs((prev) => prev.filter((d) => d.spaceId !== spaceId));

      if (activeSpaceId === spaceId) {
        if (nextSpaces[0]) setActiveSpaceId(nextSpaces[0].id);
        else setGlobalSection("dashboards");
      }
      if (selectedTask && selectedTask.spaceId === spaceId) {
        setSelectedTaskId(null);
      }

      await fsBatchWrite(ops);
      if (removed) showToast(`Deleted space "${removed.name}"`, "info");
    },
    [activeSpaceId, assertPermission, docs, selectedTask, showToast, spaces, tasks]
  );

  const toggleStarSpace = useCallback(
    async (spaceId) => {
      const target = spaces.find((s) => s.id === spaceId);
      if (!target) return;
      await updateSpace(spaceId, { starred: !target.starred });
    },
    [spaces, updateSpace]
  );

  const addSpaceColumn = useCallback(
    async (spaceId, title) => {
      if (!assertPermission("column:manage")) return;
      const clean = title.trim();
      if (!clean) return;
      const space = spaces.find((s) => s.id === spaceId);
      if (!space) return;
      if (space.columns.some((c) => c.id.toLowerCase() === clean.toLowerCase())) {
        showToast("A column with that name already exists", "error");
        return;
      }
      const nextCols = [...space.columns, { id: clean, title: clean, tone: "slate" }];
      await updateSpace(spaceId, { columns: nextCols });
      showToast(`Added column "${clean}"`);
    },
    [assertPermission, showToast, spaces, updateSpace]
  );

  const renameSpaceColumn = useCallback(
    async (spaceId, columnId, newTitle) => {
      if (!assertPermission("column:manage")) return;
      const clean = newTitle.trim();
      if (!clean) return;
      const space = spaces.find((s) => s.id === spaceId);
      if (!space) return;
      if (
        space.columns.some((c) => c.id !== columnId && c.id.toLowerCase() === clean.toLowerCase())
      ) {
        showToast("A column with that name already exists", "error");
        return;
      }

      const nextCols = space.columns.map((c) =>
        c.id === columnId ? { ...c, id: clean, title: clean } : c
      );
      const updatedSpace = { ...space, columns: nextCols, updatedAt: new Date().toISOString() };
      const ops = [
        { type: "set", collection: "projects", id: spaceId, data: toFirestoreProject(updatedSpace) },
      ];

      const nextTasks = tasks.map((t) => {
        if (t.spaceId === spaceId && t.status === columnId) {
          const updated = { ...t, status: clean, updatedAt: new Date().toISOString() };
          ops.push({ type: "set", collection: "tasks", id: updated.id, data: toFirestoreTask(updated) });
          return updated;
        }
        return t;
      });

      setSpaces((prev) => prev.map((s) => (s.id === spaceId ? updatedSpace : s)));
      setTasks(nextTasks);
      await fsBatchWrite(ops);
      showToast(`Renamed column to "${clean}"`);
    },
    [assertPermission, showToast, spaces, tasks]
  );

  const deleteSpaceColumn = useCallback(
    async (spaceId, columnId) => {
      if (!assertPermission("column:manage")) return;
      const space = spaces.find((s) => s.id === spaceId);
      if (!space) return;
      if (space.columns.length <= 1) {
        showToast("A board must keep at least one column", "error");
        return;
      }
      const nextCols = space.columns.filter((c) => c.id !== columnId);
      const fallbackCol = nextCols.find((c) => c.id === "To Do")?.id || nextCols[0].id;
      const updatedSpace = { ...space, columns: nextCols, updatedAt: new Date().toISOString() };
      const ops = [
        { type: "set", collection: "projects", id: spaceId, data: toFirestoreProject(updatedSpace) },
      ];

      const nextTasks = tasks.map((t) => {
        if (t.spaceId === spaceId && t.status === columnId) {
          const updated = { ...t, status: fallbackCol, updatedAt: new Date().toISOString() };
          ops.push({ type: "set", collection: "tasks", id: updated.id, data: toFirestoreTask(updated) });
          return updated;
        }
        return t;
      });

      setSpaces((prev) => prev.map((s) => (s.id === spaceId ? updatedSpace : s)));
      setTasks(nextTasks);
      await fsBatchWrite(ops);
      showToast(`Removed column "${columnId}" (tasks moved to ${fallbackCol})`, "info");
    },
    [assertPermission, showToast, spaces, tasks]
  );

  const addEpicToSpace = useCallback(
    async (spaceId, epicName) => {
      const space = spaces.find((s) => s.id === spaceId);
      if (!assertPermission("project:edit", space)) return null;
      const clean = epicName.trim();
      if (!clean || !space) return null;
      const epicColors = ["#579DFF", "#9F8FEF", "#4BCE97", "#F5CD47", "#F87168"];
      const epic = {
        id: uid("epic"),
        name: clean,
        color: epicColors[(space.epics?.length || 0) % epicColors.length],
      };
      await updateSpace(spaceId, { epics: [...(space.epics || []), epic] });
      showToast(`Created epic "${clean}"`);
      return epic;
    },
    [assertPermission, showToast, spaces, updateSpace]
  );

  /* -------------------- Docs & Forms (Cloud Firestore) -------------------- */

  const saveDoc = useCallback(
    async (docInput, silent = false) => {
      const exists = docs.some((d) => d.id === docInput.id);
      if (exists) {
        if (!assertPermission("doc:edit")) return null;
      } else {
        if (!assertPermission("doc:create")) return null;
      }

      const now = new Date().toISOString();
      const createdId = docInput.id || uid("doc");
      const existing = docs.find((d) => d.id === docInput.id);
      const nextDoc = existing
        ? { ...existing, ...docInput, updatedAt: now }
        : {
            id: createdId,
            spaceId: activeSpace?.id || DEFAULT_SPACE_ID,
            authorId: effectiveUser?.id || effectiveUser?.uid || "",
            createdAt: now,
            updatedAt: now,
            ...docInput,
          };

      setDocs((prev) =>
        exists ? prev.map((d) => (d.id === createdId ? nextDoc : d)) : [nextDoc, ...prev]
      );
      await fsSetDoc("docs", createdId, toFirestoreDoc(nextDoc));
      if (!silent) showToast(exists ? "Document saved" : "Created new doc page");
      return createdId;
    },
    [activeSpace, assertPermission, docs, effectiveUser, showToast]
  );

  const deleteDoc = useCallback(
    async (docId) => {
      if (!assertPermission("doc:delete")) return;
      setDocs((prev) => prev.filter((d) => d.id !== docId));
      await fsDeleteDoc("docs", docId);
      showToast("Page deleted", "info");
    },
    [assertPermission, showToast]
  );

  const getFormConfig = useCallback(
    (spaceId) => {
      const sp = spaces.find((s) => s.id === spaceId);
      return formConfigs[spaceId] || defaultFormConfig(sp);
    },
    [formConfigs, spaces]
  );

  const saveFormConfig = useCallback(
    async (spaceId, config) => {
      const sp = spaces.find((s) => s.id === spaceId);
      if (!assertPermission("project:edit", sp)) return;
      setFormConfigs((prev) => ({ ...prev, [spaceId]: { ...config, spaceId } }));
      await fsSetDoc("forms", spaceId, toFirestoreForm(spaceId, config));
      showToast("Form configuration saved");
    },
    [assertPermission, showToast, spaces]
  );

  /* -------------------- Teams, Auth Provisioning & Settings -------------------- */

  const saveEmployee = useCallback(
    async (emp, assignedSpaceIds = null, options = {}) => {
      if (!assertPermission("teams:manage")) return false;
      const now = new Date().toISOString();
      let normalizedEmp = normalizeEmployee(emp);
      const existingMember = members.find((e) => e.id === normalizedEmp.id);
      const existingEmpWithEmail = employees.find((e) => e.id === normalizedEmp.id);
      const exists = Boolean(existingMember);
      const newEmail = String(normalizedEmp.email || "").trim().toLowerCase();
      const oldEmail = String(existingEmpWithEmail?.email || "").trim().toLowerCase();
      const emailChanged = Boolean(newEmail && oldEmail && newEmail !== oldEmail);

      if ((!normalizedEmp.uid || emailChanged) && options?.initialPassword) {
        if (options.initialPassword.length < 6) {
          showToast("Password must be at least 6 characters", "error");
          return false;
        }
        if (!newEmail) {
          showToast("Email is required to create a Firebase Auth login", "error");
          return false;
        }
        const authRes = await firebaseCreateMemberAccount(
          newEmail,
          options.initialPassword,
          normalizedEmp.name
        );
        if (!authRes.ok) {
          showToast(authRes.error || "Failed to create Firebase Auth account", "error");
          return false;
        }
        normalizedEmp = {
          ...normalizedEmp,
          uid: authRes.uid,
          email: newEmail,
        };
        await fsSetDoc(
          "users",
          authRes.uid,
          toFirestoreUser({
            uid: authRes.uid,
            memberId: normalizedEmp.id,
            email: newEmail,
            name: normalizedEmp.name,
            accessRole: normalizedEmp.accessRole,
            role: normalizedEmp.role,
            team: normalizedEmp.team,
            clientSpaceId: normalizedEmp.clientSpaceId || "",
            avatarColor: normalizedEmp.avatarColor,
            createdAt: now,
            updatedAt: now,
          })
        );
      } else if (normalizedEmp.uid) {
        const existingUser =
          userDocs.find((u) => u.uid === normalizedEmp.uid) ||
          (await fsGetDoc("users", normalizedEmp.uid));
        const resolvedEmail = newEmail || existingUser?.email || actualUser?.email || "";
        const updatedUserDoc = toFirestoreUser({
          uid: normalizedEmp.uid,
          memberId: normalizedEmp.id,
          email: resolvedEmail,
          name: normalizedEmp.name,
          accessRole: normalizedEmp.accessRole,
          role: normalizedEmp.role,
          team: normalizedEmp.team,
          clientSpaceId: normalizedEmp.clientSpaceId || "",
          avatarColor: normalizedEmp.avatarColor,
          createdAt: existingUser?.createdAt || normalizedEmp.createdAt || now,
          updatedAt: now,
        });
        await fsSetDoc("users", normalizedEmp.uid, updatedUserDoc, true);
        if (normalizedEmp.uid === actualUser?.uid) {
          setActualUser((prev) =>
            prev
              ? {
                  ...prev,
                  name: updatedUserDoc.name,
                  email: updatedUserDoc.email,
                  accessRole: updatedUserDoc.accessRole,
                  role: updatedUserDoc.role,
                  team: updatedUserDoc.team,
                  avatarColor: updatedUserDoc.avatarColor,
                }
              : prev
          );
        }
      }

      // Save non-PII public member profile
      const memberPayload = toFirestoreMember(normalizedEmp);
      await fsSetDoc("members", normalizedEmp.id, memberPayload);
      setMembers((prev) =>
        exists
          ? prev.map((m) => (m.id === normalizedEmp.id ? normalizeEmployee(memberPayload) : m))
          : [...prev, normalizeEmployee(memberPayload)]
      );

      // Clean up any stale invite docs for this member before saving the new email invite
      const staleInvites = invites.filter(
        (inv) =>
          inv.memberId === normalizedEmp.id &&
          inv.email &&
          inv.email.toLowerCase() !== newEmail
      );
      if (oldEmail && oldEmail !== newEmail && !staleInvites.some((i) => i.email.toLowerCase() === oldEmail)) {
        staleInvites.push({ email: oldEmail });
      }
      await Promise.all(
        staleInvites.map((inv) => fsDeleteDoc("invites", inv.email.toLowerCase()))
      );

      // Save pre-invite record by email so user auto-claims role upon Email/Password signup
      if (newEmail) {
        const invitePayload = toFirestoreInvite(
          {
            ...normalizedEmp,
            email: newEmail,
            memberId: normalizedEmp.id,
            assignedSpaceIds: assignedSpaceIds || [],
          },
          actualUser?.uid
        );
        await fsSetDoc("invites", newEmail, invitePayload);
        setInvites((prev) => [
          ...prev.filter(
            (inv) =>
              inv.memberId !== normalizedEmp.id && inv.email?.toLowerCase() !== newEmail
          ),
          invitePayload,
        ]);
      } else if (staleInvites.length > 0) {
        setInvites((prev) => prev.filter((inv) => inv.memberId !== normalizedEmp.id));
      }

      // Sync project space access assignments
      if (Array.isArray(assignedSpaceIds)) {
        const assignedSet = new Set(assignedSpaceIds);
        const ops = [];
        const nextSpaces = spaces.map((sp) => {
          const curr = Array.isArray(sp.assignedMemberIds) ? sp.assignedMemberIds : [];
          const has = curr.includes(normalizedEmp.id);
          if (assignedSet.has(sp.id) && !has) {
            const updated = {
              ...sp,
              assignedMemberIds: [...curr, normalizedEmp.id],
              updatedAt: now,
            };
            ops.push({ type: "set", collection: "projects", id: updated.id, data: toFirestoreProject(updated) });
            return updated;
          }
          if (!assignedSet.has(sp.id) && has) {
            const updated = {
              ...sp,
              assignedMemberIds: curr.filter((id) => id !== normalizedEmp.id),
              updatedAt: now,
            };
            ops.push({ type: "set", collection: "projects", id: updated.id, data: toFirestoreProject(updated) });
            return updated;
          }
          return sp;
        });
        setSpaces(nextSpaces);
        if (ops.length > 0) await fsBatchWrite(ops);
      }

      showToast(exists ? "Member updated" : "Team member saved");
      return true;
    },
    [actualUser?.email, actualUser?.uid, assertPermission, employees, invites, members, showToast, spaces, userDocs]
  );

  const syncDefaultTeam = useCallback(async () => {
    if (!assertPermission("teams:manage")) return;
    const existingIds = new Set(members.map((m) => m.id));
    const ops = [];
    let added = 0;

    SEED_EMPLOYEES.forEach((emp) => {
      const norm = normalizeEmployee(emp);
      if (!existingIds.has(norm.id)) {
        ops.push({
          type: "set",
          collection: "members",
          id: norm.id,
          data: toFirestoreMember(norm),
        });
        added += 1;
      }
      if (norm.email && norm.id !== "deepesh") {
        ops.push({
          type: "set",
          collection: "invites",
          id: norm.email.toLowerCase(),
          data: toFirestoreInvite({ ...norm, memberId: norm.id }, actualUser?.uid),
          merge: true,
        });
      }
    });

    if (ops.length > 0) {
      await fsBatchWrite(ops);
    }
    showToast(
      added > 0
        ? `Added ${added} missing team member(s) to Firestore`
        : "All default team members are already synced"
    );
  }, [actualUser?.uid, assertPermission, members, showToast]);

  const deleteEmployee = useCallback(
    async (empId) => {
      if (!assertPermission("teams:manage")) return;
      const removed = employees.find((e) => e.id === empId);
      const ops = [{ type: "delete", collection: "members", id: empId }];
      if (removed?.email) {
        ops.push({ type: "delete", collection: "invites", id: removed.email.toLowerCase() });
      }
      const nextTasks = tasks.map((t) => {
        if (t.assigneeId !== empId) return t;
        const updated = { ...t, assigneeId: "", assignedTo: "", updatedAt: new Date().toISOString() };
        ops.push({ type: "set", collection: "tasks", id: updated.id, data: toFirestoreTask(updated) });
        return updated;
      });
      setMembers((prev) => prev.filter((m) => m.id !== empId));
      setTasks(nextTasks);
      await fsBatchWrite(ops);
      if (removed) showToast(`Removed ${removed.name}`, "info");
    },
    [assertPermission, employees, showToast, tasks]
  );

  const saveSettings = useCallback(
    async (nextSettings) => {
      if (!assertPermission("settings:manage")) return;
      setSettings(nextSettings);
      await saveGlobalSettingsToFirestore(nextSettings, prefs.customLabels);
      showToast("Workspace settings saved");
    },
    [assertPermission, prefs.customLabels, showToast]
  );

  const addCustomLabel = useCallback(
    async (lbl) => {
      if (!assertPermission("settings:manage")) return;
      const clean = lbl.trim();
      if (!clean) return;
      if (prefs.customLabels.some((l) => l.toLowerCase() === clean.toLowerCase())) {
        showToast("Label already exists", "error");
        return;
      }
      const nextLabels = [...prefs.customLabels, clean];
      await updatePrefs((prev) => ({ ...prev, customLabels: nextLabels }));
      await saveGlobalSettingsToFirestore(settings, nextLabels);
      showToast(`Added label "${clean}"`);
    },
    [assertPermission, prefs.customLabels, settings, showToast, updatePrefs]
  );

  const removeCustomLabel = useCallback(
    async (lbl) => {
      if (!assertPermission("settings:manage")) return;
      const nextLabels = prefs.customLabels.filter((l) => l !== lbl);
      await updatePrefs((prev) => ({ ...prev, customLabels: nextLabels }));
      await saveGlobalSettingsToFirestore(settings, nextLabels);
    },
    [assertPermission, prefs.customLabels, settings, updatePrefs]
  );

  const exportWorkspaceBackup = useCallback(() => {
    if (!assertPermission("settings:manage")) return;
    const payload = {
      exportedAt: new Date().toISOString(),
      employees,
      projects: spaces,
      tasks,
      space_docs: docs,
      space_forms: formConfigs,
      settings,
      workspace_prefs: prefs,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `work-console-backup-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Downloaded workspace JSON backup");
  }, [assertPermission, docs, employees, formConfigs, prefs, settings, showToast, spaces, tasks]);

  const importWorkspaceBackup = useCallback(
    async (jsonText) => {
      if (!assertPermission("settings:manage")) return false;
      try {
        const parsed = JSON.parse(jsonText);
        if (!Array.isArray(parsed.projects) || !Array.isArray(parsed.tasks)) {
          showToast("Invalid backup JSON format", "error");
          return false;
        }
        const normSpaces = parsed.projects.map((p, idx) => normalizeSpace(p, idx));
        const sMap = new Map(normSpaces.map((s) => [s.id, s]));
        const counters = new Map();
        const normTasks = parsed.tasks.map((t) => normalizeTask(t, sMap, counters));
        const nextDocs = Array.isArray(parsed.space_docs) ? parsed.space_docs : docs;
        const nextForms = parsed.space_forms || formConfigs;
        const nextSettings = parsed.settings || settings;

        const ops = [
          ...normSpaces.map((sp) => ({
            type: "set",
            collection: "projects",
            id: sp.id,
            data: toFirestoreProject(sp),
          })),
          ...normTasks.map((t) => ({
            type: "set",
            collection: "tasks",
            id: t.id,
            data: toFirestoreTask(t),
          })),
          ...nextDocs.map((d) => ({
            type: "set",
            collection: "docs",
            id: d.id,
            data: toFirestoreDoc(d),
          })),
          ...Object.entries(nextForms).map(([spaceId, cfg]) => ({
            type: "set",
            collection: "forms",
            id: spaceId,
            data: toFirestoreForm(spaceId, cfg),
          })),
        ];

        if (Array.isArray(parsed.employees)) {
          parsed.employees.forEach((e) => {
            const norm = normalizeEmployee(e);
            ops.push({
              type: "set",
              collection: "members",
              id: norm.id,
              data: toFirestoreMember(norm),
            });
          });
        }

        setSpaces(normSpaces);
        setTasks(normTasks);
        setDocs(nextDocs);
        setFormConfigs(nextForms);
        setSettings(nextSettings);

        await fsBatchWrite(ops);
        await saveGlobalSettingsToFirestore(nextSettings, prefs.customLabels);
        showToast(`Restored ${normSpaces.length} spaces and ${normTasks.length} tasks to Firestore`);
        return true;
      } catch (err) {
        showToast("Failed to parse backup JSON", "error");
        return false;
      }
    },
    [assertPermission, docs, formConfigs, prefs.customLabels, settings, showToast]
  );

  const clearBoardFilters = useCallback(() => {
    setBoardSearch("");
    setAssigneeFilter(null);
    setPriorityFilter("all");
    setLabelFilter("all");
    setEpicFilter("all");
    setDueFilter("all");
  }, []);

  const activeSpaceTasks = useMemo(() => {
    if (!activeSpace) return [];
    return visibleTasks
      .filter((t) => t.spaceId === activeSpace.id)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [visibleTasks, activeSpace]);

  const filteredSpaceTasks = useMemo(() => {
    const q = boardSearch.trim().toLowerCase();
    const today = todayISO();
    const weekOut = new Date();
    weekOut.setDate(weekOut.getDate() + 7);
    const weekISO = weekOut.toISOString().slice(0, 10);

    return activeSpaceTasks.filter((t) => {
      if (q) {
        const match =
          t.title?.toLowerCase().includes(q) ||
          t.key?.toLowerCase().includes(q) ||
          t.description?.toLowerCase().includes(q) ||
          (t.labels || []).some((l) => l.toLowerCase().includes(q));
        if (!match) return false;
      }
      if (assigneeFilter === "unassigned" && t.assigneeId) return false;
      if (assigneeFilter && assigneeFilter !== "unassigned" && t.assigneeId !== assigneeFilter)
        return false;
      if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
      if (labelFilter !== "all" && !(t.labels || []).includes(labelFilter)) return false;
      if (epicFilter !== "all" && t.epicId !== epicFilter) return false;
      if (dueFilter === "overdue" && (!t.dueDate || t.dueDate >= today || t.status === "Done"))
        return false;
      if (dueFilter === "week" && (!t.dueDate || t.dueDate < today || t.dueDate > weekISO))
        return false;
      if (dueFilter === "nodate" && t.dueDate) return false;
      return true;
    });
  }, [
    activeSpaceTasks,
    assigneeFilter,
    boardSearch,
    dueFilter,
    epicFilter,
    labelFilter,
    priorityFilter,
  ]);

  const openCreateModal = useCallback(
    (defaults = {}) => {
      if (!assertPermission("task:create", activeSpace)) return;
      setCreateModalState({ open: true, defaults });
    },
    [activeSpace, assertPermission]
  );

  const closeCreateModal = useCallback(() => {
    setCreateModalState({ open: false, defaults: {} });
  }, []);

  const openCreateProjectModal = useCallback(() => {
    if (!assertPermission("project:create")) return;
    setProjectModalState({ open: true, mode: "create", space: null });
  }, [assertPermission]);

  const openEditProjectModal = useCallback(
    (space) => {
      if (!assertPermission("project:edit", space)) return;
      setProjectModalState({ open: true, mode: "edit", space });
    },
    [assertPermission]
  );

  const closeProjectModal = useCallback(() => {
    setProjectModalState({ open: false, mode: "create", space: null });
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (!effectiveUser) return;
      const tag = document.activeElement?.tagName?.toLowerCase();
      const isEditing =
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        document.activeElement?.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setGlobalSearchOpen((v) => !v);
      } else if (e.key === "/" && !isEditing) {
        e.preventDefault();
        setGlobalSearchOpen(true);
      } else if (e.key === "Escape") {
        if (confirmState) closeConfirm();
        else if (globalSearchOpen) setGlobalSearchOpen(false);
        else if (selectedTaskId) setSelectedTaskId(null);
        else if (createModalState.open) closeCreateModal();
        else if (projectModalState.open) closeProjectModal();
        else if (settingsModalOpen) setSettingsModalOpen(false);
        else if (customizeSidebarOpen) setCustomizeSidebarOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    closeConfirm,
    closeCreateModal,
    closeProjectModal,
    confirmState,
    createModalState.open,
    customizeSidebarOpen,
    effectiveUser,
    globalSearchOpen,
    projectModalState.open,
    selectedTaskId,
    settingsModalOpen,
  ]);

  const value = {
    loading,
    employees,
    allSpaces: spaces,
    spaces: visibleSpaces,
    allTasks: tasks,
    tasks: visibleTasks,
    reports,
    docs: visibleDocs,
    settings,
    actualUser,
    currentUser: effectiveUser,
    effectiveUser,
    previewRole,
    setPreviewRole,
    signInWithEmail,
    signUpWithEmail,
    sendPasswordReset,
    logout,
    activeSpace,
    activeSpaceTasks,
    filteredSpaceTasks,
    activeTab,
    setActiveTab,
    globalSection,
    setGlobalSection,
    sidebarCollapsed: prefs.sidebarCollapsed,
    setSidebarCollapsed: (val) =>
      updatePrefs((prev) => ({
        ...prev,
        sidebarCollapsed: typeof val === "function" ? val(prev.sidebarCollapsed) : val,
      })),
    compactView: prefs.compactView,
    setCompactView: (val) => updatePrefs({ compactView: val }),
    customLabels: prefs.customLabels,
    addCustomLabel,
    removeCustomLabel,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    fullscreenMode,
    setFullscreenMode,
    recentSpaceIds: prefs.recentSpaceIds,
    recentTaskIds: prefs.recentTaskIds,
    sidebarSections: prefs.sidebarSections,
    setSidebarSections: (updater) =>
      updatePrefs((prev) => ({
        ...prev,
        sidebarSections:
          typeof updater === "function" ? updater(prev.sidebarSections) : updater,
      })),
    boardSearch,
    setBoardSearch,
    assigneeFilter,
    setAssigneeFilter,
    priorityFilter,
    setPriorityFilter,
    labelFilter,
    setLabelFilter,
    epicFilter,
    setEpicFilter,
    dueFilter,
    setDueFilter,
    groupBy,
    setGroupBy,
    clearBoardFilters,
    selectedTask,
    selectedTaskId,
    setSelectedTaskId: openTaskDetail,
    createModalState,
    openCreateModal,
    closeCreateModal,
    projectModalState,
    openCreateProjectModal,
    openEditProjectModal,
    closeProjectModal,
    globalSearchOpen,
    setGlobalSearchOpen,
    settingsModalOpen,
    setSettingsModalOpen,
    customizeSidebarOpen,
    setCustomizeSidebarOpen,
    confirmState,
    requestConfirm,
    closeConfirm,
    notifications,
    markAllNotificationsRead,
    selectSpace,
    syncDefaultProjects,
    syncDefaultTeam,
    createTask,
    updateTask,
    toggleStarTask,
    deleteTask,
    bulkDeleteTasks,
    bulkUpdateTasks,
    cloneTask,
    moveTask,
    createSpace,
    updateSpace,
    duplicateSpace,
    deleteSpace,
    toggleStarSpace,
    addSpaceColumn,
    renameSpaceColumn,
    deleteSpaceColumn,
    addEpicToSpace,
    saveDoc,
    deleteDoc,
    getFormConfig,
    saveFormConfig,
    saveEmployee,
    deleteEmployee,
    saveSettings,
    exportWorkspaceBackup,
    importWorkspaceBackup,
    normalizeStatus,
  };

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace must be used within WorkspaceProvider");
  return ctx;
}

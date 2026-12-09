import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_SPACE_ID,
  generateStarterTasksForSpaces,
  normalizeSpace,
  normalizeStatus,
  normalizeTask,
  SEED_EMPLOYEES,
  SEED_PROJECTS,
  storageGet,
  storageSet,
  subscribeKey,
  todayISO,
  uid,
} from "../services/storageService";
import { DEFAULT_COLUMNS } from "../data/seedProjects";
import { useToast } from "./ToastContext";

const WorkspaceContext = createContext(null);

function mergeEmployees(existing) {
  const seedMap = new Map(SEED_EMPLOYEES.map((e) => [e.id, e]));
  const filtered = (Array.isArray(existing) ? existing : [])
    .filter(
      (e) =>
        e.id !== "deepika" &&
        e.name?.toLowerCase() !== "deepika" &&
        e.id !== "ashish" &&
        !e.name?.toLowerCase().includes("ashish")
    )
    .map((e) => {
      const seed = seedMap.get(e.id);
      return seed ? { ...e, ...seed } : e;
    });

  const existingIds = new Set(filtered.map((e) => e.id));
  SEED_EMPLOYEES.forEach((se) => {
    if (!existingIds.has(se.id)) filtered.push(se);
  });

  // Order seed members in canonical org order first, then any custom added members
  const seedOrder = new Map(SEED_EMPLOYEES.map((e, i) => [e.id, i]));
  return filtered.sort((a, b) => {
    const ia = seedOrder.has(a.id) ? seedOrder.get(a.id) : 999;
    const ib = seedOrder.has(b.id) ? seedOrder.get(b.id) : 999;
    return ia - ib;
  });
}

function defaultFormConfig(space) {
  return {
    title: `${space?.name || "Client"} Task Request`,
    description: "Submit an SEO update, bug fix, ad campaign, or content request directly to To Do.",
    targetColumn: "To Do",
    fields: [
      { id: "title", label: "Summary", type: "text", required: true, enabled: true, placeholder: "Brief summary of what needs to be done" },
      { id: "description", label: "Description", type: "textarea", required: false, enabled: true, placeholder: "Links, keywords, context, or acceptance criteria" },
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

export function WorkspaceProvider({ children }) {
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState(SEED_EMPLOYEES);
  const [spaces, setSpaces] = useState(() => SEED_PROJECTS.map((p, i) => normalizeSpace(p, i)));
  const [tasks, setTasks] = useState([]);
  const [reports, setReports] = useState([]);
  const [docs, setDocs] = useState(() => buildSeedDocs());
  const [formConfigs, setFormConfigs] = useState({});
  const [settings, setSettings] = useState({
    reportDeadline: "18:30",
    reminderMessage: "Your daily work report has not been submitted. Please submit it before the reporting deadline.",
  });

  // Navigation & UI state
  const [currentUserId, setCurrentUserId] = useState("pawan");
  const [activeSpaceId, setActiveSpaceId] = useState(DEFAULT_SPACE_ID);
  const [activeTab, setActiveTab] = useState("board"); // board | list | summary | timeline | forms | docs
  const [globalSection, setGlobalSection] = useState("dashboards"); // dashboards | space | for-you | recent | starred | filters | teams
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [fullscreenMode, setFullscreenMode] = useState(false);
  const [recentSpaceIds, setRecentSpaceIds] = useState([
    "proj-infique",
    "proj-jec",
    "proj-medical365",
    "proj-chisel-drop",
  ]);
  const [sidebarSections, setSidebarSections] = useState({
    forYou: true,
    recent: true,
    starred: true,
    dashboards: true,
    filters: true,
    teams: true,
  });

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
  const [createSpaceModalOpen, setCreateSpaceModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [customizeSidebarOpen, setCustomizeSidebarOpen] = useState(false);
  const [activityNotifications, setActivityNotifications] = useState([]);
  const [dismissedNotifIds, setDismissedNotifIds] = useState([]);

  // Initial load + Firestore subscriptions
  useEffect(() => {
    let unsubs = [];
    (async () => {
      const [emp, rep, tsk, proj, set, savedDocs, savedForms] = await Promise.all([
        storageGet("employees", SEED_EMPLOYEES),
        storageGet("daily_reports", []),
        storageGet("tasks", null),
        storageGet("projects", null),
        storageGet("settings", null),
        storageGet("space_docs", null),
        storageGet("space_forms", null),
      ]);

      const mergedEmployees = mergeEmployees(emp);
      setEmployees(mergedEmployees);
      if (JSON.stringify(emp) !== JSON.stringify(mergedEmployees)) {
        await storageSet("employees", mergedEmployees);
      }
      if (mergedEmployees.some((e) => e.id === "pawan")) setCurrentUserId("pawan");
      else if (mergedEmployees[0]) setCurrentUserId(mergedEmployees[0].id);

      const hasExistingSpaces = Array.isArray(proj) && proj.length > 0;
      const rawSpaces = hasExistingSpaces ? proj : SEED_PROJECTS;
      const normSpaces = rawSpaces.map((p, idx) => normalizeSpace(p, idx));
      const spacesMap = new Map(normSpaces.map((s) => [s.id, s]));

      const hasExistingTasks = Array.isArray(tsk) && tsk.length > 0;
      const rawTasks = hasExistingTasks
        ? tsk
        : generateStarterTasksForSpaces(normSpaces, mergedEmployees);

      const keyCounters = new Map();
      const normTasks = rawTasks.map((t, idx) => {
        const n = normalizeTask(t, spacesMap, keyCounters);
        if (typeof t.order !== "number") n.order = idx;
        return n;
      });

      setSpaces(normSpaces);
      setTasks(normTasks);
      if (normSpaces[0] && !spacesMap.has(DEFAULT_SPACE_ID)) {
        setActiveSpaceId(normSpaces[0].id);
      }

      // Only seed to Firestore if database had no spaces/tasks yet
      if (!hasExistingSpaces) {
        await storageSet("projects", normSpaces);
      }
      if (!hasExistingTasks) {
        await storageSet("tasks", normTasks);
      }

      if (Array.isArray(rep)) setReports(rep);
      if (set) setSettings(set);
      if (Array.isArray(savedDocs) && savedDocs.length) setDocs(savedDocs);
      if (savedForms && typeof savedForms === "object") setFormConfigs(savedForms);

      setLoading(false);

      unsubs = [
        subscribeKey("employees", (val) => {
          if (Array.isArray(val) && val.length) setEmployees(mergeEmployees(val));
        }),
        subscribeKey("projects", (val) => {
          if (Array.isArray(val) && val.length) {
            setSpaces(val.map((p, idx) => normalizeSpace(p, idx)));
          }
        }),
        subscribeKey("tasks", (val) => {
          if (Array.isArray(val)) {
            setSpaces((currSpaces) => {
              const sMap = new Map(currSpaces.map((s) => [s.id, s]));
              const counters = new Map();
              setTasks(
                val.map((t, idx) => {
                  const n = normalizeTask(t, sMap, counters);
                  if (typeof t.order !== "number") n.order = idx;
                  return n;
                })
              );
              return currSpaces;
            });
          }
        }),
        subscribeKey("daily_reports", (val) => {
          if (Array.isArray(val)) setReports(val);
        }),
        subscribeKey("settings", (val) => {
          if (val) setSettings(val);
        }),
        subscribeKey("space_docs", (val) => {
          if (Array.isArray(val)) setDocs(val);
        }),
        subscribeKey("space_forms", (val) => {
          if (val && typeof val === "object") setFormConfigs(val);
        }),
      ];
    })();

    return () => {
      unsubs.forEach((u) => {
        if (typeof u === "function") u();
      });
    };
  }, []);

  const currentUser = useMemo(
    () => employees.find((e) => e.id === currentUserId) || employees[0],
    [employees, currentUserId]
  );

  const activeSpace = useMemo(
    () => spaces.find((s) => s.id === activeSpaceId) || spaces[0],
    [spaces, activeSpaceId]
  );

  const selectedTask = useMemo(
    () => tasks.find((t) => t.id === selectedTaskId) || null,
    [tasks, selectedTaskId]
  );

  // Combine recurring Wednesday / pending SEO / Site Down / overdue alerts with live activity
  const notifications = useMemo(() => {
    const today = todayISO();
    const isWednesday = new Date().getDay() === 3;
    const derived = [];

    spaces.forEach((sp) => {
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

    tasks.forEach((t) => {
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

    return [...activityNotifications, ...derived].slice(0, 20);
  }, [activityNotifications, dismissedNotifIds, spaces, tasks]);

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

  const selectSpace = useCallback((spaceId, tab = null) => {
    setActiveSpaceId(spaceId);
    setGlobalSection("space");
    if (tab) setActiveTab(tab);
    setRecentSpaceIds((prev) => [spaceId, ...prev.filter((id) => id !== spaceId)].slice(0, 8));
    setMobileSidebarOpen(false);
  }, []);

  // One-click Sync Default Projects (merges 21 agency Spaces & starter tasks without wiping user edits)
  const syncDefaultProjects = useCallback(async () => {
    const mergedEmployees = mergeEmployees(employees);
    setEmployees(mergedEmployees);
    await storageSet("employees", mergedEmployees);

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
    const generated = generateStarterTasksForSpaces(missingStarterSpaces, mergedEmployees);

    const sMap = new Map(nextSpaces.map((s) => [s.id, s]));
    const counters = new Map();
    const existingNorm = tasks.map((t) => normalizeTask(t, sMap, counters));
    const addedTasksNorm = generated.map((t) => normalizeTask(t, sMap, counters));
    const nextTasks = [...existingNorm, ...addedTasksNorm];

    setSpaces(nextSpaces);
    setTasks(nextTasks);
    await storageSet("projects", nextSpaces);
    await storageSet("tasks", nextTasks);

    showToast(
      `Synced ${nextSpaces.length} Spaces (${addedSpaces} added, ${addedTasksNorm.length} starter tasks created)`
    );
  }, [employees, showToast, spaces, tasks]);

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

  const createTask = useCallback(
    async (input) => {
      const targetSpaceId = input.spaceId || activeSpace?.id || spaces[0]?.id || DEFAULT_SPACE_ID;
      const now = new Date().toISOString();
      const sp = spaces.find((s) => s.id === targetSpaceId);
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
        reporterId: input.reporterId || currentUser?.id || "shivam",
        epicId: input.epicId || "",
        team: input.team || currentUser?.team || "SEO",
        labels: Array.isArray(input.labels) ? input.labels : [],
        startDate: input.startDate || todayISO(),
        dueDate: input.dueDate || "",
        subtasks: Array.isArray(input.subtasks) ? input.subtasks : [],
        attachments: Array.isArray(input.attachments) ? input.attachments : [],
        linkedItems: Array.isArray(input.linkedItems) ? input.linkedItems : [],
        comments: [],
        history: [
          {
            id: uid("hist"),
            actorId: currentUser?.id || "shivam",
            text: `created ${key} in ${sp?.name || "Space"}`,
            createdAt: now,
          },
        ],
        watchers: currentUser?.id ? [currentUser.id] : [],
        order: columnTasks.length,
        createdAt: now,
        updatedAt: now,
      };

      const next = [...tasks, newTask];
      setTasks(next);
      await storageSet("tasks", next);
      pushNotification(`${key} created`, newTask.title, newTask.id, newTask.spaceId);
      return newTask;
    },
    [activeSpace, currentUser, nextKeyForSpace, pushNotification, spaces, tasks]
  );

  const updateTask = useCallback(
    async (taskId, patch, historyText = null) => {
      const now = new Date().toISOString();
      const next = tasks.map((t) => {
        if (t.id !== taskId) return t;
        const nextSpaceId = patch.spaceId ?? t.spaceId;
        const nextAssignee = patch.assigneeId !== undefined ? patch.assigneeId : t.assigneeId;
        const updatedHistory = historyText
          ? [
              ...(t.history || []),
              {
                id: uid("hist"),
                actorId: currentUser?.id || "shivam",
                text: historyText,
                createdAt: now,
              },
            ]
          : t.history || [];

        return {
          ...t,
          ...patch,
          spaceId: nextSpaceId,
          projectId: nextSpaceId,
          assigneeId: nextAssignee,
          assignedTo: nextAssignee,
          history: updatedHistory,
          updatedAt: now,
        };
      });
      setTasks(next);
      await storageSet("tasks", next);
    },
    [currentUser, tasks]
  );

  const deleteTask = useCallback(
    async (taskId) => {
      const removed = tasks.find((t) => t.id === taskId);
      const next = tasks
        .filter((t) => t.id !== taskId)
        .map((t) => ({
          ...t,
          linkedItems: (t.linkedItems || []).filter((l) => l.targetId !== taskId),
        }));
      setTasks(next);
      if (selectedTaskId === taskId) setSelectedTaskId(null);
      await storageSet("tasks", next);
      if (removed) showToast(`Deleted ${removed.key}`, "info");
    },
    [selectedTaskId, showToast, tasks]
  );

  const cloneTask = useCallback(
    async (taskId) => {
      const source = tasks.find((t) => t.id === taskId);
      if (!source) return null;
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
        setSelectedTaskId(cloned.id);
        showToast(`Cloned as ${cloned.key}`);
      }
      return cloned;
    },
    [createTask, showToast, tasks]
  );

  const moveTask = useCallback(
    async (taskId, targetStatus, targetIndex = null) => {
      const moving = tasks.find((t) => t.id === taskId);
      if (!moving) return;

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
                actorId: currentUser?.id || "shivam",
                text: `changed status from ${moving.status} to ${targetStatus}`,
                createdAt: now,
              },
            ],
      };

      destList.splice(insertAt, 0, updatedMoving);
      const orderById = new Map(destList.map((item, idx) => [item.id, idx]));

      const next = tasks.map((t) => {
        if (t.id === taskId) {
          return { ...updatedMoving, order: orderById.get(t.id) ?? insertAt };
        }
        if (orderById.has(t.id)) {
          return { ...t, order: orderById.get(t.id) };
        }
        return t;
      });

      setTasks(next);
      await storageSet("tasks", next);

      if (!sameCol) {
        pushNotification(`${moving.key} → ${targetStatus}`, `${moving.title}`, moving.id, moving.spaceId);
      }
    },
    [currentUser, pushNotification, tasks]
  );

  const createSpace = useCallback(
    async ({ name, key, description, url, niche, platform, services, status, color }) => {
      const cleanKey =
        (key || name.slice(0, 3)).replace(/[^a-zA-Z0-9]/g, "").toUpperCase() || "CLI";
      const newSpace = normalizeSpace({
        id: uid("proj"),
        orderIndex: spaces.length + 1,
        key: cleanKey,
        name: name.trim(),
        description: description || "",
        url: url || "",
        niche: niche || "Client Project",
        platform: platform || "Custom HTML",
        services: Array.isArray(services) ? services : [],
        status: status || "Active",
        seoReport: "N/A",
        color: color || "bg-[#579DFF]",
        starred: true,
        columns: DEFAULT_COLUMNS,
        epics: [],
      });
      const next = [...spaces, newSpace];
      setSpaces(next);
      await storageSet("projects", next);
      selectSpace(newSpace.id, "board");
      showToast(`Created space "${newSpace.name}"`);
      return newSpace;
    },
    [selectSpace, showToast, spaces]
  );

  const updateSpace = useCallback(
    async (spaceId, patch) => {
      const next = spaces.map((s) => (s.id === spaceId ? { ...s, ...patch } : s));
      setSpaces(next);
      await storageSet("projects", next);
    },
    [spaces]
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
    [showToast, spaces, updateSpace]
  );

  const addEpicToSpace = useCallback(
    async (spaceId, epicName) => {
      const clean = epicName.trim();
      if (!clean) return null;
      const space = spaces.find((s) => s.id === spaceId);
      if (!space) return null;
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
    [showToast, spaces, updateSpace]
  );

  const saveDoc = useCallback(
    async (docInput) => {
      const now = new Date().toISOString();
      const exists = docs.some((d) => d.id === docInput.id);
      const next = exists
        ? docs.map((d) => (d.id === docInput.id ? { ...d, ...docInput, updatedAt: now } : d))
        : [
            {
              id: uid("doc"),
              spaceId: activeSpace?.id || DEFAULT_SPACE_ID,
              authorId: currentUser?.id || "shivam",
              createdAt: now,
              updatedAt: now,
              ...docInput,
            },
            ...docs,
          ];
      setDocs(next);
      await storageSet("space_docs", next);
    },
    [activeSpace, currentUser, docs]
  );

  const deleteDoc = useCallback(
    async (docId) => {
      const next = docs.filter((d) => d.id !== docId);
      setDocs(next);
      await storageSet("space_docs", next);
      showToast("Page deleted", "info");
    },
    [docs, showToast]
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
      const next = { ...formConfigs, [spaceId]: config };
      setFormConfigs(next);
      await storageSet("space_forms", next);
      showToast("Form configuration saved");
    },
    [formConfigs, showToast]
  );

  const saveEmployee = useCallback(
    async (emp) => {
      const exists = employees.some((e) => e.id === emp.id);
      const next = exists ? employees.map((e) => (e.id === emp.id ? emp : e)) : [...employees, emp];
      setEmployees(next);
      await storageSet("employees", next);
      showToast(exists ? "Member updated" : "Team member added");
    },
    [employees, showToast]
  );

  const saveSettings = useCallback(
    async (nextSettings) => {
      setSettings(nextSettings);
      await storageSet("settings", nextSettings);
      showToast("Workspace settings saved");
    },
    [showToast]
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
    return tasks
      .filter((t) => t.spaceId === activeSpace?.id)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [tasks, activeSpace]);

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
      if (assigneeFilter && assigneeFilter !== "unassigned" && t.assigneeId !== assigneeFilter) return false;
      if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
      if (labelFilter !== "all" && !(t.labels || []).includes(labelFilter)) return false;
      if (epicFilter !== "all" && t.epicId !== epicFilter) return false;
      if (dueFilter === "overdue" && (!t.dueDate || t.dueDate >= today || t.status === "Done")) return false;
      if (dueFilter === "week" && (!t.dueDate || t.dueDate < today || t.dueDate > weekISO)) return false;
      if (dueFilter === "nodate" && t.dueDate) return false;
      return true;
    });
  }, [activeSpaceTasks, assigneeFilter, boardSearch, dueFilter, epicFilter, labelFilter, priorityFilter]);

  const openCreateModal = useCallback((defaults = {}) => {
    setCreateModalState({ open: true, defaults });
  }, []);

  const closeCreateModal = useCallback(() => {
    setCreateModalState({ open: false, defaults: {} });
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        if (selectedTaskId) setSelectedTaskId(null);
        else if (createModalState.open) closeCreateModal();
        else if (createSpaceModalOpen) setCreateSpaceModalOpen(false);
        else if (settingsModalOpen) setSettingsModalOpen(false);
        else if (customizeSidebarOpen) setCustomizeSidebarOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    closeCreateModal,
    createModalState.open,
    createSpaceModalOpen,
    customizeSidebarOpen,
    selectedTaskId,
    settingsModalOpen,
  ]);

  const value = {
    loading,
    employees,
    spaces,
    tasks,
    reports,
    docs,
    settings,
    currentUser,
    setCurrentUserId,
    activeSpace,
    activeSpaceTasks,
    filteredSpaceTasks,
    activeTab,
    setActiveTab,
    globalSection,
    setGlobalSection,
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    fullscreenMode,
    setFullscreenMode,
    recentSpaceIds,
    sidebarSections,
    setSidebarSections,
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
    setSelectedTaskId,
    createModalState,
    openCreateModal,
    closeCreateModal,
    createSpaceModalOpen,
    setCreateSpaceModalOpen,
    settingsModalOpen,
    setSettingsModalOpen,
    customizeSidebarOpen,
    setCustomizeSidebarOpen,
    notifications,
    markAllNotificationsRead,
    selectSpace,
    syncDefaultProjects,
    createTask,
    updateTask,
    deleteTask,
    cloneTask,
    moveTask,
    createSpace,
    updateSpace,
    toggleStarSpace,
    addSpaceColumn,
    addEpicToSpace,
    saveDoc,
    deleteDoc,
    getFormConfig,
    saveFormConfig,
    saveEmployee,
    saveSettings,
    normalizeStatus,
  };

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace must be used within WorkspaceProvider");
  return ctx;
}

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  LayoutDashboard, ClipboardList, Users, FolderKanban, CalendarDays,
  Settings as SettingsIcon, LogOut, CheckCircle2, Circle, AlertCircle,
  Clock, Plus, X, Search, ChevronRight, ChevronDown, Trash2, Pencil,
  ArrowLeft, Download, Bell, ShieldCheck, Paperclip, Loader2
} from "lucide-react";
import { firestoreSubscribe } from "./firebase";

/* ---------------------------------------------------------------------- */
/* Seed / constant data                                                    */
/* ---------------------------------------------------------------------- */

const SEED_EMPLOYEES = [
  { id: "deepesh", name: "Deepesh Yadav", role: "SEO & Website Maintenance", pin: "1111",
    categories: ["SEO", "Website Maintenance", "Technical SEO", "On-page SEO", "Analytics", "Search Console", "Content", "Performance", "Bug Fix"] },
  { id: "manish", name: "Manish", role: "React Native Developer", pin: "2222",
    categories: ["React Native", "UI Development", "API Integration", "Bug Fix", "Testing", "Performance", "Git", "App Build", "Release"] },
  { id: "aryan", name: "Aryan", role: "React Native Developer", pin: "3333",
    categories: ["React Native", "UI Development", "API Integration", "Bug Fix", "Testing", "Performance", "Git", "App Build", "Release"] },
  { id: "tushar", name: "Tushar", role: "SEO Intern", pin: "4444",
    categories: ["Keyword Research", "Competitor Research", "Content Research", "On-page SEO", "Internal Linking", "SEO Data", "Reporting"] },
];

const ADMIN_PIN = "9999";

const SEED_PROJECTS = [
  { id: "proj-seo", name: "SEO", description: "Ongoing organic search work across company properties." },
  { id: "proj-webmaint", name: "Website Maintenance", description: "Upkeep and fixes for the main company website." },
  { id: "proj-mobile", name: "Mobile App", description: "The company's React Native mobile application." },
  { id: "proj-client", name: "Client Website", description: "Work delivered for an external client site." },
];

const WAITING_FOR_OPTIONS = ["Manager", "Client", "Designer", "Developer", "Content", "Approval", "API/Backend", "Other", "Nothing — not blocked"];
const TASK_STATUSES = ["Completed", "In Progress", "Pending", "Blocked"];
const PRIORITIES = ["High", "Medium", "Low"];
const ASSIGNED_TASK_STATUSES = ["Todo", "In Progress", "Completed", "Blocked"];

function todayISO() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}
function fmtDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}
function uid(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

/* ---------------------------------------------------------------------- */
/* Storage helpers (shared, company-wide data)                            */
/* ---------------------------------------------------------------------- */

async function storageGet(key, fallback) {
  try {
    const res = await window.storage.get(key, true);
    if (!res) return fallback;
    return JSON.parse(res.value);
  } catch (e) {
    return fallback;
  }
}
async function storageSet(key, value) {
  try {
    await window.storage.set(key, JSON.stringify(value), true);
    return true;
  } catch (e) {
    console.error("storage set failed", key, e);
    return false;
  }
}

/* ---------------------------------------------------------------------- */
/* Small shared UI atoms                                                   */
/* ---------------------------------------------------------------------- */

function StatusPill({ status }) {
  const map = {
    Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    "In Progress": "bg-amber-50 text-amber-700 border-amber-200",
    Pending: "bg-slate-100 text-slate-600 border-slate-200",
    Blocked: "bg-rose-50 text-rose-700 border-rose-200",
    Todo: "bg-slate-100 text-slate-600 border-slate-200",
    Submitted: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Missing: "bg-rose-50 text-rose-700 border-rose-200",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium ${map[status] || "bg-slate-100 text-slate-600 border-slate-200"}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${
        status === "Completed" || status === "Submitted" ? "bg-emerald-500"
        : status === "In Progress" ? "bg-amber-500"
        : status === "Blocked" || status === "Missing" ? "bg-rose-500"
        : "bg-slate-400"}`} />
      {status}
    </span>
  );
}

function PriorityTag({ priority }) {
  const map = { High: "text-rose-700 bg-rose-50", Medium: "text-amber-700 bg-amber-50", Low: "text-slate-600 bg-slate-100" };
  return <span className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${map[priority] || map.Low}`}>{priority}</span>;
}

function Card({ children, className = "" }) {
  return <div className={`rounded-xl border border-slate-200 bg-white ${className}`}>{children}</div>;
}

function StatCard({ label, value, sub, tone = "slate" }) {
  const toneMap = {
    slate: "text-slate-900", emerald: "text-emerald-600", amber: "text-amber-600", rose: "text-rose-600", indigo: "text-indigo-600",
  };
  return (
    <Card className="p-4">
      <div className="text-xs font-medium text-slate-500">{label}</div>
      <div className={`mt-1.5 text-2xl font-semibold tabular-nums ${toneMap[tone]}`}>{value}</div>
      {sub && <div className="mt-0.5 text-xs text-slate-400">{sub}</div>}
    </Card>
  );
}

function Field({ label, children, hint, required }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}{required && <span className="text-rose-500"> *</span>}</span>
      <div className="mt-1.5">{children}</div>
      {hint && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
    </label>
  );
}

const inputCls = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100";
const btnPrimary = "inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors";
const btnSecondary = "inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors";
const btnGhost = "inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors";
const btnDanger = "inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors";

function EmptyState({ icon: Icon, title, body }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-slate-100">
        <Icon className="h-5 w-5 text-slate-400" />
      </div>
      <div className="text-sm font-medium text-slate-700">{title}</div>
      {body && <div className="mt-1 max-w-xs text-xs text-slate-400">{body}</div>}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Login                                                                   */
/* ---------------------------------------------------------------------- */

function LoginScreen({ employees, onLogin }) {
  const [mode, setMode] = useState("employee");
  const [selected, setSelected] = useState(employees[0]?.id || "");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mode === "admin") {
      if (pin === ADMIN_PIN) return onLogin({ role: "admin" });
      setError("Incorrect PIN for Admin.");
      return;
    }
    const emp = employees.find((e2) => e2.id === selected);
    if (emp && pin === emp.pin) return onLogin({ role: "employee", employeeId: emp.id });
    setError("Incorrect PIN for this account.");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600">
            <ClipboardList className="h-5 w-5 text-white" />
          </div>
          <h1 className="text-lg font-semibold text-slate-900">Daily Work Console</h1>
          <p className="mt-1 text-sm text-slate-500">Sign in to submit or review work updates.</p>
        </div>

        <Card className="p-5">
          <div className="mb-4 flex rounded-lg bg-slate-100 p-1 text-sm">
            <button
              type="button"
              onClick={() => { setMode("employee"); setError(""); }}
              className={`flex-1 rounded-md py-1.5 font-medium transition-colors ${mode === "employee" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}
            >Employee</button>
            <button
              type="button"
              onClick={() => { setMode("admin"); setError(""); }}
              className={`flex-1 rounded-md py-1.5 font-medium transition-colors ${mode === "admin" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}
            >Admin</button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "employee" && (
              <Field label="Your name">
                <select className={inputCls} value={selected} onChange={(e) => { setSelected(e.target.value); setError(""); }}>
                  {employees.map((e) => <option key={e.id} value={e.id}>{e.name} — {e.role}</option>)}
                </select>
              </Field>
            )}
            <Field label={mode === "admin" ? "Admin PIN" : "PIN"} hint={mode === "employee" ? "Demo PINs: Deepesh 1111 · Manish 2222 · Aryan 3333 · Tushar 4444" : "Demo PIN: 9999"}>
              <input
                type="password"
                inputMode="numeric"
                className={inputCls}
                value={pin}
                onChange={(e) => { setPin(e.target.value); setError(""); }}
                placeholder="••••"
                autoFocus
              />
            </Field>
            {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
            <button type="submit" className={`${btnPrimary} w-full`}>Sign in</button>
          </form>
        </Card>
        <p className="mt-4 text-center text-xs text-slate-400">
          Demo credentials only — this is a prototype login, not production-grade authentication.
        </p>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Shell / navigation                                                      */
/* ---------------------------------------------------------------------- */

function Shell({ session, currentEmployee, view, setView, onLogout, missingCount, children }) {
  const employeeNav = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "report", label: "Daily Report", icon: ClipboardList },
    { id: "tasks", label: "My Tasks", icon: FolderKanban },
    { id: "history", label: "My Reports", icon: CalendarDays },
  ];
  const adminNav = [
    { id: "admin-dashboard", label: "Overview", icon: LayoutDashboard },
    { id: "admin-employees", label: "Employees", icon: Users },
    { id: "admin-tasks", label: "Tasks", icon: FolderKanban },
    { id: "admin-projects", label: "Projects", icon: FolderKanban },
    { id: "admin-history", label: "Report History", icon: CalendarDays },
    { id: "admin-weekly", label: "Weekly Report", icon: ClipboardList },
    { id: "admin-settings", label: "Settings", icon: SettingsIcon },
  ];
  const nav = session.role === "admin" ? adminNav : employeeNav;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex">
        {/* Sidebar */}
        <aside className="fixed inset-y-0 left-0 z-20 hidden w-56 flex-col border-r border-slate-200 bg-white md:flex">
          <div className="flex h-14 items-center gap-2 border-b border-slate-100 px-4">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-600">
              <ClipboardList className="h-4 w-4 text-white" />
            </div>
            <span className="text-sm font-semibold">Work Console</span>
          </div>
          <nav className="flex-1 space-y-0.5 p-3">
            {nav.map((n) => (
              <button
                key={n.id}
                onClick={() => setView(n.id)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  view === n.id ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span className="flex items-center gap-2.5"><n.icon className="h-4 w-4" />{n.label}</span>
                {n.id === "admin-dashboard" && missingCount > 0 && (
                  <span className="rounded-full bg-rose-100 px-1.5 py-0.5 text-[10px] font-semibold text-rose-600">{missingCount}</span>
                )}
              </button>
            ))}
          </nav>
          <div className="border-t border-slate-100 p-3">
            <div className="mb-2 flex items-center gap-2 rounded-lg px-2 py-1.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-600">
                {session.role === "admin" ? "AD" : currentEmployee?.name?.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-medium">{session.role === "admin" ? "Admin" : currentEmployee?.name}</div>
                <div className="truncate text-xs text-slate-400">{session.role === "admin" ? "Full access" : currentEmployee?.role}</div>
              </div>
            </div>
            <button onClick={onLogout} className={`${btnGhost} w-full justify-start`}>
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
        </aside>

        {/* Mobile top bar + bottom nav */}
        <div className="flex w-full flex-col md:ml-56">
          <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur md:hidden">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-600">
                <ClipboardList className="h-4 w-4 text-white" />
              </div>
              <span className="text-sm font-semibold">Work Console</span>
            </div>
            <button onClick={onLogout} className="text-slate-400"><LogOut className="h-5 w-5" /></button>
          </header>

          <main className="flex-1 pb-20 md:pb-8">
            <div className="mx-auto max-w-6xl px-4 py-6 md:px-8">{children}</div>
          </main>

          <nav className="fixed inset-x-0 bottom-0 z-20 flex justify-around border-t border-slate-200 bg-white py-1.5 md:hidden">
            {nav.slice(0, 5).map((n) => (
              <button
                key={n.id}
                onClick={() => setView(n.id)}
                className={`flex flex-col items-center gap-0.5 rounded-lg px-3 py-1.5 text-[11px] font-medium ${view === n.id ? "text-indigo-600" : "text-slate-400"}`}
              >
                <n.icon className="h-5 w-5" />
                {n.label.split(" ")[0]}
              </button>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Employee: Dashboard                                                     */
/* ---------------------------------------------------------------------- */

function EmployeeDashboard({ employee, reports, tasks, setView }) {
  const today = todayISO();
  const todaysReport = reports.find((r) => r.employeeId === employee.id && r.date === today);
  const myTasks = tasks.filter((t) => t.assignedTo === employee.id);
  const completedToday = todaysReport ? todaysReport.tasks.filter((t) => t.status === "Completed").length : 0;
  const pendingToday = todaysReport ? todaysReport.tasks.filter((t) => t.status !== "Completed").length : 0;
  const recentReports = reports.filter((r) => r.employeeId === employee.id).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const assignedPending = myTasks.filter((t) => t.status !== "Completed");
  const assignedCompleted = myTasks.filter((t) => t.status === "Completed");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">{greeting()}, {employee.name.split(" ")[0]}</h1>
        <p className="mt-0.5 text-sm text-slate-500">{fmtDate(today)} · {employee.role}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Today's report" value={todaysReport ? "Submitted" : "Not submitted"} tone={todaysReport ? "emerald" : "rose"} />
        <StatCard label="Tasks completed today" value={completedToday} tone="emerald" />
        <StatCard label="Tasks pending today" value={pendingToday} tone="amber" />
        <StatCard label="Hours logged today" value={todaysReport ? todaysReport.workingHours : "—"} />
      </div>

      {!todaysReport && (
        <Card className="flex flex-col items-start justify-between gap-3 border-indigo-200 bg-indigo-50 p-4 sm:flex-row sm:items-center">
          <div>
            <div className="text-sm font-semibold text-indigo-900">You haven't submitted today's report yet</div>
            <div className="text-xs text-indigo-700">It only takes 2–3 minutes.</div>
          </div>
          <button onClick={() => setView("report")} className={btnPrimary}>Submit report</button>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Assigned tasks</h2>
            <button onClick={() => setView("tasks")} className="flex items-center text-xs font-medium text-indigo-600 hover:underline">
              View all <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
          {myTasks.length === 0 ? (
            <EmptyState icon={FolderKanban} title="No tasks assigned yet" />
          ) : (
            <div className="space-y-2">
              {myTasks.slice(0, 4).map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 px-3 py-2">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-slate-800">{t.title}</div>
                    <div className="text-xs text-slate-400">{t.dueDate ? `Due ${fmtDate(t.dueDate)}` : "No due date"}</div>
                  </div>
                  <StatusPill status={t.status} />
                </div>
              ))}
              <div className="pt-1 text-xs text-slate-400">{assignedCompleted.length} completed · {assignedPending.length} pending</div>
            </div>
          )}
        </Card>

        <Card className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Recent reports</h2>
            <button onClick={() => setView("history")} className="flex items-center text-xs font-medium text-indigo-600 hover:underline">
              View all <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
          {recentReports.length === 0 ? (
            <EmptyState icon={CalendarDays} title="No reports submitted yet" />
          ) : (
            <div className="space-y-2">
              {recentReports.map((r) => (
                <div key={r.id} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2">
                  <div>
                    <div className="text-sm font-medium text-slate-800">{fmtDate(r.date)}</div>
                    <div className="text-xs text-slate-400">{r.tasks.length} task{r.tasks.length !== 1 ? "s" : ""} logged · {r.workingHours}h</div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-300" />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Employee: Daily Report Form                                             */
/* ---------------------------------------------------------------------- */

function TaskRow({ task, onChange, onRemove, categories }) {
  return (
    <div className="rounded-lg border border-slate-200 p-3">
      <div className="mb-2 flex items-start justify-between gap-2">
        <input
          className={`${inputCls} font-medium`}
          placeholder="Task title"
          value={task.title}
          onChange={(e) => onChange({ ...task, title: e.target.value })}
        />
        <button onClick={onRemove} className="mt-0.5 shrink-0 text-slate-300 hover:text-rose-500"><X className="h-4 w-4" /></button>
      </div>
      <textarea
        className={`${inputCls} mb-2`}
        rows={2}
        placeholder="Short description"
        value={task.description}
        onChange={(e) => onChange({ ...task, description: e.target.value })}
      />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <select className={inputCls} value={task.status} onChange={(e) => onChange({ ...task, status: e.target.value })}>
          {TASK_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className={inputCls} value={task.priority} onChange={(e) => onChange({ ...task, priority: e.target.value })}>
          {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
        </select>
        <input
          className={inputCls}
          placeholder="Time (hrs)"
          type="number" min="0" step="0.25"
          value={task.timeSpent}
          onChange={(e) => onChange({ ...task, timeSpent: e.target.value })}
        />
        <select className={inputCls} value={task.category} onChange={(e) => onChange({ ...task, category: e.target.value })}>
          <option value="">Category…</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
          <option value="__custom">Custom…</option>
        </select>
      </div>
      {task.category === "__custom" && (
        <input
          className={`${inputCls} mt-2`}
          placeholder="Enter custom category"
          value={task.customCategory || ""}
          onChange={(e) => onChange({ ...task, customCategory: e.target.value })}
        />
      )}
    </div>
  );
}

function blankTask() {
  return { id: uid("t"), title: "", description: "", status: "Completed", priority: "Medium", timeSpent: "", category: "", customCategory: "" };
}

function DailyReportForm({ employee, reports, onSave, assignedTasks, setView }) {
  const today = todayISO();
  const existing = reports.find((r) => r.employeeId === employee.id && r.date === today);

  const [workingHours, setWorkingHours] = useState(existing?.workingHours ?? "");
  const [workPlanned, setWorkPlanned] = useState(existing?.workPlanned ?? "");
  const [taskList, setTaskList] = useState(existing?.tasks?.length ? existing.tasks : [blankTask()]);
  const [linkedTaskIds, setLinkedTaskIds] = useState(existing?.linkedTaskIds ?? []);
  const [pendingWork, setPendingWork] = useState(existing?.pendingWork ?? "");
  const [blockers, setBlockers] = useState(existing?.blockers ?? "");
  const [waitingFor, setWaitingFor] = useState(existing?.waitingFor?.type ?? "Nothing — not blocked");
  const [waitingForCustom, setWaitingForCustom] = useState(existing?.waitingFor?.customText ?? "");
  const [tomorrowPlan, setTomorrowPlan] = useState(existing?.tomorrowPlan ?? "");
  const [notes, setNotes] = useState(existing?.notes ?? "");
  const [attachmentNote, setAttachmentNote] = useState(existing?.attachmentNote ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const openAssignedTasks = assignedTasks.filter((t) => t.assignedTo === employee.id && t.status !== "Completed");

  const updateTask = (idx, updated) => setTaskList((list) => list.map((t, i) => (i === idx ? updated : t)));
  const removeTask = (idx) => setTaskList((list) => (list.length === 1 ? list : list.filter((_, i) => i !== idx)));
  const addTask = () => setTaskList((list) => [...list, blankTask()]);

  const toggleLinked = (id) => setLinkedTaskIds((ids) => (ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]));

  const canSubmit = workingHours !== "" && taskList.some((t) => t.title.trim());

  const handleSubmit = async () => {
    setSaving(true);
    const report = {
      id: existing?.id || uid("rep"),
      employeeId: employee.id,
      date: today,
      workingHours: Number(workingHours) || 0,
      workPlanned,
      tasks: taskList.filter((t) => t.title.trim()).map((t) => ({ ...t, timeSpent: Number(t.timeSpent) || 0 })),
      linkedTaskIds,
      pendingWork,
      blockers,
      waitingFor: { type: waitingFor, customText: waitingFor === "Other" ? waitingForCustom : "" },
      tomorrowPlan,
      notes,
      attachmentNote,
      submittedAt: existing?.submittedAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await onSave(report);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Daily work report</h1>
          <p className="mt-0.5 text-sm text-slate-500">{fmtDate(today)} · {employee.name}</p>
        </div>
        {existing && <StatusPill status="Submitted" />}
      </div>

      <Card className="space-y-4 p-4">
        <h2 className="text-sm font-semibold text-slate-900">Basic information</h2>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Working hours" required>
            <input type="number" min="0" step="0.25" className={inputCls} placeholder="e.g. 7.5" value={workingHours} onChange={(e) => setWorkingHours(e.target.value)} />
          </Field>
          <Field label="Date">
            <input className={`${inputCls} bg-slate-50 text-slate-500`} value={fmtDate(today)} disabled />
          </Field>
        </div>
      </Card>

      <Card className="space-y-3 p-4">
        <Field label="Work planned today" hint="What were you supposed to work on today?">
          <textarea className={inputCls} rows={2} value={workPlanned} onChange={(e) => setWorkPlanned(e.target.value)} />
        </Field>
      </Card>

      {openAssignedTasks.length > 0 && (
        <Card className="space-y-2 p-4">
          <h2 className="text-sm font-semibold text-slate-900">Assigned tasks you worked on today</h2>
          <p className="text-xs text-slate-400">Select any admin-assigned tasks this report covers.</p>
          <div className="space-y-1.5">
            {openAssignedTasks.map((t) => (
              <label key={t.id} className="flex items-center gap-2 rounded-lg border border-slate-100 px-3 py-2 text-sm">
                <input type="checkbox" checked={linkedTaskIds.includes(t.id)} onChange={() => toggleLinked(t.id)} className="h-4 w-4 rounded border-slate-300 text-indigo-600" />
                <span className="flex-1">{t.title}</span>
                <PriorityTag priority={t.priority} />
              </label>
            ))}
          </div>
        </Card>
      )}

      <Card className="space-y-3 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Work completed / in progress</h2>
          <button onClick={addTask} className={btnGhost}><Plus className="h-4 w-4" /> Add task</button>
        </div>
        <div className="space-y-3">
          {taskList.map((t, idx) => (
            <TaskRow key={t.id} task={t} onChange={(u) => updateTask(idx, u)} onRemove={() => removeTask(idx)} categories={employee.categories} />
          ))}
        </div>
      </Card>

      <Card className="space-y-4 p-4">
        <Field label="Pending work" hint="What work is still pending?">
          <textarea className={inputCls} rows={2} value={pendingWork} onChange={(e) => setPendingWork(e.target.value)} />
        </Field>
        <Field label="Blockers / problems" hint="What problem stopped or slowed your work?">
          <textarea className={inputCls} rows={2} value={blockers} onChange={(e) => setBlockers(e.target.value)} />
        </Field>
        <Field label="Waiting for">
          <select className={inputCls} value={waitingFor} onChange={(e) => setWaitingFor(e.target.value)}>
            {WAITING_FOR_OPTIONS.map((o) => <option key={o}>{o}</option>)}
          </select>
          {waitingFor === "Other" && (
            <input className={`${inputCls} mt-2`} placeholder="Describe what you're waiting for" value={waitingForCustom} onChange={(e) => setWaitingForCustom(e.target.value)} />
          )}
        </Field>
        <Field label="Tomorrow's plan" hint="What do you plan to work on tomorrow?">
          <textarea className={inputCls} rows={2} value={tomorrowPlan} onChange={(e) => setTomorrowPlan(e.target.value)} />
        </Field>
        <Field label="Additional notes" hint="Optional">
          <textarea className={inputCls} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Field>
        <Field label="Attachment" hint="Optional — describe or paste a link to a screenshot/file as proof of work">
          <div className="relative">
            <Paperclip className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input className={`${inputCls} pl-9`} placeholder="e.g. link to screenshot / doc" value={attachmentNote} onChange={(e) => setAttachmentNote(e.target.value)} />
          </div>
        </Field>
      </Card>

      <div className="sticky bottom-16 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white/95 p-3 backdrop-blur md:bottom-0">
        <button onClick={() => setView("dashboard")} className={btnSecondary}><ArrowLeft className="h-4 w-4" /> Back</button>
        <div className="flex items-center gap-3">
          {saved && <span className="text-xs font-medium text-emerald-600">Saved ✓</span>}
          <button disabled={!canSubmit || saving} onClick={handleSubmit} className={btnPrimary}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {existing ? "Update report" : "Submit report"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Employee: My Tasks                                                      */
/* ---------------------------------------------------------------------- */

function MyTasks({ employee, tasks, onUpdateTask, projects }) {
  const myTasks = tasks.filter((t) => t.assignedTo === employee.id);
  const projectName = (id) => projects.find((p) => p.id === id)?.name || "—";

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-900">My tasks</h1>
      {myTasks.length === 0 ? (
        <Card className="p-4"><EmptyState icon={FolderKanban} title="No tasks assigned" body="Tasks assigned to you by admin will appear here." /></Card>
      ) : (
        <div className="space-y-2">
          {myTasks.map((t) => (
            <Card key={t.id} className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-medium text-slate-900">{t.title}</div>
                  {t.description && <div className="mt-0.5 text-sm text-slate-500">{t.description}</div>}
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <PriorityTag priority={t.priority} />
                    <span>{projectName(t.projectId)}</span>
                    {t.dueDate && <span>Due {fmtDate(t.dueDate)}</span>}
                  </div>
                </div>
                <select
                  className={`${inputCls} w-auto`}
                  value={t.status}
                  onChange={(e) => onUpdateTask({ ...t, status: e.target.value })}
                >
                  {ASSIGNED_TASK_STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Employee: My Report History                                             */
/* ---------------------------------------------------------------------- */

function ReportDetail({ report, employeeName }) {
  return (
    <Card className="space-y-4 p-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-semibold text-slate-900">{fmtDate(report.date)}</div>
          <div className="text-xs text-slate-400">{employeeName} · {report.workingHours}h logged</div>
        </div>
      </div>
      {report.workPlanned && <div><div className="text-xs font-medium text-slate-500">Planned</div><p className="text-sm text-slate-700">{report.workPlanned}</p></div>}
      <div>
        <div className="mb-1.5 text-xs font-medium text-slate-500">Tasks ({report.tasks.length})</div>
        <div className="space-y-1.5">
          {report.tasks.map((t) => (
            <div key={t.id} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm">
              <span className="min-w-0 truncate">{t.title}</span>
              <div className="flex shrink-0 items-center gap-2">
                <span className="text-xs text-slate-400">{t.timeSpent}h</span>
                <StatusPill status={t.status} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {report.pendingWork && <div><div className="text-xs font-medium text-slate-500">Pending work</div><p className="text-sm text-slate-700">{report.pendingWork}</p></div>}
        {report.blockers && <div><div className="text-xs font-medium text-slate-500">Blockers</div><p className="text-sm text-slate-700">{report.blockers}</p></div>}
        <div><div className="text-xs font-medium text-slate-500">Waiting for</div><p className="text-sm text-slate-700">{report.waitingFor?.type}{report.waitingFor?.customText ? ` — ${report.waitingFor.customText}` : ""}</p></div>
        {report.tomorrowPlan && <div><div className="text-xs font-medium text-slate-500">Tomorrow's plan</div><p className="text-sm text-slate-700">{report.tomorrowPlan}</p></div>}
      </div>
      {report.notes && <div><div className="text-xs font-medium text-slate-500">Notes</div><p className="text-sm text-slate-700">{report.notes}</p></div>}
      {report.attachmentNote && <div className="flex items-center gap-1.5 text-xs text-indigo-600"><Paperclip className="h-3.5 w-3.5" />{report.attachmentNote}</div>}
    </Card>
  );
}

function MyReportHistory({ employee, reports }) {
  const [openId, setOpenId] = useState(null);
  const mine = reports.filter((r) => r.employeeId === employee.id).sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-900">My reports</h1>
      {mine.length === 0 ? (
        <Card className="p-4"><EmptyState icon={CalendarDays} title="No reports yet" /></Card>
      ) : (
        <div className="space-y-2">
          {mine.map((r) => (
            <div key={r.id}>
              <Card className="cursor-pointer p-4" >
                <div className="flex items-center justify-between" onClick={() => setOpenId(openId === r.id ? null : r.id)}>
                  <div>
                    <div className="font-medium text-slate-900">{fmtDate(r.date)}</div>
                    <div className="text-xs text-slate-400">{r.tasks.length} tasks · {r.workingHours}h</div>
                  </div>
                  <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${openId === r.id ? "rotate-180" : ""}`} />
                </div>
              </Card>
              {openId === r.id && <div className="mt-2"><ReportDetail report={r} employeeName={employee.name} /></div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Admin: Overview Dashboard                                               */
/* ---------------------------------------------------------------------- */

function AdminDashboard({ employees, reports, tasks, setView, openEmployee }) {
  const today = todayISO();
  const todaysReports = reports.filter((r) => r.date === today);
  const submittedIds = new Set(todaysReports.map((r) => r.employeeId));
  const missing = employees.filter((e) => !submittedIds.has(e.id));

  const totalTasksCompleted = todaysReports.reduce((s, r) => s + r.tasks.filter((t) => t.status === "Completed").length, 0);
  const totalTasksPending = todaysReports.reduce((s, r) => s + r.tasks.filter((t) => t.status === "Pending" || t.status === "In Progress").length, 0);
  const totalBlocked = todaysReports.reduce((s, r) => s + r.tasks.filter((t) => t.status === "Blocked").length, 0);
  const totalHours = todaysReports.reduce((s, r) => s + (r.workingHours || 0), 0);

  const rowFor = (emp) => {
    const r = todaysReports.find((rep) => rep.employeeId === emp.id);
    return {
      emp,
      submitted: !!r,
      completed: r ? r.tasks.filter((t) => t.status === "Completed").length : null,
      pending: r ? r.tasks.filter((t) => t.status === "Pending" || t.status === "In Progress").length : null,
      blocked: r ? r.tasks.filter((t) => t.status === "Blocked").length : null,
      hours: r ? r.workingHours : null,
    };
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Today's team overview</h1>
        <p className="mt-0.5 text-sm text-slate-500">{fmtDate(today)}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Total employees" value={employees.length} />
        <StatCard label="Reports submitted" value={`${submittedIds.size}/${employees.length}`} tone="emerald" />
        <StatCard label="Reports missing" value={missing.length} tone={missing.length ? "rose" : "slate"} />
        <StatCard label="Total hours today" value={totalHours} />
        <StatCard label="Tasks completed" value={totalTasksCompleted} tone="emerald" />
        <StatCard label="Tasks pending" value={totalTasksPending} tone="amber" />
        <StatCard label="Blocked tasks" value={totalBlocked} tone={totalBlocked ? "rose" : "slate"} />
        <StatCard label="Open assigned tasks" value={tasks.filter((t) => t.status !== "Completed").length} />
      </div>

      {missing.length > 0 && (
        <Card className="border-rose-200 bg-rose-50 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-rose-800">
            <AlertCircle className="h-4 w-4" /> Daily reports missing
          </div>
          <div className="mt-2 space-y-1">
            {missing.map((e) => (
              <div key={e.id} className="flex items-center justify-between text-sm text-rose-700">
                <span>{e.name} — {e.role}</span>
              </div>
            ))}
          </div>
          <button onClick={() => setView("admin-employees")} className={`${btnSecondary} mt-3 border-rose-300 bg-white text-rose-700 hover:bg-rose-100`}>
            View missing reports
          </button>
        </Card>
      )}

      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 p-4">
          <h2 className="text-sm font-semibold text-slate-900">Today's employee status</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs font-medium text-slate-400">
                <th className="px-4 py-2.5">Employee</th>
                <th className="px-4 py-2.5">Role</th>
                <th className="px-4 py-2.5">Report</th>
                <th className="px-4 py-2.5">Completed</th>
                <th className="px-4 py-2.5">Pending</th>
                <th className="px-4 py-2.5">Blocked</th>
                <th className="px-4 py-2.5">Hours</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => {
                const row = rowFor(emp);
                return (
                  <tr key={emp.id} onClick={() => openEmployee(emp.id)} className="cursor-pointer border-b border-slate-50 last:border-0 hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{emp.name}</td>
                    <td className="px-4 py-3 text-slate-500">{emp.role}</td>
                    <td className="px-4 py-3"><StatusPill status={row.submitted ? "Submitted" : "Missing"} /></td>
                    <td className="px-4 py-3 tabular-nums">{row.completed ?? "—"}</td>
                    <td className="px-4 py-3 tabular-nums">{row.pending ?? "—"}</td>
                    <td className="px-4 py-3 tabular-nums">{row.blocked ?? "—"}</td>
                    <td className="px-4 py-3 tabular-nums">{row.hours ?? "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Admin: Employee list + detail                                           */
/* ---------------------------------------------------------------------- */

function AdminEmployeeDetail({ employee, reports, tasks, onBack }) {
  const myReports = reports.filter((r) => r.employeeId === employee.id).sort((a, b) => b.date.localeCompare(a.date));
  const today = todayISO();
  const todaysReport = myReports.find((r) => r.date === today);
  const last7 = myReports.slice(0, 7);
  const missingDays = 7 - last7.length;

  const totalCompleted = myReports.reduce((s, r) => s + r.tasks.filter((t) => t.status === "Completed").length, 0);
  const totalPending = myReports.reduce((s, r) => s + r.tasks.filter((t) => t.status !== "Completed").length, 0);
  const totalBlocked = myReports.reduce((s, r) => s + r.tasks.filter((t) => t.status === "Blocked").length, 0);
  const avgHours = myReports.length ? (myReports.reduce((s, r) => s + (r.workingHours || 0), 0) / myReports.length).toFixed(1) : "—";
  const myAssignedTasks = tasks.filter((t) => t.assignedTo === employee.id);

  return (
    <div className="space-y-6">
      <button onClick={onBack} className={btnGhost}><ArrowLeft className="h-4 w-4" /> Back to overview</button>
      <div>
        <h1 className="text-xl font-semibold text-slate-900">{employee.name}</h1>
        <p className="mt-0.5 text-sm text-slate-500">{employee.role}</p>
      </div>

      <Card className="p-4">
        <h2 className="mb-3 text-sm font-semibold text-slate-900">Today's work</h2>
        {todaysReport ? (
          <ReportDetail report={todaysReport} employeeName={employee.name} />
        ) : (
          <EmptyState icon={AlertCircle} title="No report submitted today" />
        )}
      </Card>

      <Card className="p-4">
        <h2 className="mb-3 text-sm font-semibold text-slate-900">Performance overview</h2>
        <p className="mb-3 text-xs text-slate-400">Calculated only from submitted reports — not an estimated score.</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <StatCard label="Reports submitted" value={myReports.length} />
          <StatCard label="Reports missing (last 7d)" value={missingDays > 0 ? missingDays : 0} tone={missingDays > 0 ? "rose" : "slate"} />
          <StatCard label="Tasks completed" value={totalCompleted} tone="emerald" />
          <StatCard label="Tasks pending" value={totalPending} tone="amber" />
          <StatCard label="Blocked tasks" value={totalBlocked} tone={totalBlocked ? "rose" : "slate"} />
          <StatCard label="Avg. hours / report" value={avgHours} />
        </div>
      </Card>

      <Card className="p-4">
        <h2 className="mb-3 text-sm font-semibold text-slate-900">Assigned tasks</h2>
        {myAssignedTasks.length === 0 ? <EmptyState icon={FolderKanban} title="No tasks assigned" /> : (
          <div className="space-y-1.5">
            {myAssignedTasks.map((t) => (
              <div key={t.id} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm">
                <span>{t.title}</span>
                <StatusPill status={t.status} />
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="p-4">
        <h2 className="mb-3 text-sm font-semibold text-slate-900">Recent work (last 7 reports)</h2>
        {last7.length === 0 ? <EmptyState icon={CalendarDays} title="No reports yet" /> : (
          <div className="space-y-3">
            {last7.map((r) => <ReportDetail key={r.id} report={r} employeeName={employee.name} />)}
          </div>
        )}
      </Card>
    </div>
  );
}

function AdminEmployees({ employees, reports, onOpen }) {
  const today = todayISO();
  const submittedIds = new Set(reports.filter((r) => r.date === today).map((r) => r.employeeId));
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-900">Employees</h1>
      <div className="grid gap-3 sm:grid-cols-2">
        {employees.map((e) => (
          <Card key={e.id} className="cursor-pointer p-4 hover:border-indigo-200" >
            <div onClick={() => onOpen(e.id)} className="flex items-center justify-between">
              <div>
                <div className="font-medium text-slate-900">{e.name}</div>
                <div className="text-sm text-slate-500">{e.role}</div>
              </div>
              <StatusPill status={submittedIds.has(e.id) ? "Submitted" : "Missing"} />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Admin: Report History (filterable)                                      */
/* ---------------------------------------------------------------------- */

function AdminReportHistory({ employees, reports, onExport }) {
  const [empFilter, setEmpFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState(null);

  const empName = (id) => employees.find((e) => e.id === id)?.name || id;

  const filtered = reports
    .filter((r) => (empFilter === "all" ? true : r.employeeId === empFilter))
    .filter((r) => (dateFilter ? r.date === dateFilter : true))
    .filter((r) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        r.workPlanned.toLowerCase().includes(q) ||
        r.pendingWork.toLowerCase().includes(q) ||
        r.blockers.toLowerCase().includes(q) ||
        r.tasks.some((t) => t.title.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900">Report history</h1>
        <button onClick={() => onExport(filtered)} className={btnSecondary}><Download className="h-4 w-4" /> Export CSV</button>
      </div>

      <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <select className={inputCls} value={empFilter} onChange={(e) => setEmpFilter(e.target.value)}>
          <option value="all">All employees</option>
          {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
        </select>
        <input type="date" className={inputCls} value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input className={`${inputCls} pl-9`} placeholder="Search reports…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card className="p-4"><EmptyState icon={Search} title="No reports match these filters" /></Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((r) => (
            <div key={r.id}>
              <Card className="cursor-pointer p-4">
                <div className="flex items-center justify-between" onClick={() => setOpenId(openId === r.id ? null : r.id)}>
                  <div>
                    <div className="font-medium text-slate-900">{empName(r.employeeId)}</div>
                    <div className="text-xs text-slate-400">{fmtDate(r.date)} · {r.tasks.length} tasks · {r.workingHours}h</div>
                  </div>
                  <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${openId === r.id ? "rotate-180" : ""}`} />
                </div>
              </Card>
              {openId === r.id && <div className="mt-2"><ReportDetail report={r} employeeName={empName(r.employeeId)} /></div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Admin: Weekly report                                                    */
/* ---------------------------------------------------------------------- */

function startOfWeek(d) {
  const date = new Date(d);
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(date.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday;
}

function AdminWeeklyReport({ employees, reports }) {
  const monday = startOfWeek(new Date());
  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d.toISOString().slice(0, 10);
  });

  const rows = employees.map((emp) => {
    const weekReports = reports.filter((r) => r.employeeId === emp.id && weekDates.includes(r.date));
    const completed = weekReports.reduce((s, r) => s + r.tasks.filter((t) => t.status === "Completed").length, 0);
    const pending = weekReports.reduce((s, r) => s + r.tasks.filter((t) => t.status !== "Completed").length, 0);
    const blocked = weekReports.reduce((s, r) => s + r.tasks.filter((t) => t.status === "Blocked").length, 0);
    const hours = weekReports.reduce((s, r) => s + (r.workingHours || 0), 0);
    const majorCompleted = weekReports.flatMap((r) => r.tasks.filter((t) => t.status === "Completed").map((t) => t.title)).slice(0, 3);
    const majorPending = weekReports.flatMap((r) => r.tasks.filter((t) => t.status !== "Completed").map((t) => t.title)).slice(0, 3);
    const majorBlockers = weekReports.filter((r) => r.blockers?.trim()).map((r) => r.blockers).slice(0, 2);
    return { emp, submitted: weekReports.length, missing: 7 - weekReports.length, completed, pending, blocked, hours, majorCompleted, majorPending, majorBlockers };
  });

  const teamTotals = rows.reduce((acc, r) => ({
    completed: acc.completed + r.completed, pending: acc.pending + r.pending, blocked: acc.blocked + r.blocked, hours: acc.hours + r.hours,
  }), { completed: 0, pending: 0, blocked: 0, hours: 0 });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Weekly management report</h1>
        <p className="mt-0.5 text-sm text-slate-500">{fmtDate(weekDates[0])} – {fmtDate(weekDates[6])}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Team tasks completed" value={teamTotals.completed} tone="emerald" />
        <StatCard label="Team tasks pending" value={teamTotals.pending} tone="amber" />
        <StatCard label="Team blocked tasks" value={teamTotals.blocked} tone={teamTotals.blocked ? "rose" : "slate"} />
        <StatCard label="Team hours this week" value={teamTotals.hours} />
      </div>

      <div className="space-y-3">
        {rows.map((r) => (
          <Card key={r.emp.id} className="p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-medium text-slate-900">{r.emp.name}</div>
                <div className="text-xs text-slate-400">{r.emp.role}</div>
              </div>
              <div className="text-xs text-slate-400">{r.submitted}/7 reports submitted · {r.missing} missing</div>
            </div>
            <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <StatCard label="Completed" value={r.completed} tone="emerald" />
              <StatCard label="Pending" value={r.pending} tone="amber" />
              <StatCard label="Blocked" value={r.blocked} tone={r.blocked ? "rose" : "slate"} />
              <StatCard label="Hours" value={r.hours} />
            </div>
            <div className="grid gap-3 text-sm sm:grid-cols-3">
              <div>
                <div className="mb-1 text-xs font-medium text-slate-500">Major work completed</div>
                {r.majorCompleted.length ? <ul className="list-inside list-disc text-slate-700">{r.majorCompleted.map((t, i) => <li key={i}>{t}</li>)}</ul> : <span className="text-xs text-slate-300">None logged</span>}
              </div>
              <div>
                <div className="mb-1 text-xs font-medium text-slate-500">Major pending work</div>
                {r.majorPending.length ? <ul className="list-inside list-disc text-slate-700">{r.majorPending.map((t, i) => <li key={i}>{t}</li>)}</ul> : <span className="text-xs text-slate-300">None logged</span>}
              </div>
              <div>
                <div className="mb-1 text-xs font-medium text-slate-500">Major blockers</div>
                {r.majorBlockers.length ? <ul className="list-inside list-disc text-slate-700">{r.majorBlockers.map((t, i) => <li key={i}>{t}</li>)}</ul> : <span className="text-xs text-slate-300">None logged</span>}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Admin: Task management                                                  */
/* ---------------------------------------------------------------------- */

function TaskFormModal({ employees, projects, initial, onSave, onClose }) {
  const [title, setTitle] = useState(initial?.title || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [assignedTo, setAssignedTo] = useState(initial?.assignedTo || employees[0]?.id || "");
  const [priority, setPriority] = useState(initial?.priority || "Medium");
  const [dueDate, setDueDate] = useState(initial?.dueDate || "");
  const [status, setStatus] = useState(initial?.status || "Todo");
  const [projectId, setProjectId] = useState(initial?.projectId || "");

  const save = () => {
    if (!title.trim()) return;
    onSave({
      id: initial?.id || uid("task"),
      title, description, assignedTo, priority, dueDate, status, projectId,
      createdAt: initial?.createdAt || new Date().toISOString(),
    });
  };

  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-slate-900/40 p-0 sm:items-center sm:p-4">
      <Card className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-b-none sm:rounded-xl">
        <div className="flex items-center justify-between border-b border-slate-100 p-4">
          <h2 className="text-sm font-semibold text-slate-900">{initial ? "Edit task" : "New task"}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
        </div>
        <div className="space-y-3 p-4">
          <Field label="Task title" required><input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
          <Field label="Description"><textarea className={inputCls} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Assign to">
              <select className={inputCls} value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}>
                {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </Field>
            <Field label="Priority">
              <select className={inputCls} value={priority} onChange={(e) => setPriority(e.target.value)}>
                {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
              </select>
            </Field>
            <Field label="Due date"><input type="date" className={inputCls} value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></Field>
            <Field label="Status">
              <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value)}>
                {ASSIGNED_TASK_STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Project / category">
            <select className={inputCls} value={projectId} onChange={(e) => setProjectId(e.target.value)}>
              <option value="">No project</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </Field>
        </div>
        <div className="flex justify-end gap-2 border-t border-slate-100 p-4">
          <button onClick={onClose} className={btnSecondary}>Cancel</button>
          <button onClick={save} className={btnPrimary}>{initial ? "Save changes" : "Create task"}</button>
        </div>
      </Card>
    </div>
  );
}

function AdminTasks({ employees, tasks, projects, onSave, onDelete }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const empName = (id) => employees.find((e) => e.id === id)?.name || "—";
  const projectName = (id) => projects.find((p) => p.id === id)?.name || "—";

  const filtered = statusFilter === "all" ? tasks : tasks.filter((t) => t.status === statusFilter);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900">Task management</h1>
        <button onClick={() => { setEditing(null); setModalOpen(true); }} className={btnPrimary}><Plus className="h-4 w-4" /> New task</button>
      </div>

      <div className="flex flex-wrap gap-2">
        {["all", ...ASSIGNED_TASK_STATUSES].map((s) => (
          <button key={s} onClick={() => setStatusFilter(s)} className={`rounded-full border px-3 py-1 text-xs font-medium ${statusFilter === s ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-200 bg-white text-slate-500"}`}>
            {s === "all" ? "All" : s}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card className="p-4"><EmptyState icon={FolderKanban} title="No tasks" body="Create a task and assign it to an employee." /></Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((t) => (
            <Card key={t.id} className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-medium text-slate-900">{t.title}</div>
                  {t.description && <div className="mt-0.5 text-sm text-slate-500">{t.description}</div>}
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span>{empName(t.assignedTo)}</span>·<PriorityTag priority={t.priority} />
                    {t.projectId && <span>{projectName(t.projectId)}</span>}
                    {t.dueDate && <span>Due {fmtDate(t.dueDate)}</span>}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <StatusPill status={t.status} />
                  <button onClick={() => { setEditing(t); setModalOpen(true); }} className="text-slate-300 hover:text-indigo-600"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => onDelete(t.id)} className="text-slate-300 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {modalOpen && (
        <TaskFormModal
          employees={employees}
          projects={projects}
          initial={editing}
          onClose={() => setModalOpen(false)}
          onSave={(t) => { onSave(t); setModalOpen(false); }}
        />
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Admin: Projects                                                         */
/* ---------------------------------------------------------------------- */

function AdminProjects({ projects, tasks, onSave, onDelete }) {
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const startNew = () => { setEditing("new"); setName(""); setDescription(""); };
  const startEdit = (p) => { setEditing(p.id); setName(p.name); setDescription(p.description); };
  const save = () => {
    if (!name.trim()) return;
    onSave({ id: editing === "new" ? uid("proj") : editing, name, description });
    setEditing(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900">Projects</h1>
        <button onClick={startNew} className={btnPrimary}><Plus className="h-4 w-4" /> New project</button>
      </div>

      {editing && (
        <Card className="space-y-3 p-4">
          <Field label="Project name"><input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Description"><textarea className={inputCls} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
          <div className="flex justify-end gap-2">
            <button onClick={() => setEditing(null)} className={btnSecondary}>Cancel</button>
            <button onClick={save} className={btnPrimary}>Save</button>
          </div>
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {projects.map((p) => {
          const count = tasks.filter((t) => t.projectId === p.id).length;
          return (
            <Card key={p.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-medium text-slate-900">{p.name}</div>
                  <div className="mt-0.5 text-sm text-slate-500">{p.description}</div>
                  <div className="mt-2 text-xs text-slate-400">{count} task{count !== 1 ? "s" : ""}</div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button onClick={() => startEdit(p)} className="text-slate-300 hover:text-indigo-600"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => onDelete(p.id)} className="text-slate-300 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Admin: Settings                                                         */
/* ---------------------------------------------------------------------- */

function AdminSettings({ settings, onSave }) {
  const [deadline, setDeadline] = useState(settings.reportDeadline);
  const [message, setMessage] = useState(settings.reminderMessage);
  const [saved, setSaved] = useState(false);

  const save = async () => {
    await onSave({ reportDeadline: deadline, reminderMessage: message });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-lg space-y-4">
      <h1 className="text-xl font-semibold text-slate-900">Settings</h1>
      <Card className="space-y-4 p-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900"><Bell className="h-4 w-4" /> Daily report reminders</div>
        <Field label="Report deadline" hint="Employees are expected to submit by this time each day.">
          <input type="time" className={inputCls} value={deadline} onChange={(e) => setDeadline(e.target.value)} />
        </Field>
        <Field label="Reminder message">
          <textarea className={inputCls} rows={2} value={message} onChange={(e) => setMessage(e.target.value)} />
        </Field>
        <p className="text-xs text-slate-400">
          This configures the reminder text and deadline used across the system. Sending automated notifications requires connecting a messaging
          service (e.g. email or Slack) — the deadline and message are stored here ready to plug into one.
        </p>
        <div className="flex items-center gap-3">
          <button onClick={save} className={btnPrimary}>Save settings</button>
          {saved && <span className="text-xs font-medium text-emerald-600">Saved ✓</span>}
        </div>
      </Card>
      <Card className="space-y-2 p-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900"><ShieldCheck className="h-4 w-4" /> About this system</div>
        <p className="text-xs leading-relaxed text-slate-500">
          Employee and admin access is separated at the application level: employees only ever query their own reports and tasks in this UI, and
          admin views are only reachable after an admin sign-in. Because this runs as a client-side app without a dedicated server, that
          separation is enforced in the app's logic rather than by a database-level permission system — treat PINs as a light access gate, not a
          security guarantee, and avoid storing sensitive personal data in reports.
        </p>
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* CSV export                                                              */
/* ---------------------------------------------------------------------- */

function exportReportsCSV(reports, employees) {
  const empName = (id) => employees.find((e) => e.id === id)?.name || id;
  const header = ["Date", "Employee", "Hours", "Tasks Completed", "Tasks Pending", "Blocked", "Pending Work", "Blockers", "Waiting For", "Tomorrow Plan"];
  const rows = reports.map((r) => [
    r.date, empName(r.employeeId), r.workingHours,
    r.tasks.filter((t) => t.status === "Completed").length,
    r.tasks.filter((t) => t.status !== "Completed" && t.status !== "Blocked").length,
    r.tasks.filter((t) => t.status === "Blocked").length,
    (r.pendingWork || "").replace(/\n/g, " "),
    (r.blockers || "").replace(/\n/g, " "),
    r.waitingFor?.type || "",
    (r.tomorrowPlan || "").replace(/\n/g, " "),
  ]);
  const csv = [header, ...rows].map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `daily-reports-${todayISO()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/* ---------------------------------------------------------------------- */
/* Root App                                                                 */
/* ---------------------------------------------------------------------- */

export default function App() {
  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState(SEED_EMPLOYEES);
  const [reports, setReports] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState(SEED_PROJECTS);
  const [settings, setSettings] = useState({ reportDeadline: "18:30", reminderMessage: "Your daily work report has not been submitted. Please submit it before the reporting deadline." });

  const [session, setSession] = useState(null);
  const [view, setView] = useState("dashboard");
  const [openEmployeeId, setOpenEmployeeId] = useState(null);

  useEffect(() => {
    let unsubs = [];
    (async () => {
      const [emp, rep, tsk, proj, set] = await Promise.all([
        storageGet("employees", SEED_EMPLOYEES),
        storageGet("daily_reports", null),
        storageGet("tasks", null),
        storageGet("projects", SEED_PROJECTS),
        storageGet("settings", null),
      ]);
      setEmployees(emp);
      setProjects(proj);
      if (set) setSettings(set);

      if (rep === null) {
        // seed a couple of demo reports so admin views aren't empty on first run
        const y = new Date(); y.setDate(y.getDate() - 1);
        const yISO = y.toISOString().slice(0, 10);
        const demoReports = [
          {
            id: uid("rep"), employeeId: "deepesh", date: yISO, workingHours: 7.5,
            workPlanned: "(Demo data) Fix crawl errors and update meta descriptions on 10 product pages.",
            tasks: [
              { id: uid("t"), title: "Fixed 8 crawl errors from Search Console", description: "", status: "Completed", priority: "High", timeSpent: 3, category: "Technical SEO" },
              { id: uid("t"), title: "Meta description updates", description: "", status: "In Progress", priority: "Medium", timeSpent: 2, category: "On-page SEO" },
            ],
            linkedTaskIds: [], pendingWork: "2 pages still need meta updates.", blockers: "",
            waitingFor: { type: "Nothing — not blocked", customText: "" },
            tomorrowPlan: "Finish remaining meta descriptions, start keyword mapping.",
            notes: "This is sample/demo data.", attachmentNote: "",
            submittedAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
          },
          {
            id: uid("rep"), employeeId: "manish", date: yISO, workingHours: 8,
            workPlanned: "(Demo data) Integrate payments API and fix Android build.",
            tasks: [
              { id: uid("t"), title: "Integrated payments API", description: "", status: "Completed", priority: "High", timeSpent: 4, category: "API Integration" },
              { id: uid("t"), title: "Android release build failing", description: "", status: "Blocked", priority: "High", timeSpent: 2, category: "App Build" },
            ],
            linkedTaskIds: [], pendingWork: "Android build issue.", blockers: "Waiting on updated signing key from client.",
            waitingFor: { type: "Client", customText: "" },
            tomorrowPlan: "Chase client for signing key, continue UI polish.",
            notes: "This is sample/demo data.", attachmentNote: "",
            submittedAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
          },
        ];
        setReports(demoReports);
        await storageSet("daily_reports", demoReports);
      } else {
        setReports(rep);
      }

      if (tsk === null) {
        const demoTasks = [
          { id: uid("task"), title: "Improve Core Web Vitals on homepage", description: "Sample task — target LCP under 2.5s.", assignedTo: "deepesh", priority: "High", dueDate: todayISO(), status: "In Progress", projectId: "proj-webmaint", createdAt: new Date().toISOString() },
          { id: uid("task"), title: "Fix push notification bug on Android", description: "Sample task.", assignedTo: "manish", priority: "High", dueDate: todayISO(), status: "Todo", projectId: "proj-mobile", createdAt: new Date().toISOString() },
          { id: uid("task"), title: "Keyword research for new blog category", description: "Sample task.", assignedTo: "tushar", priority: "Medium", dueDate: "", status: "Todo", projectId: "proj-seo", createdAt: new Date().toISOString() },
        ];
        setTasks(demoTasks);
        await storageSet("tasks", demoTasks);
      } else {
        setTasks(tsk);
      }

      if (!set) await storageSet("settings", { reportDeadline: "18:30", reminderMessage: "Your daily work report has not been submitted. Please submit it before the reporting deadline." });

      setLoading(false);

      // Setup live Firestore listeners
      unsubs = [
        firestoreSubscribe("daily_reports", (val) => { if (Array.isArray(val)) setReports(val); }),
        firestoreSubscribe("tasks", (val) => { if (Array.isArray(val)) setTasks(val); }),
        firestoreSubscribe("projects", (val) => { if (Array.isArray(val)) setProjects(val); }),
        firestoreSubscribe("employees", (val) => { if (Array.isArray(val)) setEmployees(val); }),
        firestoreSubscribe("settings", (val) => { if (val) setSettings(val); }),
      ];
    })();

    return () => {
      unsubs.forEach((u) => { if (typeof u === "function") u(); });
    };
  }, []);

  const currentEmployee = useMemo(() => employees.find((e) => e.id === session?.employeeId), [employees, session]);

  const saveReport = useCallback(async (report) => {
    const next = [...reports.filter((r) => !(r.employeeId === report.employeeId && r.date === report.date)), report];
    setReports(next);
    await storageSet("daily_reports", next);
  }, [reports]);

  const saveTask = useCallback(async (task) => {
    const exists = tasks.some((t) => t.id === task.id);
    const next = exists ? tasks.map((t) => (t.id === task.id ? task : t)) : [...tasks, task];
    setTasks(next);
    await storageSet("tasks", next);
  }, [tasks]);

  const deleteTask = useCallback(async (id) => {
    const next = tasks.filter((t) => t.id !== id);
    setTasks(next);
    await storageSet("tasks", next);
  }, [tasks]);

  const saveProject = useCallback(async (project) => {
    const exists = projects.some((p) => p.id === project.id);
    const next = exists ? projects.map((p) => (p.id === project.id ? project : p)) : [...projects, project];
    setProjects(next);
    await storageSet("projects", next);
  }, [projects]);

  const deleteProject = useCallback(async (id) => {
    const next = projects.filter((p) => p.id !== id);
    setProjects(next);
    await storageSet("projects", next);
  }, [projects]);

  const saveSettings = useCallback(async (s) => {
    setSettings(s);
    await storageSet("settings", s);
  }, []);

  const missingCount = useMemo(() => {
    const today = todayISO();
    const submitted = new Set(reports.filter((r) => r.date === today).map((r) => r.employeeId));
    return employees.filter((e) => !submitted.has(e.id)).length;
  }, [employees, reports]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (!session) {
    return <LoginScreen employees={employees} onLogin={setSession} />;
  }

  const handleLogout = () => { setSession(null); setView(session.role === "admin" ? "admin-dashboard" : "dashboard"); setOpenEmployeeId(null); };

  let content;
  if (session.role === "employee") {
    if (view === "dashboard") content = <EmployeeDashboard employee={currentEmployee} reports={reports} tasks={tasks} setView={setView} />;
    else if (view === "report") content = <DailyReportForm employee={currentEmployee} reports={reports} assignedTasks={tasks} onSave={saveReport} setView={setView} />;
    else if (view === "tasks") content = <MyTasks employee={currentEmployee} tasks={tasks} onUpdateTask={saveTask} projects={projects} />;
    else if (view === "history") content = <MyReportHistory employee={currentEmployee} reports={reports} />;
  } else {
    if (view === "admin-dashboard") content = <AdminDashboard employees={employees} reports={reports} tasks={tasks} setView={setView} openEmployee={(id) => { setOpenEmployeeId(id); setView("admin-employee-detail"); }} />;
    else if (view === "admin-employees") content = <AdminEmployees employees={employees} reports={reports} onOpen={(id) => { setOpenEmployeeId(id); setView("admin-employee-detail"); }} />;
    else if (view === "admin-employee-detail") content = <AdminEmployeeDetail employee={employees.find((e) => e.id === openEmployeeId)} reports={reports} tasks={tasks} onBack={() => setView("admin-employees")} />;
    else if (view === "admin-tasks") content = <AdminTasks employees={employees} tasks={tasks} projects={projects} onSave={saveTask} onDelete={deleteTask} />;
    else if (view === "admin-projects") content = <AdminProjects projects={projects} tasks={tasks} onSave={saveProject} onDelete={deleteProject} />;
    else if (view === "admin-history") content = <AdminReportHistory employees={employees} reports={reports} onExport={(r) => exportReportsCSV(r, employees)} />;
    else if (view === "admin-weekly") content = <AdminWeeklyReport employees={employees} reports={reports} />;
    else if (view === "admin-settings") content = <AdminSettings settings={settings} onSave={saveSettings} />;
  }

  return (
    <Shell session={session} currentEmployee={currentEmployee} view={view} setView={(v) => { setView(v); if (v !== "admin-employee-detail") setOpenEmployeeId(null); }} onLogout={handleLogout} missingCount={missingCount}>
      {content}
    </Shell>
  );
}

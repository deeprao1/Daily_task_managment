import React, { useState, useEffect, useMemo, useCallback, createContext, useContext } from "react";
import {
  LayoutDashboard, ClipboardList, Users, FolderKanban, CalendarDays,
  Settings as SettingsIcon, LogOut, CheckCircle2, Circle, AlertCircle,
  Clock, Plus, X, Search, ChevronRight, ChevronDown, Trash2, Pencil,
  ArrowLeft, Download, Bell, ShieldCheck, Paperclip, Loader2,
  Sparkles, TrendingUp, Check, ExternalLink, AlertTriangle, Layers,
  Activity, Filter, ArrowUpRight, BarChart3, Radio, RefreshCw, Menu
} from "lucide-react";
import { firestoreSubscribe } from "./firebase";

/* ---------------------------------------------------------------------- */
/* Toast System                                                           */
/* ---------------------------------------------------------------------- */

const ToastContext = createContext({ showToast: () => {} });

function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "success") => {
    const id = Date.now() + Math.random().toString(36).substring(2, 6);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Toast Notification Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none max-w-sm w-full px-4 sm:px-0">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-xl shadow-lg border backdrop-blur-md transition-all duration-300 transform translate-y-0 ${
              t.type === "success"
                ? "bg-slate-900/95 border-slate-700/80 text-white"
                : t.type === "error"
                ? "bg-rose-900/95 border-rose-700/80 text-white"
                : "bg-slate-900/95 border-slate-700/80 text-white"
            }`}
          >
            <div className="flex items-center gap-2.5 text-sm font-medium">
              {t.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
              )}
              <span>{t.message}</span>
            </div>
            <button
              onClick={() => removeToast(t.id)}
              className="text-slate-400 hover:text-white transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

const useToast = () => useContext(ToastContext);

/* ---------------------------------------------------------------------- */
/* Seed / constant data                                                    */
/* ---------------------------------------------------------------------- */

const SEED_EMPLOYEES = [
  {
    id: "deepesh",
    name: "Deepesh Yadav",
    role: "SEO & Website Maintenance",
    pin: "1111",
    avatarColor: "from-blue-500 to-indigo-600",
    categories: [
      "SEO",
      "Website Maintenance",
      "Technical SEO",
      "On-page SEO",
      "Analytics",
      "Search Console",
      "Content",
      "Performance",
      "Bug Fix"
    ]
  },
  {
    id: "manish",
    name: "Manish",
    role: "React Native Developer",
    pin: "2222",
    avatarColor: "from-violet-500 to-purple-600",
    categories: [
      "React Native",
      "UI Development",
      "API Integration",
      "Bug Fix",
      "Testing",
      "Performance",
      "Git",
      "App Build",
      "Release"
    ]
  },
  {
    id: "aryan",
    name: "Aryan",
    role: "React Native Developer",
    pin: "3333",
    avatarColor: "from-cyan-500 to-blue-600",
    categories: [
      "React Native",
      "UI Development",
      "API Integration",
      "Bug Fix",
      "Testing",
      "Performance",
      "Git",
      "App Build",
      "Release"
    ]
  },
  {
    id: "tushar",
    name: "Tushar",
    role: "SEO Intern",
    pin: "4444",
    avatarColor: "from-amber-500 to-orange-600",
    categories: [
      "Keyword Research",
      "Competitor Research",
      "Content Research",
      "On-page SEO",
      "Internal Linking",
      "SEO Data",
      "Reporting"
    ]
  },
  {
    id: "shivam",
    name: "Shivam",
    role: "Team Leader React",
    pin: "5555",
    avatarColor: "from-emerald-500 to-teal-600",
    categories: [
      "Team Leadership",
      "Architecture & Code Review",
      "React.js",
      "React Native",
      "API Integration",
      "Sprint Planning",
      "Bug Fix",
      "App Build & Release",
      "Performance Optimization"
    ]
  },
];

const ADMIN_PIN = "9999";

const SEED_PROJECTS = [
  {
    id: "proj-medical365",
    name: "Medical 365 (HMS SaaS)",
    url: "medical365.in",
    niche: "HMS / Healthcare SaaS",
    platform: "React.js / Node.js / Docker",
    services: "Full Hospital ERP, AI Gemini 3.6 Flash, Docker PDF Consents, Split Payments",
    notes: "Multi-tenant (Enterprise, Multi-Speciality, Clinic Basic) · Gemini 3.6 Flash AI clinical summary & chat · Docker LibreOffice PDF generation",
    description: "Full-scale multi-tenant Hospital Management System powering Super Admin, Hospital Admin, Reception, Doctor, Nurse, Pharmacy, Billing & Patient Portal with AI automation.",
    color: "bg-cyan-500"
  },
  {
    id: "proj-medical365-app",
    name: "Medical 365 Mobile App",
    url: "https://github.com/teammedical365-coder/HMS-REACT-NATIVE-APP",
    niche: "Mobile Healthcare Application",
    platform: "React Native (Android / iOS)",
    services: "React Native Mobile Client, White-Labeling, Offline Access, AI Voice Assistant",
    notes: "White-labeled Android APK & iOS web app · Offline access service worker · AI voice integration in progress",
    description: "React Native cross-platform mobile application for doctors, hospital staff, and patients with instant offline support.",
    color: "bg-blue-600"
  },
  {
    id: "proj-kindle-womb",
    name: "Kindle Womb IVF",
    url: "crm.kindlewombivfgroup5.com",
    niche: "IVF / Fertility Hospital CRM",
    platform: "Next.js & Custom CRM",
    services: "Joint Couple Registration, Shared MRN, IU Injection Tracking, FOGSI Consents, SEO",
    notes: "Live CRM for Doctor/Nurse/Reception/Pharmacy · FOGSI consent templates · Active website SEO & social media",
    description: "Dedicated IVF healthcare CRM with single joint couple registration, shared MRN, and dosage-based injection tracking.",
    color: "bg-purple-500"
  },
  {
    id: "proj-krisna-ivf",
    name: "Krisna IVF",
    url: "krisna-website-next-gb91.vercel.app",
    niche: "IVF / Fertility Center",
    platform: "Next.js & React ERP",
    services: "Next.js Web Deployment, Pharmacy Billing (SGST/CGST), Couple Registration, SEO",
    notes: "Next.js portal live on Vercel · Pharmacy return/exchange workflow & daily collection reports",
    description: "Advanced fertility center website and ERP system with automated tax breakdown and couple registration.",
    color: "bg-pink-500"
  },
  {
    id: "proj-kulki-ivf",
    name: "Kulki IVF",
    url: "kulki-ivf-website-next.vercel.app",
    niche: "IVF / Fertility Center",
    platform: "Next.js & Custom Web",
    services: "Next.js Deployment, Client Handover, Social Media, Daily SEO Indexing",
    notes: "Next.js site deployed on Vercel · Client handover credentials completed · Daily SEO indexing",
    description: "Modern IVF clinic website built with Next.js featuring high-conversion appointment booking and local SEO.",
    color: "bg-rose-500"
  },
  {
    id: "proj-imperial-armoury",
    name: "Imperial Armoury (IAPL)",
    url: "imperialarmoury.com",
    niche: "Defense & Tactical Equipment",
    platform: "Next.js & React",
    services: "Tactical Weapons Catalog, DSR-1 Sniper Rifle & Viper Showcase, Ammunition Catalog",
    notes: "Live on Vercel (guildmaster-eight.vercel.app) · Defense weapon assets & specs documentation",
    description: "High-performance defense & tactical weaponry web catalog showcasing sniper rifles, ammunition, and defense gear.",
    color: "bg-slate-800"
  },
  {
    id: "proj-boon-doors",
    name: "Boon Doors",
    url: "boondoors.com",
    niche: "Architectural Doors / Manufacturing",
    platform: "WordPress & WooCommerce",
    services: "Smart Forms & Fluent Forms reCAPTCHA, BigRock Hosting Migration, SEO Indexing",
    notes: "Lead spam prevention with Google reCAPTCHA · BigRock nameserver transfer · Ongoing organic SEO blogs",
    description: "Architectural door manufacturer e-commerce and catalog portal with spam-protected lead inquiries.",
    color: "bg-amber-500"
  },
  {
    id: "proj-purewood",
    name: "The Purewood Furniture",
    url: "thepurewood.com",
    niche: "Furniture / E-com Web",
    platform: "Shopify & WordPress",
    services: "Smart Forms Captcha, CRM Integration, Blog Posting, Search Console Indexing",
    notes: "Smart forms with country code validation · CRM integration (purewood.techprosolution.tech) · Daily SEO",
    description: "Handcrafted luxury wooden furniture portal with international shipping and automated lead management.",
    color: "bg-amber-600"
  },
  {
    id: "proj-purewood-us",
    name: "The Purewood Furniture US",
    url: "thepurewood.com",
    niche: "Furniture / US Export",
    platform: "E-commerce",
    services: "International SEO, US Keyword Targeting, Backlink Building",
    notes: "US market keyword research & export search optimization · Target US commercial buyers",
    description: "International export furniture website targeted for the North American designer and commercial market.",
    color: "bg-amber-700"
  },
  {
    id: "proj-chisel-drop",
    name: "Chisel Drop",
    url: "chiseldrop.com",
    niche: "Fine Jewelry & E-Commerce",
    platform: "Shopify",
    services: "Rings & Earrings Product Listings, AI Image Rendering, Shopify SEO Optimization",
    notes: "High-res AI product imagery · 20+ earring & ring collections updated · Optimized product titles & descriptions",
    description: "Modern Shopify jewelry store with AI-enhanced visual assets and multi-category product catalog.",
    color: "bg-indigo-600"
  },
  {
    id: "proj-jec",
    name: "Jaipur Eng. College (JEC Kukas)",
    url: "jeckukas.org.in",
    niche: "Education / Engineering College",
    platform: "Next.js",
    services: "Placement Page Redesign (84%+ rate, 1.6 Cr package), REAP 2026 Updates, Faculty Directory, SEO",
    notes: "Placement page UI/UX refreshed · Recruiter logos & faculty updates live · Daily blog SEO indexing",
    description: "Premier engineering college portal built on Next.js featuring comprehensive placement stats and admissions counseling.",
    color: "bg-indigo-500"
  },
  {
    id: "proj-agrasen",
    name: "Agrasen College (Kukas)",
    url: "agrasencollege.org.in",
    niche: "Education / Degree College",
    platform: "WordPress",
    services: "BA / BSc / MA Admissions Campaigns, Cultural Activities Gallery, Lab Showcases, SEO",
    notes: "Admissions campaign posts · Laboratory & sports facilities showcase · Daily search console indexing",
    description: "Undergraduate and postgraduate degree college portal with active social media engagement and SEO indexing.",
    color: "bg-emerald-500"
  },
  {
    id: "proj-pandit-crane",
    name: "Pandit Crane",
    url: "panditcrane.com",
    niche: "Heavy Machinery / Crane Rental",
    platform: "Google Ads & Tracking Portal",
    services: "Google Ads Call Tracking, Real-Time Call Event Analytics, Conversion Optimization",
    notes: "Real-time call tracking active · 12-24h event data synchronization configured",
    description: "Industrial crane rental service portal with dynamic Google Ads call tracking and conversion optimization.",
    color: "bg-yellow-600"
  },
  {
    id: "proj-divena",
    name: "Divena World",
    url: "divena.in",
    niche: "Fashion / Ethnic Wear",
    platform: "Shopify / E-Commerce",
    services: "Muslin Co-ord Sets, Wholesale Catalog, Social Media Video Reels, Monthly SEO Audits",
    notes: "Hand-painted muslin co-ord set campaigns · Social video reels · Monthly organic SEO ranking reports",
    description: "Ethnic fashion brand specializing in designer women's apparel with wholesale and retail e-commerce.",
    color: "bg-rose-600"
  },
  {
    id: "proj-sandcolour",
    name: "Sandcolour",
    url: "sandcolour.com",
    niche: "Home Decor & Furniture",
    platform: "Shopify",
    services: "SEO, Amazon & Flipkart Marketplace Syncing, Product Image Upscaling",
    notes: "Blogs SEO, Amazon & Flipkart cataloging · Multi-channel marketplace synchronization",
    description: "Shopify home decor and furniture brand with multi-channel marketplace listings across Amazon and Flipkart.",
    color: "bg-orange-500"
  },
  {
    id: "proj-infique",
    name: "Infique Classes",
    url: "infiqueclasses.com",
    niche: "Education / Coaching",
    platform: "Custom HTML",
    services: "5-Day Search Engine Indexing, Organic Keyword Rankings, Monthly SEO Reports",
    notes: "Every five days indexing · Search Console audit · SEO report delivered",
    description: "Competitive exam coaching and educational institution portal with ongoing SEO keyword ranking.",
    color: "bg-blue-500"
  },
  {
    id: "proj-kings-court",
    name: "Kings Court World School",
    url: "kingscourtworldschool.com",
    niche: "Education / Pre School & K-12",
    platform: "Custom HTML",
    services: "SEO, Google My Business (GMB) Reviews & Keywords, Local Map Ranking",
    notes: "GMB keyword-rich replies · Monthly SEO reports delivered",
    description: "K-12 and pre-school institution web portal with high local Google Maps ranking and parent inquiry forms.",
    color: "bg-yellow-500"
  },
  {
    id: "proj-lms",
    name: "Lead Management System (LMS)",
    url: "lms.internal",
    niche: "LMS / Sales CRM",
    platform: "React & Node.js",
    services: "Qualified Leads, Won Leads, Call Reports, Follow-ups, Reminders, Telephony Sync",
    notes: "Internal sales pipeline CRM · Servetel & Cronberry CRM API integration",
    description: "Enterprise lead management system tracking qualified leads, won deals, call reports, and automated reminders.",
    color: "bg-blue-700"
  },
  {
    id: "proj-eventsupply",
    name: "Event Supply",
    url: "eventsupply.in",
    niche: "Events / Infrastructure",
    platform: "Vercel DNS & Web Platform",
    services: "Vercel DNS Configuration, CRM Deployment (crm.eventsupply.in)",
    notes: "Vercel CNAME & TXT verification completed · CRM sub-domain live",
    description: "Event infrastructure and rental management portal with integrated CRM tooling.",
    color: "bg-teal-600"
  },
  {
    id: "proj-dudani-retail",
    name: "Dudani Retail",
    url: "dudaniretail.com",
    niche: "Fashion / Ethnic Wear",
    platform: "Custom HTML & CMS",
    services: "Site Speed Optimization, Meta Descriptions, Organic SEO Maintenance",
    notes: "Technical speed audits · Product page SEO optimizations",
    description: "Ethnic wear retail portal optimized for mobile performance and organic search rankings.",
    color: "bg-violet-500"
  },
  {
    id: "proj-cubs-globle",
    name: "Cubs Globle",
    url: "cubsgloble.com",
    niche: "Digital Marketing / Advertising",
    platform: "Meta Ads & Google PPC",
    services: "Performance Ads & Campaign ROI Management",
    notes: "Targeted ad campaigns & high-intent lead generation",
    description: "Multi-channel digital marketing and paid performance advertising management.",
    color: "bg-red-500"
  },
  {
    id: "proj-st-antony",
    name: "St Antony School",
    url: "stantonyschool.edu",
    niche: "Education / School Portal",
    platform: "Web Portal",
    services: "Digital Proposal & Modernized Web Rollout",
    notes: "Institutional web portal design proposal & feature scoping",
    description: "Modernized educational institution portal design and digital roadmap.",
    color: "bg-lime-600"
  }
];

const WAITING_FOR_OPTIONS = [
  "Manager",
  "Client",
  "Designer",
  "Developer",
  "Content",
  "Approval",
  "API/Backend",
  "Other",
  "Nothing — not blocked"
];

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
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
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
/* Storage helpers (backed by Firebase with LocalStorage fallback)       */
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
/* Polished UI Atoms                                                      */
/* ---------------------------------------------------------------------- */

function StatusPill({ status }) {
  const config = {
    Completed: {
      bg: "bg-emerald-50 text-emerald-700 border-emerald-200/80 ring-emerald-500/10",
      dot: "bg-emerald-500"
    },
    Submitted: {
      bg: "bg-emerald-50 text-emerald-700 border-emerald-200/80 ring-emerald-500/10",
      dot: "bg-emerald-500"
    },
    "In Progress": {
      bg: "bg-amber-50 text-amber-700 border-amber-200/80 ring-amber-500/10",
      dot: "bg-amber-500"
    },
    Pending: {
      bg: "bg-slate-100 text-slate-700 border-slate-200/80 ring-slate-500/10",
      dot: "bg-slate-400"
    },
    Todo: {
      bg: "bg-slate-100 text-slate-700 border-slate-200/80 ring-slate-500/10",
      dot: "bg-slate-400"
    },
    Blocked: {
      bg: "bg-rose-50 text-rose-700 border-rose-200/80 ring-rose-500/10",
      dot: "bg-rose-500"
    },
    Missing: {
      bg: "bg-rose-50 text-rose-700 border-rose-200/80 ring-rose-500/10",
      dot: "bg-rose-500"
    },
  };

  const current = config[status] || {
    bg: "bg-slate-100 text-slate-700 border-slate-200",
    dot: "bg-slate-400"
  };

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ring-1 ${current.bg}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${current.dot}`} />
      {status}
    </span>
  );
}

function PriorityTag({ priority }) {
  const map = {
    High: "text-rose-700 bg-rose-50 border-rose-200/80",
    Medium: "text-amber-700 bg-amber-50 border-amber-200/80",
    Low: "text-slate-600 bg-slate-100 border-slate-200/80",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-wide ${map[priority] || map.Low}`}>
      <span className={`h-1 w-1 rounded-full ${priority === "High" ? "bg-rose-500" : priority === "Medium" ? "bg-amber-500" : "bg-slate-400"}`} />
      {priority}
    </span>
  );
}

function Card({ children, className = "", onClick, hover = false }) {
  return (
    <div
      onClick={onClick}
      className={`rounded-2xl border border-slate-200/80 bg-white shadow-card transition-all duration-200 ${
        hover || onClick ? "hover:border-slate-300 hover:shadow-card-hover cursor-pointer" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}

function StatCard({ label, value, sub, tone = "slate", icon: Icon }) {
  const toneMap = {
    slate: { text: "text-slate-900", iconBg: "bg-slate-100 text-slate-600" },
    emerald: { text: "text-emerald-600", iconBg: "bg-emerald-50 text-emerald-600 border border-emerald-100" },
    amber: { text: "text-amber-600", iconBg: "bg-amber-50 text-amber-600 border border-amber-100" },
    rose: { text: "text-rose-600", iconBg: "bg-rose-50 text-rose-600 border border-rose-100" },
    indigo: { text: "text-indigo-600", iconBg: "bg-indigo-50 text-indigo-600 border border-indigo-100" },
  };

  const selectedTone = toneMap[tone] || toneMap.slate;

  return (
    <Card className="p-3.5 sm:p-5 flex flex-col justify-between">
      <div className="flex items-start justify-between gap-1.5">
        <span className="text-[11px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider line-clamp-1">{label}</span>
        {Icon && (
          <div className={`flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-xl ${selectedTone.iconBg}`}>
            <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </div>
        )}
      </div>
      <div className="mt-2">
        <div className={`text-xl sm:text-2xl md:text-3xl font-bold tracking-tight tabular-nums ${selectedTone.text}`}>
          {value}
        </div>
        {sub && <div className="mt-1 text-[11px] sm:text-xs text-slate-400 font-medium line-clamp-1">{sub}</div>}
      </div>
    </Card>
  );
}

function Field({ label, children, hint, required }) {
  return (
    <label className="block">
      <span className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center justify-between">
        <span>{label}{required && <span className="text-rose-500"> *</span>}</span>
      </span>
      <div>{children}</div>
      {hint && <span className="mt-1.5 block text-xs text-slate-400 leading-relaxed">{hint}</span>}
    </label>
  );
}

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all";
const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-indigo-700 hover:to-indigo-800 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-all";
const btnSecondary =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98] transition-all";
const btnGhost =
  "inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors";
const btnDanger =
  "inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors";

function EmptyState({ icon: Icon, title, body, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50/80 border border-indigo-100 text-indigo-600">
        <Icon className="h-6 w-6" />
      </div>
      <div className="text-sm font-semibold text-slate-800">{title}</div>
      {body && <div className="mt-1 max-w-xs text-xs text-slate-400">{body}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Graphical Visual Widgets                                               */
/* ---------------------------------------------------------------------- */

function CircularProgressRing({ percentage, size = 110, strokeWidth = 10, label, sublabel, color = "indigo" }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(100, Math.max(0, percentage)) / 100) * circumference;

  const colorConfig = {
    indigo: { stroke: "#6366f1", bg: "#e0e7ff", text: "text-indigo-600" },
    emerald: { stroke: "#10b981", bg: "#d1fae5", text: "text-emerald-600" },
    amber: { stroke: "#f59e0b", bg: "#fef3c7", text: "text-amber-600" },
  }[color] || { stroke: "#6366f1", bg: "#e0e7ff", text: "text-indigo-600" };

  return (
    <div className="relative flex flex-col items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colorConfig.bg}
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colorConfig.stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className={`text-xl font-extrabold ${colorConfig.text} tabular-nums leading-none`}>
          {Math.round(percentage)}%
        </span>
        {label && <span className="text-[10px] font-bold text-slate-400 mt-0.5 uppercase tracking-wider">{label}</span>}
      </div>
      {sublabel && <span className="mt-2 text-xs font-semibold text-slate-600">{sublabel}</span>}
    </div>
  );
}

function TeamHoursBarChart({ employees, todaysReports }) {
  const maxHours = 10;
  return (
    <div className="space-y-3">
      {employees.map((emp) => {
        const report = todaysReports.find((r) => r.employeeId === emp.id);
        const hours = report ? report.workingHours : 0;
        const submitted = !!report;
        const percent = Math.min(100, Math.round((hours / maxHours) * 100));

        return (
          <div key={emp.id} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold text-white bg-gradient-to-tr ${emp.avatarColor || "from-indigo-500 to-violet-500"}`}>
                  {emp.name.slice(0, 2).toUpperCase()}
                </div>
                <span className="font-semibold text-slate-800">{emp.name}</span>
                <span className="text-[10px] text-slate-400 hidden sm:inline">({emp.role.split(" ")[0]})</span>
              </div>
              <div className="flex items-center gap-1.5 font-bold tabular-nums">
                {submitted ? (
                  <span className="text-emerald-600 font-bold">{hours}h logged</span>
                ) : (
                  <span className="text-slate-400 font-normal">Missing</span>
                )}
              </div>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden relative">
              <div className="absolute top-0 bottom-0 left-[80%] w-0.5 bg-slate-300 z-10" title="8h target benchmark" />
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  submitted
                    ? hours >= 8
                      ? "bg-gradient-to-r from-emerald-400 to-emerald-600"
                      : "bg-gradient-to-r from-indigo-400 to-indigo-600"
                    : "bg-slate-200"
                }`}
                style={{ width: `${submitted ? percent : 0}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function TaskStatusBreakdown({ completed, inProgress, pending, blocked }) {
  const total = completed + inProgress + pending + blocked;
  const completedPct = total ? Math.round((completed / total) * 100) : 0;
  const inProgressPct = total ? Math.round((inProgress / total) * 100) : 0;
  const blockedPct = total ? Math.round((blocked / total) * 100) : 0;
  const pendingPct = total ? Math.max(0, 100 - completedPct - inProgressPct - blockedPct) : 0;

  return (
    <div className="space-y-4">
      <div className="h-4 w-full rounded-xl bg-slate-100 flex overflow-hidden p-0.5 gap-0.5">
        {completed > 0 && (
          <div
            className="h-full bg-emerald-500 rounded-lg transition-all duration-500 shadow-sm"
            style={{ width: `${completedPct}%` }}
            title={`Completed: ${completed} (${completedPct}%)`}
          />
        )}
        {inProgress > 0 && (
          <div
            className="h-full bg-amber-500 rounded-lg transition-all duration-500 shadow-sm"
            style={{ width: `${inProgressPct}%` }}
            title={`In Progress: ${inProgress} (${inProgressPct}%)`}
          />
        )}
        {blocked > 0 && (
          <div
            className="h-full bg-rose-500 rounded-lg transition-all duration-500 shadow-sm"
            style={{ width: `${blockedPct}%` }}
            title={`Blocked: ${blocked} (${blockedPct}%)`}
          />
        )}
        {pending > 0 && (
          <div
            className="h-full bg-slate-300 rounded-lg transition-all duration-500"
            style={{ width: `${pendingPct}%` }}
            title={`Pending: ${pending} (${pendingPct}%)`}
          />
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-2.5 text-center">
          <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">Done</span>
          <span className="text-base font-extrabold text-emerald-700 tabular-nums">{completed}</span>
          <span className="text-[10px] text-emerald-600 block">{completedPct}%</span>
        </div>
        <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-2.5 text-center">
          <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">In Progress</span>
          <span className="text-base font-extrabold text-amber-700 tabular-nums">{inProgress}</span>
          <span className="text-[10px] text-amber-600 block">{inProgressPct}%</span>
        </div>
        <div className="rounded-xl border border-rose-100 bg-rose-50/50 p-2.5 text-center">
          <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider block">Blocked</span>
          <span className="text-base font-extrabold text-rose-700 tabular-nums">{blocked}</span>
          <span className="text-[10px] text-rose-600 block">{blockedPct}%</span>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-center">
          <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider block">Total Tasks</span>
          <span className="text-base font-extrabold text-slate-800 tabular-nums">{total}</span>
          <span className="text-[10px] text-slate-500 block">Logged</span>
        </div>
      </div>
    </div>
  );
}

function WorkloadCategoryChart({ reports }) {
  const categoryCounts = {};
  reports.forEach((r) => {
    (r.tasks || []).forEach((t) => {
      const cat = t.category === "__custom" ? t.customCategory : t.category || "General";
      categoryCounts[cat] = (categoryCounts[cat] || 0) + (t.timeSpent || 1);
    });
  });

  const sorted = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const total = sorted.reduce((sum, [, val]) => sum + val, 0) || 1;

  if (sorted.length === 0) {
    return <div className="text-xs text-slate-400 text-center py-4">No task category data logged yet today.</div>;
  }

  return (
    <div className="space-y-2.5">
      {sorted.map(([cat, hours], idx) => {
        const pct = Math.round((hours / total) * 100);
        return (
          <div key={cat} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 truncate">{cat}</span>
              <span className="font-bold text-slate-900 tabular-nums">{hours}h ({pct}%)</span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  idx === 0 ? "bg-indigo-600" : idx === 1 ? "bg-emerald-500" : idx === 2 ? "bg-violet-500" : idx === 3 ? "bg-cyan-500" : "bg-amber-500"
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Login Screen                                                            */
/* ---------------------------------------------------------------------- */

function LoginScreen({ employees, onLogin }) {
  const [mode, setMode] = useState("employee");
  const [selected, setSelected] = useState(employees[0]?.id || "");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (mode === "admin") {
      if (pin === ADMIN_PIN) return onLogin({ role: "admin" });
      setError("Incorrect PIN for Admin (Default: 9999).");
      return;
    }
    const emp = employees.find((e2) => e2.id === selected);
    if (emp && pin === emp.pin) return onLogin({ role: "employee", employeeId: emp.id });
    setError("Incorrect PIN for this employee.");
  };

  const handleQuickLogin = (empId, empPin) => {
    setSelected(empId);
    setPin(empPin);
    setMode("employee");
    setError("");
    onLogin({ role: "employee", employeeId: empId });
  };

  const handleAdminQuick = () => {
    setMode("admin");
    setPin("9999");
    setError("");
    onLogin({ role: "admin" });
  };

  const currentSelectedEmp = employees.find((e) => e.id === selected);

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 px-4 py-12 selection:bg-indigo-500 selection:text-white">
      {/* Background Decorative Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 h-96 w-96 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 h-72 w-72 rounded-full bg-violet-500/10 blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-md">
        {/* Brand Header */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 shadow-xl shadow-indigo-500/20 mb-3 border border-indigo-400/30">
            <ClipboardList className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Daily Work System</h1>
          <p className="mt-1 text-sm text-slate-400">Team daily reports & operations console</p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-slate-800/80 bg-slate-900/80 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
          {/* Mode Switcher */}
          <div className="mb-6 flex rounded-xl bg-slate-950/60 p-1 border border-slate-800">
            <button
              type="button"
              onClick={() => { setMode("employee"); setError(""); setPin(""); }}
              className={`flex-1 rounded-lg py-2 text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                mode === "employee" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-white"
              }`}
            >
              Employee Access
            </button>
            <button
              type="button"
              onClick={() => { setMode("admin"); setError(""); setPin(""); }}
              className={`flex-1 rounded-lg py-2 text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                mode === "admin" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-white"
              }`}
            >
              Admin Portal
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "employee" && (
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  Select Team Member
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {employees.map((e) => {
                    const isSelected = selected === e.id;
                    return (
                      <button
                        key={e.id}
                        type="button"
                        onClick={() => { setSelected(e.id); setError(""); }}
                        className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                          isSelected
                            ? "bg-indigo-600/20 border-indigo-500 text-white ring-2 ring-indigo-500/20"
                            : "bg-slate-950/40 border-slate-800/80 text-slate-300 hover:border-slate-700 hover:bg-slate-800/40"
                        }`}
                      >
                        <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white bg-gradient-to-tr ${e.avatarColor || "from-indigo-500 to-violet-500"}`}>
                          {e.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold">{e.name}</div>
                          <div className="truncate text-[10px] text-slate-400">{e.role.split(" ")[0]}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  {mode === "admin" ? "Admin Security PIN" : `PIN for ${currentSelectedEmp?.name.split(" ")[0]}`}
                </label>
                <span className="text-[11px] text-slate-400 font-medium">
                  {mode === "admin" ? "Demo: 9999" : `PIN: ${currentSelectedEmp?.pin}`}
                </span>
              </div>
              <input
                type="password"
                inputMode="numeric"
                className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-3 text-center text-xl font-bold tracking-widest text-white placeholder:text-slate-600 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 transition-all"
                value={pin}
                onChange={(e) => { setPin(e.target.value); setError(""); }}
                placeholder="••••"
                maxLength={6}
                autoFocus
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-xl bg-rose-500/10 border border-rose-500/20 p-3 text-xs font-medium text-rose-400">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-600 hover:to-violet-700 active:scale-[0.98] transition-all"
            >
              Sign In to Dashboard
            </button>
          </form>

          {/* Quick 1-Click Access for Demo */}
          <div className="mt-6 pt-5 border-t border-slate-800/80 text-center">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
              1-Click Instant Login (Demo)
            </div>
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {employees.map((e) => (
                <button
                  key={e.id}
                  onClick={() => handleQuickLogin(e.id, e.pin)}
                  className="rounded-lg bg-slate-800/60 px-2.5 py-1 text-[11px] font-medium text-slate-300 border border-slate-700/60 hover:bg-slate-700 hover:text-white transition-all"
                >
                  {e.name.split(" ")[0]}
                </button>
              ))}
              <button
                onClick={handleAdminQuick}
                className="rounded-lg bg-indigo-900/40 px-2.5 py-1 text-[11px] font-medium text-indigo-300 border border-indigo-700/50 hover:bg-indigo-800 hover:text-white transition-all"
              >
                Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Shell / Layout                                                          */
/* ---------------------------------------------------------------------- */

function Shell({ session, currentEmployee, view, setView, onLogout, missingCount, children }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const employeeNav = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "report", label: "Daily Report", icon: ClipboardList },
    { id: "tasks", label: "My Tasks", icon: FolderKanban },
    { id: "history", label: "My Reports", icon: CalendarDays },
  ];
  const adminNav = [
    { id: "admin-dashboard", label: "Overview", icon: LayoutDashboard },
    { id: "admin-employees", label: "Team Members", icon: Users },
    { id: "admin-tasks", label: "Task Manager", icon: FolderKanban },
    { id: "admin-projects", label: "Projects", icon: Layers },
    { id: "admin-history", label: "Report History", icon: CalendarDays },
    { id: "admin-weekly", label: "Weekly Summary", icon: BarChart3 },
    { id: "admin-settings", label: "Settings", icon: SettingsIcon },
  ];

  const nav = session.role === "admin" ? adminNav : employeeNav;

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900">
      <div className="flex">
        {/* Desktop Sidebar */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200/80 bg-white shadow-subtle md:flex">
          {/* Workspace Brand */}
          <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 shadow-md shadow-indigo-500/20 text-white">
                <ClipboardList className="h-5 w-5" />
              </div>
              <div>
                <span className="text-sm font-bold tracking-tight text-slate-900">Work Console</span>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  <span>Cloud Sync Active</span>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 space-y-1 p-3.5 overflow-y-auto">
            <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              {session.role === "admin" ? "Management" : "Workspace"}
            </div>
            {nav.map((n) => {
              const active = view === n.id;
              return (
                <button
                  key={n.id}
                  onClick={() => setView(n.id)}
                  className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-150 ${
                    active
                      ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/20"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <n.icon className={`h-4 w-4 transition-colors ${active ? "text-white" : "text-slate-400 group-hover:text-slate-600"}`} />
                    {n.label}
                  </span>
                  {n.id === "admin-dashboard" && missingCount > 0 && (
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${active ? "bg-white text-indigo-700" : "bg-rose-100 text-rose-600"}`}>
                      {missingCount} missing
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* User Profile Footer */}
          <div className="border-t border-slate-100 p-3.5 bg-slate-50/50">
            <div className="mb-2 flex items-center gap-3 rounded-xl p-2 bg-white border border-slate-200/80 shadow-subtle">
              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white bg-gradient-to-tr ${
                session.role === "admin" ? "from-indigo-600 to-slate-800" : (currentEmployee?.avatarColor || "from-indigo-500 to-violet-500")
              }`}>
                {session.role === "admin" ? "AD" : currentEmployee?.name?.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-bold text-slate-900">
                  {session.role === "admin" ? "Administrator" : currentEmployee?.name}
                </div>
                <div className="truncate text-[11px] text-slate-500 font-medium">
                  {session.role === "admin" ? "Full Control" : currentEmployee?.role}
                </div>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-subtle hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-all"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </aside>

        {/* Mobile Slide-Out Navigation Drawer */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <div
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
              onClick={() => setMobileNavOpen(false)}
            />
            <div className="fixed inset-y-0 left-0 flex w-72 max-w-full flex-col bg-white shadow-2xl transition-transform">
              <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 shadow-md text-white">
                    <ClipboardList className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-sm font-bold tracking-tight text-slate-900">Work Console</span>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                      </span>
                      <span>Cloud Sync Active</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setMobileNavOpen(false)}
                  className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="flex-1 space-y-1 p-3.5 overflow-y-auto">
                <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  {session.role === "admin" ? "Management Navigation" : "Employee Navigation"}
                </div>
                {nav.map((n) => {
                  const active = view === n.id;
                  return (
                    <button
                      key={n.id}
                      onClick={() => {
                        setView(n.id);
                        setMobileNavOpen(false);
                      }}
                      className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-sm font-semibold transition-all ${
                        active
                          ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/20"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <n.icon className={`h-4 w-4 transition-colors ${active ? "text-white" : "text-slate-400 group-hover:text-slate-600"}`} />
                        {n.label}
                      </span>
                      {n.id === "admin-dashboard" && missingCount > 0 && (
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${active ? "bg-white text-indigo-700" : "bg-rose-100 text-rose-600"}`}>
                          {missingCount} missing
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              <div className="border-t border-slate-100 p-3.5 bg-slate-50/50">
                <div className="mb-2 flex items-center gap-3 rounded-xl p-2.5 bg-white border border-slate-200/80 shadow-subtle">
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white bg-gradient-to-tr ${
                    session.role === "admin" ? "from-indigo-600 to-slate-800" : (currentEmployee?.avatarColor || "from-indigo-500 to-violet-500")
                  }`}>
                    {session.role === "admin" ? "AD" : currentEmployee?.name?.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-bold text-slate-900">
                      {session.role === "admin" ? "Administrator" : currentEmployee?.name}
                    </div>
                    <div className="truncate text-[11px] text-slate-500 font-medium">
                      {session.role === "admin" ? "Full Control" : currentEmployee?.role}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setMobileNavOpen(false);
                    onLogout();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-600 shadow-subtle hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-all"
                >
                  <LogOut className="h-3.5 w-3.5" /> Sign Out
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex w-full min-w-0 max-w-full flex-col md:ml-64 overflow-x-hidden">
          {/* Top Bar for Desktop & Mobile */}
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/95 px-3 sm:px-6 md:px-8 backdrop-blur-md">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <button
                onClick={() => setMobileNavOpen(true)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-subtle hover:bg-slate-50 md:hidden"
                aria-label="Open Navigation"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <span className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider block truncate">
                  {session.role === "admin" ? "Admin Portal" : "Daily Work Console"}
                </span>
                <span className="text-xs sm:text-sm font-bold text-slate-800 truncate block sm:inline">
                  {fmtDate(todayISO())}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
              {session.role === "employee" && (
                <button
                  onClick={() => setView("report")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 border border-indigo-200/80 px-2.5 sm:px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 transition-all"
                >
                  <Plus className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Submit Report</span><span className="sm:hidden">Report</span>
                </button>
              )}
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200 px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-slate-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0"></span>
                  <span className="hidden sm:inline">{session.role === "admin" ? "Admin Mode" : session.employeeId}</span>
                  <span className="sm:hidden uppercase">{session.role === "admin" ? "Admin" : session.employeeId.slice(0, 4)}</span>
                </span>
                <button
                  onClick={onLogout}
                  className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 md:hidden"
                  title="Sign out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>
          </header>

          <main className="flex-1 min-w-0 max-w-full pb-32 md:pb-12">
            <div className="mx-auto max-w-6xl px-3 sm:px-6 md:px-8 py-4 sm:py-6">{children}</div>
          </main>

          {/* Mobile Bottom Navigation Bar */}
          <nav className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-slate-200/90 bg-white/95 px-1 py-1.5 backdrop-blur-md md:hidden shadow-lg">
            {nav.slice(0, 4).map((n) => {
              const active = view === n.id;
              return (
                <button
                  key={n.id}
                  onClick={() => setView(n.id)}
                  className={`flex flex-col items-center gap-0.5 rounded-xl px-2 py-1 text-[10px] font-semibold transition-all ${
                    active ? "text-indigo-600 font-bold" : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  <n.icon className={`h-4 w-4 sm:h-5 sm:w-5 ${active ? "text-indigo-600" : "text-slate-400"}`} />
                  <span className="truncate max-w-[56px] leading-tight">{n.label.split(" ")[0]}</span>
                </button>
              );
            })}
            <button
              onClick={() => setMobileNavOpen(true)}
              className="flex flex-col items-center gap-0.5 rounded-xl px-2 py-1 text-[10px] font-semibold text-slate-400 hover:text-slate-600 transition-all"
            >
              <Menu className="h-4 w-4 sm:h-5 sm:w-5 text-slate-400" />
              <span className="leading-tight">Menu</span>
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Employee Views: Dashboard                                               */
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

  const hoursLogged = todaysReport?.workingHours || 0;
  const hoursTarget = 8;
  const hoursPercent = Math.min(100, Math.round((hoursLogged / hoursTarget) * 100));

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {greeting()}, {employee.name.split(" ")[0]} 👋
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-500 font-medium">
            {fmtDate(today)} · {employee.role}
          </p>
        </div>
        <div>
          {todaysReport ? (
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              Daily Report Submitted for Today
            </span>
          ) : (
            <button onClick={() => setView("report")} className={btnPrimary}>
              <Plus className="h-4 w-4" /> Submit Today's Report
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        <StatCard
          label="Today's Report"
          value={todaysReport ? "Submitted" : "Pending"}
          sub={todaysReport ? `Logged at ${new Date(todaysReport.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : "Due before deadline"}
          tone={todaysReport ? "emerald" : "rose"}
          icon={todaysReport ? CheckCircle2 : Clock}
        />
        <StatCard
          label="Tasks Done Today"
          value={completedToday}
          sub={`${pendingToday} pending in today's log`}
          tone="emerald"
          icon={Check}
        />
        <StatCard
          label="Hours Logged"
          value={`${hoursLogged}h`}
          sub={`${hoursPercent}% of ${hoursTarget}h target`}
          tone={hoursLogged >= 7 ? "emerald" : "indigo"}
          icon={Activity}
        />
        <StatCard
          label="Assigned Tasks"
          value={assignedPending.length}
          sub={`${assignedCompleted.length} completed total`}
          tone="amber"
          icon={FolderKanban}
        />
      </div>

      {/* Visual Graphical Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Workday Hours Progress Card */}
        <Card className="p-5 flex flex-col sm:flex-row items-center justify-around gap-4">
          <CircularProgressRing
            percentage={hoursPercent}
            size={110}
            strokeWidth={10}
            label="Hours"
            color={hoursLogged >= 8 ? "emerald" : "indigo"}
          />
          <div className="space-y-2 text-center sm:text-left">
            <h3 className="text-sm font-bold text-slate-900">Daily Workday Target</h3>
            <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
              {hoursLogged >= 8
                ? "🎯 You have logged full 8.0+ hours for today's work schedule!"
                : `⚡ ${hoursLogged}h logged today out of 8.0h target benchmark.`}
            </p>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
              <Clock className="h-3.5 w-3.5 text-indigo-600" />
              <span>Target: 8.0h Benchmark</span>
            </div>
          </div>
        </Card>

        {/* Task Status Breakdown Card */}
        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-900">Today's Task Status Breakdown</h2>
            </div>
            <span className="text-xs font-bold text-slate-500">{todaysReport?.tasks?.length || 0} tasks</span>
          </div>
          <TaskStatusBreakdown
            completed={completedToday}
            inProgress={todaysReport?.tasks?.filter((t) => t.status === "In Progress").length || 0}
            pending={todaysReport?.tasks?.filter((t) => t.status === "Pending").length || 0}
            blocked={todaysReport?.tasks?.filter((t) => t.status === "Blocked").length || 0}
          />
        </Card>
      </div>

      {/* Two Column Grid: Assigned Tasks & Recent Reports */}
      <div className="grid gap-5 md:grid-cols-2">
        {/* Assigned Tasks Card */}
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderKanban className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-bold text-slate-900">Assigned Tasks</h2>
            </div>
            <button
              onClick={() => setView("tasks")}
              className="flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors"
            >
              View All <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {myTasks.length === 0 ? (
            <EmptyState icon={FolderKanban} title="No tasks assigned yet" body="Assigned tasks from management will show up here." />
          ) : (
            <div className="space-y-2.5">
              {myTasks.slice(0, 4).map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3 transition-colors hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-slate-900">{t.title}</div>
                    <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400">
                      <PriorityTag priority={t.priority} />
                      {t.dueDate && <span>Due {fmtDate(t.dueDate)}</span>}
                    </div>
                  </div>
                  <StatusPill status={t.status} />
                </div>
              ))}
              <div className="pt-2 text-xs font-medium text-slate-400 text-center">
                {assignedCompleted.length} completed · {assignedPending.length} pending
              </div>
            </div>
          )}
        </Card>

        {/* Recent Reports Card */}
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-bold text-slate-900">Recent Reports</h2>
            </div>
            <button
              onClick={() => setView("history")}
              className="flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors"
            >
              View History <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {recentReports.length === 0 ? (
            <EmptyState icon={CalendarDays} title="No reports submitted yet" body="Your submitted daily reports will appear here." />
          ) : (
            <div className="space-y-2.5">
              {recentReports.map((r) => (
                <div
                  key={r.id}
                  onClick={() => setView("history")}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/50 p-3 transition-colors hover:bg-slate-50 cursor-pointer"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900">{fmtDate(r.date)}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {r.tasks.length} task{r.tasks.length !== 1 ? "s" : ""} logged · {r.workingHours}h spent
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusPill status="Submitted" />
                    <ChevronRight className="h-4 w-4 text-slate-300" />
                  </div>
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
    <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 space-y-3 transition-all">
      <div className="flex items-start justify-between gap-3">
        <input
          className={`${inputCls} font-semibold text-slate-900`}
          placeholder="Task title (e.g. Fixed crawl errors from Search Console)"
          value={task.title}
          onChange={(e) => onChange({ ...task, title: e.target.value })}
        />
        <button
          onClick={onRemove}
          className="mt-1.5 shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500 transition-colors"
          title="Remove task"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <textarea
        className={inputCls}
        rows={2}
        placeholder="Brief description or specific URLs/components worked on..."
        value={task.description}
        onChange={(e) => onChange({ ...task, description: e.target.value })}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Status</label>
          <select
            className={inputCls}
            value={task.status}
            onChange={(e) => onChange({ ...task, status: e.target.value })}
          >
            {TASK_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>

        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Priority</label>
          <select
            className={inputCls}
            value={task.priority}
            onChange={(e) => onChange({ ...task, priority: e.target.value })}
          >
            {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>

        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Hours Spent</label>
          <input
            className={inputCls}
            placeholder="e.g. 2.5"
            type="number"
            min="0"
            step="0.25"
            value={task.timeSpent}
            onChange={(e) => onChange({ ...task, timeSpent: e.target.value })}
          />
        </div>

        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Category</label>
          <select
            className={inputCls}
            value={task.category}
            onChange={(e) => onChange({ ...task, category: e.target.value })}
          >
            <option value="">Choose category…</option>
            {categories.map((c) => <option key={c}>{c}</option>)}
            <option value="__custom">+ Custom category…</option>
          </select>
        </div>
      </div>

      {task.category === "__custom" && (
        <input
          className={inputCls}
          placeholder="Enter custom category name..."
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
  const { showToast } = useToast();
  const today = todayISO();
  const existing = reports.find((r) => r.employeeId === employee.id && r.date === today);

  const [workingHours, setWorkingHours] = useState(existing?.workingHours ?? "8");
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
    showToast(existing ? "Daily report updated successfully!" : "Daily report submitted & synced to cloud!");
    setView("dashboard");
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Daily Work Report</h1>
          <p className="mt-0.5 text-sm text-slate-500 font-medium">
            {fmtDate(today)} · {employee.name}
          </p>
        </div>
        {existing ? <StatusPill status="Submitted" /> : <span className="text-xs font-semibold text-amber-600 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">New Submission</span>}
      </div>

      {/* Section 1: Basic info & Working Hours */}
      <Card className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-indigo-600" />
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Working Hours & General</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Total Working Hours Today" required hint="Standard full day is 8.0 hours.">
            <div className="space-y-2">
              <input
                type="number"
                min="0"
                step="0.25"
                className={inputCls}
                placeholder="e.g. 8.0"
                value={workingHours}
                onChange={(e) => setWorkingHours(e.target.value)}
              />
              {/* Quick Hours Preset Tags */}
              <div className="flex items-center gap-1.5">
                {[4, 6, 7.5, 8, 8.5, 9].map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setWorkingHours(String(h))}
                    className={`rounded-lg px-2 py-0.5 text-xs font-semibold border transition-all ${
                      String(workingHours) === String(h)
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200"
                    }`}
                  >
                    {h}h
                  </button>
                ))}
              </div>
            </div>
          </Field>

          <Field label="Report Date">
            <input className={`${inputCls} bg-slate-100/80 text-slate-500 font-medium`} value={fmtDate(today)} disabled />
          </Field>
        </div>

        <Field label="Work Planned Today" hint="What was on your agenda to work on today?">
          <textarea
            className={inputCls}
            rows={2}
            placeholder="e.g. Fix 5 top SEO errors, optimize product page schemas..."
            value={workPlanned}
            onChange={(e) => setWorkPlanned(e.target.value)}
          />
        </Field>
      </Card>

      {/* Section 2: Assigned Tasks Coverage */}
      {openAssignedTasks.length > 0 && (
        <Card className="p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2">
            <FolderKanban className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Covered Assigned Tasks</h2>
          </div>
          <p className="text-xs text-slate-400">Select any tasks assigned by management that this report covers.</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {openAssignedTasks.map((t) => {
              const checked = linkedTaskIds.includes(t.id);
              return (
                <label
                  key={t.id}
                  className={`flex items-center gap-3 rounded-xl border p-3 cursor-pointer transition-all ${
                    checked
                      ? "bg-indigo-50/70 border-indigo-300 ring-1 ring-indigo-400"
                      : "bg-slate-50/50 border-slate-200/80 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleLinked(t.id)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-bold text-slate-800 block truncate">{t.title}</span>
                    <PriorityTag priority={t.priority} />
                  </div>
                </label>
              );
            })}
          </div>
        </Card>
      )}

      {/* Section 3: Tasks Worked On / Completed */}
      <Card className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Tasks Accomplished & Logged</h2>
          </div>
          <button onClick={addTask} className={btnSecondary}>
            <Plus className="h-4 w-4" /> Add Task
          </button>
        </div>

        <div className="space-y-3">
          {taskList.map((t, idx) => (
            <TaskRow
              key={t.id}
              task={t}
              onChange={(u) => updateTask(idx, u)}
              onRemove={() => removeTask(idx)}
              categories={employee.categories}
            />
          ))}
        </div>
      </Card>

      {/* Section 4: Blockers, Pending Work & Next Day Plan */}
      <Card className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Blockers & Tomorrow's Goals</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Pending Work" hint="Tasks that were not finished today.">
            <textarea
              className={inputCls}
              rows={2}
              placeholder="e.g. 2 pages still need final meta updates..."
              value={pendingWork}
              onChange={(e) => setPendingWork(e.target.value)}
            />
          </Field>

          <Field label="Blockers / Impediments" hint="What stopped or slowed your progress?">
            <textarea
              className={inputCls}
              rows={2}
              placeholder="e.g. Waiting on client API key..."
              value={blockers}
              onChange={(e) => setBlockers(e.target.value)}
            />
          </Field>
        </div>

        <Field label="Waiting For (Dependency)">
          <select
            className={inputCls}
            value={waitingFor}
            onChange={(e) => setWaitingFor(e.target.value)}
          >
            {WAITING_FOR_OPTIONS.map((o) => <option key={o}>{o}</option>)}
          </select>
          {waitingFor === "Other" && (
            <input
              className={`${inputCls} mt-2`}
              placeholder="Please specify what you are waiting for..."
              value={waitingForCustom}
              onChange={(e) => setWaitingForCustom(e.target.value)}
            />
          )}
        </Field>

        <Field label="Tomorrow's Plan" hint="What is your top priority for the next workday?">
          <textarea
            className={inputCls}
            rows={2}
            placeholder="e.g. Finish keyword research and audit the new mobile screens..."
            value={tomorrowPlan}
            onChange={(e) => setTomorrowPlan(e.target.value)}
          />
        </Field>

        <Field label="Proof of Work / Attachment Link" hint="Link to Figma, GitHub PR, Google Doc, or screenshot proof.">
          <div className="relative">
            <Paperclip className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              className={`${inputCls} pl-10`}
              placeholder="https://... or description of proof"
              value={attachmentNote}
              onChange={(e) => setAttachmentNote(e.target.value)}
            />
          </div>
        </Field>
      </Card>

      {/* Sticky Bottom Actions */}
      <div className="sticky bottom-16 md:bottom-4 z-10 flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-modal backdrop-blur-md">
        <button onClick={() => setView("dashboard")} className={btnSecondary}>
          <ArrowLeft className="h-4 w-4" /> Cancel
        </button>

        <div className="flex items-center gap-3">
          <button
            disabled={!canSubmit || saving}
            onClick={handleSubmit}
            className={btnPrimary}
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            {existing ? "Update Today's Report" : "Submit Daily Report"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Employee: My Tasks View                                                 */
/* ---------------------------------------------------------------------- */

function MyTasks({ employee, tasks, onUpdateTask, projects }) {
  const { showToast } = useToast();
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const myTasks = tasks.filter((t) => t.assignedTo === employee.id);
  const projectName = (id) => projects.find((p) => p.id === id)?.name || "General";

  const filtered = myTasks
    .filter((t) => (filter === "all" ? true : t.status === filter))
    .filter((t) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return t.title.toLowerCase().includes(q) || (t.description || "").toLowerCase().includes(q);
    });

  const handleStatusChange = async (task, newStatus) => {
    await onUpdateTask({ ...task, status: newStatus });
    showToast(`Task marked as "${newStatus}"`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Tasks</h1>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-500 font-medium">
            Manage your assigned deliverables and update statuses.
          </p>
        </div>
        <div className="text-xs font-semibold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
          {myTasks.filter((t) => t.status === "Completed").length} / {myTasks.length} Completed
        </div>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-3 sm:p-4 flex flex-col gap-3 sm:flex-row sm:items-center justify-between">
        <div className="flex flex-wrap gap-1.5">
          {["all", ...ASSIGNED_TASK_STATUSES].map((s) => {
            const count = s === "all" ? myTasks.length : myTasks.filter((t) => t.status === s).length;
            return (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                  filter === s
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <span>{s === "all" ? "All Tasks" : s}</span>
                <span className={`rounded-full px-1.5 py-0.2 text-[10px] ${filter === s ? "bg-indigo-800 text-indigo-100" : "bg-slate-200 text-slate-600"}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            className={`${inputCls} pl-9 py-1.5 text-xs`}
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </Card>

      {/* Task List */}
      {filtered.length === 0 ? (
        <Card className="p-6">
          <EmptyState
            icon={FolderKanban}
            title={myTasks.length === 0 ? "No tasks assigned yet" : "No tasks match your filters"}
            body={myTasks.length === 0 ? "Tasks assigned to you will appear here." : "Try clearing the search or status filter."}
          />
        </Card>
      ) : (
        <div className="grid gap-3">
          {filtered.map((t) => (
            <Card key={t.id} className="p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <PriorityTag priority={t.priority} />
                    <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-md">
                      {projectName(t.projectId)}
                    </span>
                    {t.dueDate && (
                      <span className="text-xs font-medium text-slate-400 flex items-center gap-1">
                        <Clock className="h-3 w-3" /> Due {fmtDate(t.dueDate)}
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{t.title}</h3>
                  {t.description && <p className="text-xs text-slate-500 leading-relaxed">{t.description}</p>}
                </div>

                <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                  <select
                    className={`${inputCls} w-auto text-xs font-bold py-1.5`}
                    value={t.status}
                    onChange={(e) => handleStatusChange(t, e.target.value)}
                  >
                    {ASSIGNED_TASK_STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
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

function ReportDetailCard({ report, employeeName }) {
  return (
    <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/60 pb-3">
        <div>
          <div className="text-sm font-bold text-slate-900">{fmtDate(report.date)}</div>
          <div className="text-xs text-slate-500">{employeeName} · {report.workingHours} hours logged</div>
        </div>
        <StatusPill status="Submitted" />
      </div>

      {report.workPlanned && (
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Planned Agenda</span>
          <p className="text-xs text-slate-700 bg-white p-3 rounded-xl border border-slate-200/60 leading-relaxed">{report.workPlanned}</p>
        </div>
      )}

      <div>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
          Tasks Logged ({report.tasks?.length || 0})
        </span>
        <div className="space-y-2">
          {report.tasks?.map((t) => (
            <div key={t.id} className="flex items-center justify-between rounded-xl bg-white border border-slate-200/60 p-3 text-xs">
              <div className="min-w-0 pr-3">
                <span className="font-bold text-slate-900 block truncate">{t.title}</span>
                {t.description && <span className="text-slate-400 block truncate">{t.description}</span>}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="font-bold text-slate-700">{t.timeSpent}h</span>
                <StatusPill status={t.status} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 text-xs">
        {report.pendingWork && (
          <div className="rounded-xl bg-white p-3 border border-slate-200/60">
            <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider block mb-1">Pending Work</span>
            <p className="text-slate-700">{report.pendingWork}</p>
          </div>
        )}

        {report.blockers && (
          <div className="rounded-xl bg-white p-3 border border-rose-200 bg-rose-50/20">
            <span className="text-[10px] font-bold text-rose-600 uppercase tracking-wider block mb-1">Blockers</span>
            <p className="text-slate-700">{report.blockers}</p>
          </div>
        )}

        <div className="rounded-xl bg-white p-3 border border-slate-200/60">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Waiting On</span>
          <p className="font-semibold text-slate-800">{report.waitingFor?.type}{report.waitingFor?.customText ? ` (${report.waitingFor.customText})` : ""}</p>
        </div>

        {report.tomorrowPlan && (
          <div className="rounded-xl bg-white p-3 border border-slate-200/60">
            <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider block mb-1">Tomorrow's Plan</span>
            <p className="text-slate-700">{report.tomorrowPlan}</p>
          </div>
        )}
      </div>

      {report.attachmentNote && (
        <div className="flex items-center gap-2 rounded-xl bg-indigo-50/80 border border-indigo-100 p-3 text-xs text-indigo-700 font-semibold">
          <Paperclip className="h-4 w-4 shrink-0" />
          <span className="truncate">{report.attachmentNote}</span>
        </div>
      )}
    </div>
  );
}

function MyReportHistory({ employee, reports }) {
  const [openId, setOpenId] = useState(null);
  const mine = reports.filter((r) => r.employeeId === employee.id).sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Reports History</h1>
        <p className="mt-0.5 text-xs sm:text-sm text-slate-500 font-medium">
          View all your submitted daily work logs and hours.
        </p>
      </div>

      {mine.length === 0 ? (
        <Card className="p-6">
          <EmptyState icon={CalendarDays} title="No reports yet" body="Your daily submissions will be archived here." />
        </Card>
      ) : (
        <div className="space-y-3">
          {mine.map((r) => {
            const isOpen = openId === r.id;
            return (
              <Card key={r.id} className="overflow-hidden">
                <div
                  onClick={() => setOpenId(isOpen ? null : r.id)}
                  className="flex items-center justify-between p-4 sm:p-5 cursor-pointer hover:bg-slate-50/80 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 font-bold">
                      <CalendarDays className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">{fmtDate(r.date)}</div>
                      <div className="text-xs text-slate-500 font-medium">
                        {r.tasks.length} tasks logged · {r.workingHours}h spent
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <StatusPill status="Submitted" />
                    <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                  </div>
                </div>

                {isOpen && (
                  <div className="border-t border-slate-100 p-4 sm:p-5">
                    <ReportDetailCard report={r} employeeName={employee.name} />
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Admin Views: Overview Dashboard                                         */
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

  const submissionPercentage = Math.round((submittedIds.size / employees.length) * 100) || 0;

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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Today's Operations Overview</h1>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-500 font-medium">{fmtDate(today)} · Live Team Metrics</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setView("admin-weekly")}
            className={btnSecondary}
          >
            <BarChart3 className="h-4 w-4" /> Weekly Summary
          </button>
        </div>
      </div>

      {/* High-level KPI grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        <StatCard
          label="Team Submissions"
          value={`${submittedIds.size}/${employees.length}`}
          sub={`${submissionPercentage}% submitted today`}
          tone={submissionPercentage === 100 ? "emerald" : "indigo"}
          icon={Users}
        />
        <StatCard
          label="Team Hours Logged"
          value={`${totalHours}h`}
          sub={`Avg ${submittedIds.size ? (totalHours / submittedIds.size).toFixed(1) : 0}h / person`}
          tone="emerald"
          icon={Clock}
        />
        <StatCard
          label="Tasks Completed"
          value={totalTasksCompleted}
          sub={`${totalTasksPending} tasks still in progress`}
          tone="emerald"
          icon={CheckCircle2}
        />
        <StatCard
          label="Active Blockers"
          value={totalBlocked}
          sub={totalBlocked > 0 ? "Requires manager assistance" : "No blockers reported"}
          tone={totalBlocked > 0 ? "rose" : "slate"}
          icon={AlertTriangle}
        />
      </div>

      {/* Graphical Analytics & Workload Gauges */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Visual Submission Gauge & Rate */}
        <Card className="p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-bold text-slate-900">Submission Rate</h2>
            </div>
            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 rounded-full">
              {submittedIds.size} of {employees.length}
            </span>
          </div>

          <div className="py-2 flex items-center justify-center">
            <CircularProgressRing
              percentage={submissionPercentage}
              size={120}
              strokeWidth={10}
              label="Completed"
              color={submissionPercentage === 100 ? "emerald" : "indigo"}
            />
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>✅ {submittedIds.size} submitted</span>
            <span className={missing.length > 0 ? "text-rose-600 font-bold" : "text-emerald-600 font-bold"}>
              {missing.length > 0 ? `⚠️ ${missing.length} missing` : "✨ 100% complete"}
            </span>
          </div>
        </Card>

        {/* Team Hours Distribution Chart */}
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-900">Team Hours vs 8h Target Benchmark</h2>
            </div>
            <span className="text-xs text-slate-400 font-medium hidden sm:inline">Line = 8.0h Target</span>
          </div>
          <TeamHoursBarChart employees={employees} todaysReports={todaysReports} />
        </Card>
      </div>

      {/* Task Execution & Category Workload Distribution Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Task Execution Distribution */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-900">Task Status Distribution</h2>
            </div>
            <span className="text-xs font-semibold text-slate-400">Live Today</span>
          </div>
          <TaskStatusBreakdown
            completed={totalTasksCompleted}
            inProgress={todaysReports.reduce((s, r) => s + r.tasks.filter((t) => t.status === "In Progress").length, 0)}
            pending={todaysReports.reduce((s, r) => s + r.tasks.filter((t) => t.status === "Pending").length, 0)}
            blocked={totalBlocked}
          />
        </Card>

        {/* Category Workload Distribution */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-bold text-slate-900">Category Work Distribution</h2>
            </div>
            <span className="text-xs font-semibold text-slate-400">Hours by Domain</span>
          </div>
          <WorkloadCategoryChart reports={todaysReports} />
        </Card>
      </div>

      {/* Missing Submissions Banner */}
      {missing.length > 0 && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-5 shadow-card">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-rose-900">
                <AlertCircle className="h-4 w-4 text-rose-600" />
                <span>{missing.length} Team Member{missing.length !== 1 ? "s" : ""} Haven't Submitted Today</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {missing.map((e) => (
                  <span
                    key={e.id}
                    onClick={() => openEmployee(e.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-rose-200/80 px-2.5 py-1 text-xs font-bold text-rose-700 shadow-subtle cursor-pointer hover:bg-rose-100/50"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                    {e.name}
                  </span>
                ))}
              </div>
            </div>
            <button
              onClick={() => setView("admin-employees")}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-rose-700 transition-all self-start sm:self-center"
            >
              View Team Status <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Live Employee Status Table */}
      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 p-4 sm:p-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">Today's Employee Submission Matrix</h2>
          </div>
          <span className="text-xs font-semibold text-slate-400">Click row for full drilldown</span>
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="px-5 py-3">Employee</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-center">Done</th>
                <th className="px-5 py-3 text-center">Pending</th>
                <th className="px-5 py-3 text-center">Blocked</th>
                <th className="px-5 py-3 text-right">Hours</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {employees.map((emp) => {
                const row = rowFor(emp);
                return (
                  <tr
                    key={emp.id}
                    onClick={() => openEmployee(emp.id)}
                    className="cursor-pointer transition-colors hover:bg-slate-50/80 group"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white bg-gradient-to-tr ${emp.avatarColor || "from-indigo-500 to-violet-500"}`}>
                          {emp.name.slice(0, 2).toUpperCase()}
                        </div>
                        <span className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                          {emp.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs font-medium text-slate-500">{emp.role}</td>
                    <td className="px-5 py-4">
                      <StatusPill status={row.submitted ? "Submitted" : "Missing"} />
                    </td>
                    <td className="px-5 py-4 text-center font-bold text-emerald-600 tabular-nums">
                      {row.completed ?? "—"}
                    </td>
                    <td className="px-5 py-4 text-center font-bold text-amber-600 tabular-nums">
                      {row.pending ?? "—"}
                    </td>
                    <td className="px-5 py-4 text-center font-bold text-rose-600 tabular-nums">
                      {row.blocked ?? "—"}
                    </td>
                    <td className="px-5 py-4 text-right font-bold text-slate-900 tabular-nums">
                      {row.hours !== null ? `${row.hours}h` : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="divide-y divide-slate-100 md:hidden">
          {employees.map((emp) => {
            const row = rowFor(emp);
            return (
              <div
                key={emp.id}
                onClick={() => openEmployee(emp.id)}
                className="p-4 cursor-pointer hover:bg-slate-50/80 transition-colors space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white bg-gradient-to-tr ${emp.avatarColor || "from-indigo-500 to-violet-500"}`}>
                      {emp.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-bold text-sm text-slate-900">{emp.name}</div>
                      <div className="text-[11px] text-slate-500 font-medium">{emp.role}</div>
                    </div>
                  </div>
                  <StatusPill status={row.submitted ? "Submitted" : "Missing"} />
                </div>

                <div className="grid grid-cols-4 gap-2 rounded-xl bg-slate-50 p-2.5 text-center text-xs">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">Done</span>
                    <span className="font-bold text-emerald-600 tabular-nums">{row.completed ?? "—"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">Pending</span>
                    <span className="font-bold text-amber-600 tabular-nums">{row.pending ?? "—"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">Blocked</span>
                    <span className="font-bold text-rose-600 tabular-nums">{row.blocked ?? "—"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">Hours</span>
                    <span className="font-bold text-slate-900 tabular-nums">{row.hours !== null ? `${row.hours}h` : "—"}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Admin: Team Member Modal (Add / Edit)                                  */
/* ---------------------------------------------------------------------- */

const AVATAR_COLOR_PALETTES = [
  { label: "Blue & Indigo", value: "from-blue-500 to-indigo-600", bg: "bg-gradient-to-tr from-blue-500 to-indigo-600" },
  { label: "Violet & Purple", value: "from-violet-500 to-purple-600", bg: "bg-gradient-to-tr from-violet-500 to-purple-600" },
  { label: "Emerald & Teal", value: "from-emerald-500 to-teal-600", bg: "bg-gradient-to-tr from-emerald-500 to-teal-600" },
  { label: "Cyan & Blue", value: "from-cyan-500 to-blue-600", bg: "bg-gradient-to-tr from-cyan-500 to-blue-600" },
  { label: "Amber & Orange", value: "from-amber-500 to-orange-600", bg: "bg-gradient-to-tr from-amber-500 to-orange-600" },
  { label: "Rose & Pink", value: "from-rose-500 to-pink-600", bg: "bg-gradient-to-tr from-rose-500 to-pink-600" },
  { label: "Slate & Dark", value: "from-slate-700 to-slate-900", bg: "bg-gradient-to-tr from-slate-700 to-slate-900" },
];

function EmployeeFormModal({ initial, onSave, onClose }) {
  const isEdit = !!initial?.id;
  const [name, setName] = useState(initial?.name || "");
  const [role, setRole] = useState(initial?.role || "");
  const [pin, setPin] = useState(initial?.pin || "");
  const [avatarColor, setAvatarColor] = useState(initial?.avatarColor || AVATAR_COLOR_PALETTES[0].value);
  const [categoriesText, setCategoriesText] = useState(initial?.categories?.join(", ") || "General, Tasks, Daily Operations");
  const [error, setError] = useState("");

  const handleSave = () => {
    if (!name.trim()) {
      setError("Please enter member name.");
      return;
    }
    if (!role.trim()) {
      setError("Please enter role or designation.");
      return;
    }
    if (!pin.trim() || pin.length < 4) {
      setError("Please enter a valid 4-6 digit numeric PIN.");
      return;
    }

    const categories = categoriesText
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);

    const empId = initial?.id || name.trim().toLowerCase().replace(/[^a-z0-9]/g, "") || uid("emp");

    onSave({
      id: empId,
      name: name.trim(),
      role: role.trim(),
      pin: pin.trim(),
      avatarColor,
      categories: categories.length ? categories : ["General", "Tasks", "Daily Operations"],
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-2xl text-white ${AVATAR_COLOR_PALETTES.find(c => c.value === avatarColor)?.bg || "bg-indigo-600"} shadow-md`}>
              {name ? name.slice(0, 2).toUpperCase() : <Users className="h-5 w-5 text-white" />}
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {isEdit ? "Edit Team Member" : "Add New Team Member"}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                {isEdit ? "Update team member details, PIN & skills" : "Create new employee login profile & credentials"}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-semibold text-rose-600">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-4">
          <Field label="Full Name" required>
            <input
              type="text"
              className={inputCls}
              placeholder="e.g. Shivam Pandit, Manish, Deepesh"
              value={name}
              onChange={(e) => { setName(e.target.value); setError(""); }}
              autoFocus
            />
          </Field>

          <Field label="Role / Designation" required hint="Job title displayed across dashboard, reports, and task boards.">
            <input
              type="text"
              className={inputCls}
              placeholder="e.g. Team Leader React, SEO Specialist, React Native Developer"
              value={role}
              onChange={(e) => { setRole(e.target.value); setError(""); }}
            />
          </Field>

          <Field label="Employee Security PIN (4-6 Digits)" required hint="Used for instant login on the employee portal.">
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              className={inputCls}
              placeholder="e.g. 5555"
              value={pin}
              onChange={(e) => { setPin(e.target.value.replace(/\D/g, "")); setError(""); }}
            />
          </Field>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Profile Avatar Theme
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
              {AVATAR_COLOR_PALETTES.map((c) => {
                const selected = avatarColor === c.value;
                return (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setAvatarColor(c.value)}
                    className={`h-10 rounded-xl flex items-center justify-center text-xs font-bold text-white ${c.bg} transition-all ${
                      selected ? "ring-4 ring-indigo-500/30 scale-105 shadow-md" : "opacity-80 hover:opacity-100"
                    }`}
                    title={c.label}
                  >
                    {selected && <Check className="h-4 w-4 text-white drop-shadow" />}
                  </button>
                );
              })}
            </div>
          </div>

          <Field label="Work Skill Categories" hint="Comma-separated skills used in daily report task categorization.">
            <input
              type="text"
              className={inputCls}
              placeholder="e.g. React.js, React Native, SEO, Bug Fix, UI Development, API Integration"
              value={categoriesText}
              onChange={(e) => setCategoriesText(e.target.value)}
            />
          </Field>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
          <button type="button" onClick={onClose} className={btnSecondary}>
            Cancel
          </button>
          <button type="button" onClick={handleSave} className={btnPrimary}>
            <Check className="h-4 w-4" />
            {isEdit ? "Save Changes" : "Add Team Member"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Admin: Team Members & Detail Drilldown                                  */
/* ---------------------------------------------------------------------- */

function AdminEmployeeDetail({ employee, reports, tasks, onSave, onDelete, onBack }) {
  const { showToast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  if (!employee) {
    return (
      <div className="space-y-4">
        <button onClick={onBack} className={btnSecondary}>
          <ArrowLeft className="h-4 w-4" /> Back to Team
        </button>
        <EmptyState icon={Users} title="Team member not found" body="This employee record may have been removed." />
      </div>
    );
  }

  const myReports = reports.filter((r) => r.employeeId === employee.id).sort((a, b) => b.date.localeCompare(a.date));
  const today = todayISO();
  const todaysReport = myReports.find((r) => r.date === today);
  const last7 = myReports.slice(0, 7);
  const missingDays = Math.max(0, 7 - last7.length);

  const totalCompleted = myReports.reduce((s, r) => s + (r.tasks || []).filter((t) => t.status === "Completed").length, 0);
  const totalPending = myReports.reduce((s, r) => s + (r.tasks || []).filter((t) => t.status !== "Completed").length, 0);
  const totalBlocked = myReports.reduce((s, r) => s + (r.tasks || []).filter((t) => t.status === "Blocked").length, 0);
  const avgHours = myReports.length ? (myReports.reduce((s, r) => s + (r.workingHours || 0), 0) / myReports.length).toFixed(1) : "—";
  const myAssignedTasks = tasks.filter((t) => t.assignedTo === employee.id);

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to remove ${employee.name} from the team directory?`)) {
      onDelete(employee.id);
      showToast(`${employee.name} removed from team.`);
      onBack();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <button onClick={onBack} className={btnSecondary}>
          <ArrowLeft className="h-4 w-4" /> Back to Team
        </button>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm"
          >
            <Pencil className="h-3.5 w-3.5 text-indigo-600" /> Edit Member
          </button>
          <button
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100 transition-all shadow-sm"
          >
            <Trash2 className="h-3.5 w-3.5" /> Remove Member
          </button>
        </div>
      </div>

      {/* Employee Profile Header */}
      <Card className="p-5 sm:p-6 bg-gradient-to-r from-slate-900 to-indigo-950 text-white border-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-xl font-bold text-white bg-gradient-to-tr ${employee.avatarColor || "from-indigo-500 to-violet-500"} shadow-lg`}>
              {employee.name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-white">{employee.name}</h1>
              <p className="text-xs sm:text-sm text-indigo-200 font-medium">{employee.role}</p>
              <div className="mt-2 flex items-center gap-2 flex-wrap">
                <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-mono text-slate-300">
                  PIN: {employee.pin}
                </span>
                <span className="rounded-md bg-indigo-500/20 text-indigo-300 px-2 py-0.5 text-[11px] font-semibold border border-indigo-400/20">
                  {myAssignedTasks.length} assigned tasks
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsEditing(true)}
              className="rounded-xl bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 text-xs font-semibold border border-white/10 transition-all"
            >
              Edit Details
            </button>
          </div>
        </div>
      </Card>

      {/* Today's Submission Highlight */}
      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Today's Work Log</h2>
          {todaysReport ? <StatusPill status="Submitted" /> : <StatusPill status="Missing" />}
        </div>
        {todaysReport ? (
          <ReportDetailCard report={todaysReport} employeeName={employee.name} />
        ) : (
          <EmptyState
            icon={AlertCircle}
            title="No report submitted today"
            body="This team member has not submitted their daily report yet."
          />
        )}
      </Card>

      {/* Metrics Breakdown */}
      <div>
        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">Performance & Hours Summary</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
          <StatCard label="Total Reports" value={myReports.length} tone="indigo" />
          <StatCard label="Missing (7d)" value={missingDays} tone={missingDays > 0 ? "rose" : "emerald"} />
          <StatCard label="Done Tasks" value={totalCompleted} tone="emerald" />
          <StatCard label="Pending Tasks" value={totalPending} tone="amber" />
          <StatCard label="Blockers Logged" value={totalBlocked} tone={totalBlocked > 0 ? "rose" : "slate"} />
          <StatCard label="Avg Hours" value={`${avgHours}h`} tone="indigo" />
        </div>
      </div>

      {/* Skills / Categories */}
      {employee.categories?.length > 0 && (
        <Card className="p-5 space-y-2">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Assigned Skills & Categories</h2>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {employee.categories.map((cat, i) => (
              <span key={i} className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                {cat}
              </span>
            ))}
          </div>
        </Card>
      )}

      {/* Recent 7 Reports Timeline */}
      <Card className="p-5">
        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Past 7 Work Reports</h2>
        {last7.length === 0 ? (
          <EmptyState icon={CalendarDays} title="No reports on file" />
        ) : (
          <div className="space-y-4">
            {last7.map((r) => (
              <ReportDetailCard key={r.id} report={r} employeeName={employee.name} />
            ))}
          </div>
        )}
      </Card>

      {isEditing && (
        <EmployeeFormModal
          initial={employee}
          onSave={(updated) => {
            onSave(updated);
            setIsEditing(false);
            showToast(`${updated.name} updated successfully!`);
          }}
          onClose={() => setIsEditing(false)}
        />
      )}
    </div>
  );
}

function AdminEmployees({ employees, reports, onOpen, onSave, onDelete }) {
  const { showToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const today = todayISO();
  const submittedIds = new Set(reports.filter((r) => r.date === today).map((r) => r.employeeId));

  const handleEdit = (e, emp) => {
    e.stopPropagation();
    setEditingEmployee(emp);
    setModalOpen(true);
  };

  const handleDelete = (e, emp) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to remove ${emp.name} from the team directory?`)) {
      onDelete(emp.id);
      showToast(`${emp.name} removed from team.`);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Team Members</h1>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-500 font-medium">
            Manage your organization's team directory, login PIN credentials, roles, and skills.
          </p>
        </div>
        <button
          onClick={() => {
            setEditingEmployee(null);
            setModalOpen(true);
          }}
          className={btnPrimary}
        >
          <Plus className="h-4 w-4" /> Add Team Member
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {employees.map((e) => {
          const empReports = reports.filter((r) => r.employeeId === e.id);
          const submittedToday = submittedIds.has(e.id);
          return (
            <Card
              key={e.id}
              onClick={() => onOpen(e.id)}
              className="p-5 hover:border-indigo-300 hover:shadow-card-hover transition-all cursor-pointer group flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-base font-bold text-white bg-gradient-to-tr ${e.avatarColor || "from-indigo-500 to-violet-500"} shadow-md`}>
                    {e.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                      {e.name}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">{e.role}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-mono text-slate-600">
                        PIN: {e.pin}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {empReports.length} reports logged
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <StatusPill status={submittedToday ? "Submitted" : "Missing"} />
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(evt) => handleEdit(evt, e)}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-all font-semibold border border-transparent hover:border-indigo-200"
                    title="Edit Team Member"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={(evt) => handleDelete(evt, e)}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-all font-semibold border border-transparent hover:border-rose-200"
                    title="Remove Team Member"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
                <span className="text-xs font-bold text-indigo-600 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  View Detail <ChevronRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Card>
          );
        })}
      </div>

      {modalOpen && (
        <EmployeeFormModal
          initial={editingEmployee}
          onSave={(empData) => {
            onSave(empData);
            setModalOpen(false);
            showToast(editingEmployee ? `${empData.name} updated!` : `${empData.name} added to team!`);
          }}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Admin: Task Management                                                  */
/* ---------------------------------------------------------------------- */

function TaskFormModal({ employees, projects, initial, onSave, onClose }) {
  const [title, setTitle] = useState(initial?.title || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [assignedTo, setAssignedTo] = useState(initial?.assignedTo || employees[0]?.id || "");
  const [priority, setPriority] = useState(initial?.priority || "Medium");
  const [dueDate, setDueDate] = useState(initial?.dueDate || todayISO());
  const [status, setStatus] = useState(initial?.status || "Todo");
  const [projectId, setProjectId] = useState(initial?.projectId || projects[0]?.id || "");

  const save = () => {
    if (!title.trim()) return;
    onSave({
      id: initial?.id || uid("task"),
      title,
      description,
      assignedTo,
      priority,
      dueDate,
      status,
      projectId,
      createdAt: initial?.createdAt || new Date().toISOString(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <Card className="w-full max-w-lg overflow-hidden shadow-modal rounded-3xl">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div className="flex items-center gap-2">
            <FolderKanban className="h-4 w-4 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">{initial ? "Edit Task" : "Create New Task"}</h2>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-5 sm:p-6 max-h-[75vh] overflow-y-auto">
          <Field label="Task Title" required>
            <input
              className={inputCls}
              placeholder="e.g. Audit mobile checkout crash on Android"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
          </Field>

          <Field label="Description">
            <textarea
              className={inputCls}
              rows={3}
              placeholder="Additional details, scope, or URLs..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Assign To">
              <select className={inputCls} value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>{e.name} ({e.role.split(" ")[0]})</option>
                ))}
              </select>
            </Field>

            <Field label="Priority">
              <select className={inputCls} value={priority} onChange={(e) => setPriority(e.target.value)}>
                {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Due Date">
              <input type="date" className={inputCls} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </Field>

            <Field label="Status">
              <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value)}>
                {ASSIGNED_TASK_STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
          </div>

          <Field label="Project / Category">
            <select className={inputCls} value={projectId} onChange={(e) => setProjectId(e.target.value)}>
              <option value="">No Project (General)</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </Field>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-100 p-4 sm:p-5 bg-slate-50/50">
          <button onClick={onClose} className={btnSecondary}>Cancel</button>
          <button onClick={save} disabled={!title.trim()} className={btnPrimary}>
            {initial ? "Save Changes" : "Create & Assign Task"}
          </button>
        </div>
      </Card>
    </div>
  );
}

function AdminTasks({ employees, tasks, projects, onSave, onDelete }) {
  const { showToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [search, setSearch] = useState("");

  const empName = (id) => employees.find((e) => e.id === id)?.name || "—";
  const projectName = (id) => projects.find((p) => p.id === id)?.name || "General";

  const filtered = tasks
    .filter((t) => (statusFilter === "all" ? true : t.status === statusFilter))
    .filter((t) => (assigneeFilter === "all" ? true : t.assignedTo === assigneeFilter))
    .filter((t) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return t.title.toLowerCase().includes(q) || (t.description || "").toLowerCase().includes(q);
    });

  const handleDelete = async (id) => {
    if (confirm("Are you sure you want to delete this task?")) {
      await onDelete(id);
      showToast("Task deleted");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Task Manager</h1>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-500 font-medium">
            Assign deliverables to team members and track execution in real time.
          </p>
        </div>
        <button
          onClick={() => { setEditing(null); setModalOpen(true); }}
          className={btnPrimary}
        >
          <Plus className="h-4 w-4" /> Create New Task
        </button>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              className={`${inputCls} pl-10 text-xs`}
              placeholder="Search by task title or keywords..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex gap-2">
            <select
              className={`${inputCls} w-auto text-xs font-semibold`}
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
            >
              <option value="all">All Assignees</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>{e.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-100">
          {["all", ...ASSIGNED_TASK_STATUSES].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                statusFilter === s
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {s === "all" ? "All Statuses" : s}
            </button>
          ))}
        </div>
      </Card>

      {/* Tasks List */}
      {filtered.length === 0 ? (
        <Card className="p-6">
          <EmptyState
            icon={FolderKanban}
            title="No tasks match these filters"
            body="Try resetting the filters or create a new task."
            action={
              <button onClick={() => { setEditing(null); setModalOpen(true); }} className={btnPrimary}>
                <Plus className="h-4 w-4" /> Create Task
              </button>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-3">
          {filtered.map((t) => (
            <Card key={t.id} className="p-4 sm:p-5 hover:border-slate-300 transition-all">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <PriorityTag priority={t.priority} />
                    <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-md">
                      {projectName(t.projectId)}
                    </span>
                    <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                      👤 {empName(t.assignedTo)}
                    </span>
                    {t.dueDate && (
                      <span className="text-xs text-slate-400 font-medium">
                        Due {fmtDate(t.dueDate)}
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{t.title}</h3>
                  {t.description && <p className="text-xs text-slate-500 leading-relaxed">{t.description}</p>}
                </div>

                <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                  <StatusPill status={t.status} />
                  <button
                    onClick={() => { setEditing(t); setModalOpen(true); }}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                    title="Edit task"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(t.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                    title="Delete task"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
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
          onSave={async (t) => {
            await onSave(t);
            setModalOpen(false);
            showToast(editing ? "Task updated!" : "New task created & synced!");
          }}
        />
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Admin: Projects                                                         */
/* ---------------------------------------------------------------------- */

function AdminProjects({ projects, tasks, onSave, onDelete }) {
  const { showToast } = useToast();
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [niche, setNiche] = useState("");
  const [platform, setPlatform] = useState("");
  const [services, setServices] = useState("");
  const [notes, setNotes] = useState("");
  const [description, setDescription] = useState("");
  const [search, setSearch] = useState("");
  const [nicheFilter, setNicheFilter] = useState("all");

  const startNew = () => {
    setEditing("new");
    setName("");
    setUrl("");
    setNiche("");
    setPlatform("");
    setServices("");
    setNotes("");
    setDescription("");
  };

  const startEdit = (p) => {
    setEditing(p.id);
    setName(p.name || "");
    setUrl(p.url || "");
    setNiche(p.niche || "");
    setPlatform(p.platform || "");
    setServices(p.services || "");
    setNotes(p.notes || "");
    setDescription(p.description || "");
  };

  const save = async () => {
    if (!name.trim()) return;
    await onSave({
      id: editing === "new" ? uid("proj") : editing,
      name,
      url,
      niche,
      platform,
      services,
      notes,
      description
    });
    setEditing(null);
    showToast(editing === "new" ? "Project created!" : "Project updated!");
  };

  const handleDelete = async (id) => {
    if (confirm("Delete this project?")) {
      await onDelete(id);
      showToast("Project deleted");
    }
  };

  const niches = useMemo(() => {
    const set = new Set(projects.map((p) => p.niche).filter(Boolean));
    return ["all", ...Array.from(set)];
  }, [projects]);

  const filtered = projects
    .filter((p) => (nicheFilter === "all" ? true : p.niche === nicheFilter))
    .filter((p) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        (p.name || "").toLowerCase().includes(q) ||
        (p.url || "").toLowerCase().includes(q) ||
        (p.niche || "").toLowerCase().includes(q) ||
        (p.platform || "").toLowerCase().includes(q) ||
        (p.services || "").toLowerCase().includes(q) ||
        (p.notes || "").toLowerCase().includes(q)
      );
    });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Projects & Client Sites</h1>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-500 font-medium">
            Directory of all {projects.length} client websites, platforms, niche categories, and routine services.
          </p>
        </div>
        <button onClick={startNew} className={btnPrimary}>
          <Plus className="h-4 w-4" /> New Project
        </button>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-4 space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              className={`${inputCls} pl-10 text-xs`}
              placeholder="Search by client name, URL, niche, or platform..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="w-full sm:w-auto">
            <select
              className={`${inputCls} text-xs font-semibold`}
              value={nicheFilter}
              onChange={(e) => setNicheFilter(e.target.value)}
            >
              <option value="all">All Niches ({projects.length})</option>
              {niches.filter((n) => n !== "all").map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {editing && (
        <Card className="p-5 sm:p-6 space-y-4 border-indigo-200 bg-indigo-50/20">
          <h2 className="text-sm font-bold text-indigo-950 uppercase tracking-wider">
            {editing === "new" ? "Add New Project / Client Website" : "Edit Project Details"}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Client / Project Name" required>
              <input className={inputCls} placeholder="e.g. Infique Classes" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
            </Field>
            <Field label="Website URL">
              <input className={inputCls} placeholder="e.g. infiqueclasses.com" value={url} onChange={(e) => setUrl(e.target.value)} />
            </Field>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Niche / Industry">
              <input className={inputCls} placeholder="e.g. Education / Coaching" value={niche} onChange={(e) => setNiche(e.target.value)} />
            </Field>
            <Field label="Platform / Tech Stack">
              <input className={inputCls} placeholder="e.g. Next.js, WordPress, Shopify, React App" value={platform} onChange={(e) => setPlatform(e.target.value)} />
            </Field>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Services Provided">
              <input className={inputCls} placeholder="e.g. SEO, Social, Video, Shoot" value={services} onChange={(e) => setServices(e.target.value)} />
            </Field>
            <Field label="Routine Schedule / Routine Notes">
              <input className={inputCls} placeholder="e.g. Every 5 days indexing · SEO report done" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </Field>
          </div>
          <Field label="Description / Scope">
            <textarea className={inputCls} rows={2} placeholder="Project objectives..." value={description} onChange={(e) => setDescription(e.target.value)} />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setEditing(null)} className={btnSecondary}>Cancel</button>
            <button onClick={save} disabled={!name.trim()} className={btnPrimary}>Save Project</button>
          </div>
        </Card>
      )}

      {/* Projects Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((p) => {
          const projectTasks = tasks.filter((t) => t.projectId === p.id);
          const completedCount = projectTasks.filter((t) => t.status === "Completed").length;
          const progress = projectTasks.length ? Math.round((completedCount / projectTasks.length) * 100) : 0;

          return (
            <Card key={p.id} className="p-4 sm:p-5 flex flex-col justify-between hover:border-indigo-300 transition-all">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 font-bold mt-0.5">
                      <Layers className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">{p.name}</h3>
                      {p.url && (
                        <a
                          href={`https://${p.url.replace(/^https?:\/\//, "")}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-indigo-600 font-semibold hover:underline mt-0.5 truncate max-w-[200px]"
                        >
                          {p.url} <ExternalLink className="h-3 w-3 shrink-0" />
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button onClick={() => startEdit(p)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600">
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => handleDelete(p.id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Metadata Badges */}
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {p.niche && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                      {p.niche}
                    </span>
                  )}
                  {p.platform && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                      {p.platform}
                    </span>
                  )}
                </div>

                {p.services && (
                  <div className="mt-2 text-xs text-slate-600">
                    <span className="font-bold text-slate-700">Services: </span>
                    <span>{p.services}</span>
                  </div>
                )}

                {p.notes && (
                  <div className="mt-2 rounded-lg bg-slate-50 border border-slate-100 p-2 text-[11px] font-medium text-slate-600 leading-relaxed">
                    📌 {p.notes}
                  </div>
                )}

                {p.description && !p.notes && (
                  <p className="mt-2 text-xs text-slate-500 leading-relaxed line-clamp-2">{p.description}</p>
                )}
              </div>

              {/* Progress Bar & Task Count */}
              <div className="mt-4 pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                  <span className="text-slate-500">Tasks</span>
                  <span className="text-indigo-600 font-bold">
                    {projectTasks.length > 0 ? `${progress}% (${completedCount}/${projectTasks.length})` : "0 tasks assigned"}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-indigo-600 transition-all duration-300"
                    style={{ width: `${projectTasks.length > 0 ? progress : 0}%` }}
                  />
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
/* Admin: Report History (Filterable + CSV Export)                         */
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
        (r.workPlanned || "").toLowerCase().includes(q) ||
        (r.pendingWork || "").toLowerCase().includes(q) ||
        (r.blockers || "").toLowerCase().includes(q) ||
        (r.tasks || []).some((t) => t.title.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Company Report History</h1>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-500 font-medium">
            Search, inspect, and export all submitted daily work logs.
          </p>
        </div>
        <button onClick={() => onExport(filtered)} className={btnPrimary}>
          <Download className="h-4 w-4" /> Export Filtered CSV
        </button>
      </div>

      {/* Filter Toolbar */}
      <Card className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <select
          className={`${inputCls} text-xs font-semibold`}
          value={empFilter}
          onChange={(e) => setEmpFilter(e.target.value)}
        >
          <option value="all">All Team Members</option>
          {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
        </select>

        <input
          type="date"
          className={`${inputCls} text-xs font-semibold`}
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
        />

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            className={`${inputCls} pl-10 text-xs`}
            placeholder="Search keywords..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </Card>

      {/* Reports List */}
      {filtered.length === 0 ? (
        <Card className="p-6">
          <EmptyState icon={Search} title="No reports found matching your criteria" body="Try resetting your employee, date, or search filter." />
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((r) => {
            const isOpen = openId === r.id;
            return (
              <Card key={r.id} className="overflow-hidden">
                <div
                  onClick={() => setOpenId(isOpen ? null : r.id)}
                  className="flex items-center justify-between p-4 sm:p-5 cursor-pointer hover:bg-slate-50/80 transition-colors"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 font-bold">
                      <CalendarDays className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">{empName(r.employeeId)}</div>
                      <div className="text-xs text-slate-500 font-medium">
                        {fmtDate(r.date)} · {r.tasks?.length || 0} tasks · {r.workingHours}h spent
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <StatusPill status="Submitted" />
                    <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                  </div>
                </div>

                {isOpen && (
                  <div className="border-t border-slate-100 p-4 sm:p-5">
                    <ReportDetailCard report={r} employeeName={empName(r.employeeId)} />
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Admin: Weekly Report                                                    */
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

  const teamTotals = rows.reduce(
    (acc, r) => ({
      completed: acc.completed + r.completed,
      pending: acc.pending + r.pending,
      blocked: acc.blocked + r.blocked,
      hours: acc.hours + r.hours,
    }),
    { completed: 0, pending: 0, blocked: 0, hours: 0 }
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Weekly Management Summary</h1>
        <p className="mt-0.5 text-xs sm:text-sm text-slate-500 font-medium">
          {fmtDate(weekDates[0])} — {fmtDate(weekDates[6])} · Weekly Rollup
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        <StatCard label="Team Tasks Done" value={teamTotals.completed} tone="emerald" icon={CheckCircle2} />
        <StatCard label="Team Tasks Pending" value={teamTotals.pending} tone="amber" icon={Clock} />
        <StatCard label="Team Blockers" value={teamTotals.blocked} tone={teamTotals.blocked ? "rose" : "slate"} icon={AlertTriangle} />
        <StatCard label="Total Hours This Week" value={`${teamTotals.hours}h`} tone="indigo" icon={Activity} />
      </div>

      <div className="space-y-4">
        {rows.map((r) => (
          <Card key={r.emp.id} className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white bg-gradient-to-tr ${r.emp.avatarColor || "from-indigo-500 to-violet-500"}`}>
                  {r.emp.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">{r.emp.name}</h3>
                  <p className="text-xs text-slate-400 font-medium">{r.emp.role}</p>
                </div>
              </div>
              <div className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                {r.submitted}/7 reports submitted · {r.hours}h logged
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div className="rounded-xl bg-slate-50 p-3 text-center border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Completed</span>
                <span className="text-lg font-bold text-emerald-600">{r.completed}</span>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 text-center border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Pending</span>
                <span className="text-lg font-bold text-amber-600">{r.pending}</span>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 text-center border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Blocked</span>
                <span className="text-lg font-bold text-rose-600">{r.blocked}</span>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 text-center border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Hours</span>
                <span className="text-lg font-bold text-slate-900">{r.hours}h</span>
              </div>
            </div>

            <div className="grid gap-3 text-xs sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50/60 p-3 border border-slate-100">
                <span className="font-bold text-slate-700 block mb-1.5">Major Work Completed</span>
                {r.majorCompleted.length ? (
                  <ul className="space-y-1 list-disc list-inside text-slate-600">
                    {r.majorCompleted.map((t, i) => <li key={i}>{t}</li>)}
                  </ul>
                ) : (
                  <span className="text-slate-400">None logged this week</span>
                )}
              </div>

              <div className="rounded-xl bg-slate-50/60 p-3 border border-slate-100">
                <span className="font-bold text-slate-700 block mb-1.5">Major Pending Work</span>
                {r.majorPending.length ? (
                  <ul className="space-y-1 list-disc list-inside text-slate-600">
                    {r.majorPending.map((t, i) => <li key={i}>{t}</li>)}
                  </ul>
                ) : (
                  <span className="text-slate-400">None logged</span>
                )}
              </div>

              <div className="rounded-xl bg-slate-50/60 p-3 border border-slate-100">
                <span className="font-bold text-slate-700 block mb-1.5">Reported Blockers</span>
                {r.majorBlockers.length ? (
                  <ul className="space-y-1 list-disc list-inside text-rose-600 font-medium">
                    {r.majorBlockers.map((t, i) => <li key={i}>{t}</li>)}
                  </ul>
                ) : (
                  <span className="text-emerald-600 font-medium">No blockers</span>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Admin: Settings                                                         */
/* ---------------------------------------------------------------------- */

function AdminSettings({ settings, onSave }) {
  const { showToast } = useToast();
  const [deadline, setDeadline] = useState(settings.reportDeadline || "18:30");
  const [message, setMessage] = useState(settings.reminderMessage || "");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    await onSave({ reportDeadline: deadline, reminderMessage: message });
    setSaving(false);
    showToast("Settings updated & saved to cloud!");
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">System Settings</h1>
        <p className="mt-0.5 text-xs sm:text-sm text-slate-500 font-medium">
          Configure submission deadlines, automated reminder texts, and database status.
        </p>
      </div>

      <Card className="p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2.5 text-sm font-bold text-slate-900 uppercase tracking-wider">
          <Bell className="h-4 w-4 text-indigo-600" />
          <span>Daily Report Deadlines & Reminders</span>
        </div>

        <Field label="Daily Submission Deadline" hint="The cut-off time for daily reporting (e.g. 18:30 = 6:30 PM).">
          <input
            type="time"
            className={inputCls}
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
          />
        </Field>

        <Field label="Default Reminder Message" hint="Used in automated alerts or WhatsApp/Slack notifications.">
          <textarea
            className={inputCls}
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </Field>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <button
            onClick={save}
            disabled={saving}
            className={btnPrimary}
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            Save Settings
          </button>
        </div>
      </Card>

      <Card className="p-5 sm:p-6 space-y-3 bg-slate-900 text-white border-0">
        <div className="flex items-center gap-2.5 text-sm font-bold text-white">
          <ShieldCheck className="h-5 w-5 text-emerald-400" />
          <span>Firebase Cloud Database Active</span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          Your system is backed by Google Firebase Cloud Firestore (`dailytaskmanagment-7ef10`).
          All daily reports, assigned tasks, project records, and settings sync instantly across all devices.
        </p>
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* CSV export helper                                                       */
/* ---------------------------------------------------------------------- */

function exportReportsCSV(reports, employees) {
  const empName = (id) => employees.find((e) => e.id === id)?.name || id;
  const header = ["Date", "Employee", "Hours", "Tasks Completed", "Tasks Pending", "Blocked", "Pending Work", "Blockers", "Waiting For", "Tomorrow Plan"];
  const rows = reports.map((r) => [
    r.date,
    empName(r.employeeId),
    r.workingHours,
    (r.tasks || []).filter((t) => t.status === "Completed").length,
    (r.tasks || []).filter((t) => t.status !== "Completed" && t.status !== "Blocked").length,
    (r.tasks || []).filter((t) => t.status === "Blocked").length,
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
  a.download = `company-daily-reports-${todayISO()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/* ---------------------------------------------------------------------- */
/* Root App Component                                                      */
/* ---------------------------------------------------------------------- */

export default function App() {
  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState(SEED_EMPLOYEES);
  const [reports, setReports] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState(SEED_PROJECTS);
  const [settings, setSettings] = useState({
    reportDeadline: "18:30",
    reminderMessage: "Your daily work report has not been submitted. Please submit it before the reporting deadline."
  });

  const [session, setSession] = useState(null);
  const [view, setView] = useState("dashboard");
  const [openEmployeeId, setOpenEmployeeId] = useState(null);

  useEffect(() => {
    let unsubs = [];
    (async () => {
      let [emp, rep, tsk, proj, set] = await Promise.all([
        storageGet("employees", SEED_EMPLOYEES),
        storageGet("daily_reports", null),
        storageGet("tasks", null),
        storageGet("projects", SEED_PROJECTS),
        storageGet("settings", null),
      ]);

      // Ensure all seed employees (e.g. Shivam) exist in state & database
      if (Array.isArray(emp)) {
        let updated = false;
        const empMap = new Map(emp.map((e) => [e.id, e]));
        SEED_EMPLOYEES.forEach((se) => {
          if (!empMap.has(se.id)) {
            emp.push(se);
            updated = true;
          } else {
            // Update role/categories if seed was modified
            const existing = empMap.get(se.id);
            if (existing.role !== se.role) {
              existing.role = se.role;
              existing.categories = se.categories;
              updated = true;
            }
          }
        });
        if (updated) {
          await storageSet("employees", emp);
        }
      } else {
        emp = SEED_EMPLOYEES;
        await storageSet("employees", emp);
      }

      // Ensure all seed projects exist in state & database
      if (Array.isArray(proj)) {
        let projUpdated = false;
        const projMap = new Map(proj.map((p) => [p.id, p]));
        SEED_PROJECTS.forEach((sp) => {
          if (!projMap.has(sp.id)) {
            proj.push(sp);
            projUpdated = true;
          } else {
            const existing = projMap.get(sp.id);
            if (sp.notes !== existing.notes || sp.url !== existing.url || sp.services !== existing.services) {
              Object.assign(existing, sp);
              projUpdated = true;
            }
          }
        });
        if (projUpdated) {
          await storageSet("projects", proj);
        }
      } else {
        proj = SEED_PROJECTS;
        await storageSet("projects", proj);
      }

      setEmployees(emp);
      setProjects(proj);
      if (set) setSettings(set);

      if (rep === null || rep.length < 4) {
        const y = new Date();
        y.setDate(y.getDate() - 1);
        const yISO = y.toISOString().slice(0, 10);
        const demoReports = [
          {
            id: uid("rep"),
            employeeId: "deepesh",
            date: yISO,
            workingHours: 8.5,
            workPlanned: "Complete routine 5-day Search Console indexing, Boon Doors bigrock migration & Pandit Crane call tracking ticket.",
            tasks: [
              { id: uid("t"), title: "5-Day SEO Indexing for JEC, Agrasen, Purewood, Sandcolour & Infique", description: "Checked Google Search Console URL inspection, submitted newly created blogs for indexing.", status: "Completed", priority: "High", timeSpent: 3.5, category: "SEO" },
              { id: uid("t"), title: "Pandit Crane Google Ads real-time call tracking verification", description: "Raised tracking ticket; confirmed real-time call routing works with 12-24h event lag.", status: "Completed", priority: "High", timeSpent: 2, category: "Analytics" },
              { id: uid("t"), title: "Boon Doors & Purewood CRM plugin updates coordination", description: "Coordinated with Jitesh & Aryan for WordPress reCAPTCHA and CRM lead fields.", status: "Completed", priority: "Medium", timeSpent: 3, category: "Website Maintenance" },
            ],
            linkedTaskIds: [],
            pendingWork: "Boon Doors nameserver migration status check with BigRock.",
            blockers: "",
            waitingFor: { type: "Nothing — not blocked", customText: "" },
            tomorrowPlan: "Check indexing statuses across all 21 client domains and verify Chisel Drop product SEO.",
            notes: "All client SEO and project handovers on schedule.",
            attachmentNote: "",
            submittedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: uid("rep"),
            employeeId: "shivam",
            date: yISO,
            workingHours: 8.5,
            workPlanned: "Architecture review for Medical 365 React Native mobile app & Dockerized deployment pipeline.",
            tasks: [
              { id: uid("t"), title: "Code review & architecture setup for Medical 365 React Native App", description: "Reviewed repository HMS-REACT-NATIVE-APP PRs from Aryan & Manish.", status: "Completed", priority: "High", timeSpent: 4, category: "Architecture & Code Review" },
              { id: uid("t"), title: "MongoDB cluster stability & Docker LibreOffice PDF configuration", description: "Verified Linux Render server Docker setup for MS Word to PDF consent generation.", status: "Completed", priority: "High", timeSpent: 3, category: "Team Leadership" },
              { id: uid("t"), title: "Team sync & technical backlog grooming with Pawan Sir", description: "Aligned priorities for offline access, AI keys, and Kindle Womb Next.js site.", status: "Completed", priority: "High", timeSpent: 1.5, category: "Sprint Planning" },
            ],
            linkedTaskIds: [],
            pendingWork: "Finalize AI Voice Assistant prepaid billing and token usage limits.",
            blockers: "",
            waitingFor: { type: "Nothing — not blocked", customText: "" },
            tomorrowPlan: "Lead morning sync, assist Aryan with mobile app Doctor UI and review Manish's offline service worker.",
            notes: "Technical sprint proceeding smoothly with Docker and React Native.",
            attachmentNote: "",
            submittedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: uid("rep"),
            employeeId: "manish",
            date: yISO,
            workingHours: 8,
            workPlanned: "Medical 365 offline access caching, AI Gemini 3.6 Flash assistant & IAPL weapons catalog.",
            tasks: [
              { id: uid("t"), title: "Implemented offline access system for Medical 365", description: "Configured offline service worker and cached patient records for offline clinic visits.", status: "Completed", priority: "High", timeSpent: 4, category: "React Native" },
              { id: uid("t"), title: "AI Voice Assistant & Gemini 3.6 Flash clinical report integration", description: "Connected Gemini 3.6 Flash API for real-time report summaries ($0.075/1M tokens).", status: "In Progress", priority: "High", timeSpent: 3, category: "API Integration" },
              { id: uid("t"), title: "Reviewed Imperial Armoury / IAPL weapons documentation", description: "Checked DSR-1 Sniper Rifle and Viper specification PDFs for upcoming catalog pages.", status: "Completed", priority: "Medium", timeSpent: 1, category: "UI Development" },
            ],
            linkedTaskIds: [],
            pendingWork: "AI Voice assistant prepaid API card configuration.",
            blockers: "Need active Google AI Studio paid tier billing key for continuous production load.",
            waitingFor: { type: "Manager", customText: "Pawan Sir card details for AI prepaid billing" },
            tomorrowPlan: "Complete AI voice assistant integration and integrate DSR-1 Sniper Rifle assets.",
            notes: "Offline mode and Gemini AI integration working properly in staging.",
            attachmentNote: "",
            submittedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: uid("rep"),
            employeeId: "aryan",
            date: yISO,
            workingHours: 8,
            workPlanned: "Medical 365 React Native Mobile App UI, Kindle Womb website & Boon Doors plugin.",
            tasks: [
              { id: uid("t"), title: "Fixed Boon Doors & Purewood Smart Forms reCAPTCHA & Country Code", description: "Configured spam filters and country code dropdown on WordPress lead forms.", status: "Completed", priority: "High", timeSpent: 2.5, category: "Bug Fix" },
              { id: uid("t"), title: "Medical 365 Mobile App - Hospital Admin & Doctor UI polish", description: "Fixed mobile responsive views, token handling, and Redux store state in React Native APK.", status: "In Progress", priority: "High", timeSpent: 4, category: "React Native" },
              { id: uid("t"), title: "Kindle Womb IVF Next.js Website SEO & UI refinement", description: "Refactored high-converting appointment booking sections and responsive layout.", status: "In Progress", priority: "Medium", timeSpent: 1.5, category: "UI Development" },
            ],
            linkedTaskIds: [],
            pendingWork: "Complete Doctor dashboard UI on iOS and Android APK.",
            blockers: "",
            waitingFor: { type: "Nothing — not blocked", customText: "" },
            tomorrowPlan: "Finish Medical 365 mobile app UI polish and submit APK build for review.",
            notes: "APK build generated and tested on Android emulator.",
            attachmentNote: "",
            submittedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: uid("rep"),
            employeeId: "tushar",
            date: yISO,
            workingHours: 7.5,
            workPlanned: "Finalize Medical 365 presentation deck, Chisel Drop jewelry catalog & SEO audit.",
            tasks: [
              { id: uid("t"), title: "Prepared Medical 365 Final Pitch Presentation (Medical365 final ppt.pptx)", description: "Created complete deck with module workflows, AI features, pricing plans, and client ROI.", status: "Completed", priority: "High", timeSpent: 4, category: "Reporting" },
              { id: uid("t"), title: "Chisel Drop Earrings & Rings product editing & Shopify uploads", description: "Edited high-res jewelry images, updated descriptions, and uploaded 20+ products.", status: "Completed", priority: "Medium", timeSpent: 2.5, category: "SEO Data" },
              { id: uid("t"), title: "Daily keyword tracking & competitor rankings for JEC & Agrasen", description: "Monitored admission queries and engineering course keyword rankings.", status: "Completed", priority: "Medium", timeSpent: 1, category: "Keyword Research" },
            ],
            linkedTaskIds: [],
            pendingWork: "Final review feedback on PPT from Pawan Sir.",
            blockers: "",
            waitingFor: { type: "Approval", customText: "Pawan Sir PPT review" },
            tomorrowPlan: "Incorporate changes in Medical 365 PPT and continue Shopify jewelry listings.",
            notes: "PPT submitted to management for final client pitch.",
            attachmentNote: "",
            submittedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }
        ];
        setReports(demoReports);
        await storageSet("daily_reports", demoReports);
      } else {
        setReports(rep);
      }

      if (tsk === null || tsk.length < 5) {
        const demoTasks = [
          { id: uid("task"), title: "Medical 365 React Native Mobile App UI & Doctor Dashboard polish", description: "Polish Hospital Admin and Doctor screens in React Native app (HMS-REACT-NATIVE-APP).", assignedTo: "aryan", priority: "High", dueDate: todayISO(), status: "In Progress", projectId: "proj-medical365-app", createdAt: new Date().toISOString() },
          { id: uid("task"), title: "Kindle Womb IVF Next.js Website SEO & UI updates", description: "Enhance Next.js web portal ranking and responsive UI.", assignedTo: "aryan", priority: "Medium", dueDate: todayISO(), status: "Todo", projectId: "proj-kindle-womb", createdAt: new Date().toISOString() },
          { id: uid("task"), title: "Medical 365 AI Voice Assistant & Gemini 3.6 Flash integration", description: "Integrate AI clinical report summarization and voice queries with Gemini 3.6 Flash.", assignedTo: "manish", priority: "High", dueDate: todayISO(), status: "In Progress", projectId: "proj-medical365", createdAt: new Date().toISOString() },
          { id: uid("task"), title: "Imperial Armoury / IAPL DSR-1 Sniper Rifle product catalog assets", description: "Build high-res tactical weapons catalog showcasing DSR-1 Sniper and Viper.", assignedTo: "manish", priority: "Medium", dueDate: todayISO(), status: "Todo", projectId: "proj-imperial-armoury", createdAt: new Date().toISOString() },
          { id: uid("task"), title: "Daily 5-Day Search Console indexing for all 21 client domains", description: "Perform routine Google Search Console inspection and indexing for JEC, Agrasen, Purewood, etc.", assignedTo: "deepesh", priority: "High", dueDate: todayISO(), status: "In Progress", projectId: "proj-infique", createdAt: new Date().toISOString() },
          { id: uid("task"), title: "Pandit Crane Google Ads real-time call tracking analytics ticket", description: "Track real-time phone calls and verify 12-24h event conversion sync.", assignedTo: "deepesh", priority: "High", dueDate: todayISO(), status: "In Progress", projectId: "proj-pandit-crane", createdAt: new Date().toISOString() },
          { id: uid("task"), title: "Architecture review & code review for Medical 365 React Native App", description: "Review code PRs, state management, and Docker deployment pipelines.", assignedTo: "shivam", priority: "High", dueDate: todayISO(), status: "In Progress", projectId: "proj-medical365-app", createdAt: new Date().toISOString() },
          { id: uid("task"), title: "Medical 365 Final Pitch Presentation PPTX Review & edits", description: "Incorporate management feedback on Medical365 final ppt.pptx deck.", assignedTo: "tushar", priority: "High", dueDate: todayISO(), status: "Completed", projectId: "proj-medical365", createdAt: new Date().toISOString() },
          { id: uid("task"), title: "Chisel Drop Earring & Ring product editing & Shopify uploads", description: "Process high-resolution jewelry photos and optimize Shopify product titles.", assignedTo: "tushar", priority: "Medium", dueDate: todayISO(), status: "Completed", projectId: "proj-chisel-drop", createdAt: new Date().toISOString() }
        ];
        setTasks(demoTasks);
        await storageSet("tasks", demoTasks);
      } else {
        setTasks(tsk);
      }

      if (!set) {
        await storageSet("settings", {
          reportDeadline: "18:30",
          reminderMessage: "Your daily work report has not been submitted. Please submit it before the reporting deadline."
        });
      }

      setLoading(false);

      // Real-time Firestore Subscriptions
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

  const currentEmployee = useMemo(() => employees.find((e) => e.id === session?.employeeId) || employees[0], [employees, session]);

  const saveEmployee = useCallback(async (employee) => {
    const exists = employees.some((e) => e.id === employee.id);
    const next = exists ? employees.map((e) => (e.id === employee.id ? employee : e)) : [...employees, employee];
    setEmployees(next);
    await storageSet("employees", next);
  }, [employees]);

  const deleteEmployee = useCallback(async (id) => {
    const next = employees.filter((e) => e.id !== id);
    setEmployees(next);
    await storageSet("employees", next);
  }, [employees]);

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
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 text-white gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 shadow-xl shadow-indigo-500/25">
          <ClipboardList className="h-6 w-6 text-white animate-pulse" />
        </div>
        <div className="text-sm font-semibold text-slate-300">Loading Work Console...</div>
      </div>
    );
  }

  const handleLogin = (sess) => {
    setSession(sess);
    setView(sess.role === "admin" ? "admin-dashboard" : "dashboard");
    setOpenEmployeeId(null);
  };

  const handleLogout = () => {
    setSession(null);
    setView("dashboard");
    setOpenEmployeeId(null);
  };

  if (!session) {
    return <LoginScreen employees={employees} onLogin={handleLogin} />;
  }

  let content;
  if (session.role === "employee") {
    if (view === "report") content = <DailyReportForm employee={currentEmployee} reports={reports} assignedTasks={tasks} onSave={saveReport} setView={setView} />;
    else if (view === "tasks") content = <MyTasks employee={currentEmployee} tasks={tasks} onUpdateTask={saveTask} projects={projects} />;
    else if (view === "history") content = <MyReportHistory employee={currentEmployee} reports={reports} />;
    else content = <EmployeeDashboard employee={currentEmployee} reports={reports} tasks={tasks} setView={setView} />;
  } else {
    if (view === "admin-employees") content = <AdminEmployees employees={employees} reports={reports} onOpen={(id) => { setOpenEmployeeId(id); setView("admin-employee-detail"); }} onSave={saveEmployee} onDelete={deleteEmployee} />;
    else if (view === "admin-employee-detail") content = <AdminEmployeeDetail employee={employees.find((e) => e.id === openEmployeeId)} reports={reports} tasks={tasks} onSave={saveEmployee} onDelete={deleteEmployee} onBack={() => setView("admin-employees")} />;
    else if (view === "admin-tasks") content = <AdminTasks employees={employees} tasks={tasks} projects={projects} onSave={saveTask} onDelete={deleteTask} />;
    else if (view === "admin-projects") content = <AdminProjects projects={projects} tasks={tasks} onSave={saveProject} onDelete={deleteProject} />;
    else if (view === "admin-history") content = <AdminReportHistory employees={employees} reports={reports} onExport={(r) => exportReportsCSV(r, employees)} />;
    else if (view === "admin-weekly") content = <AdminWeeklyReport employees={employees} reports={reports} />;
    else if (view === "admin-settings") content = <AdminSettings settings={settings} onSave={saveSettings} />;
    else content = <AdminDashboard employees={employees} reports={reports} tasks={tasks} setView={setView} openEmployee={(id) => { setOpenEmployeeId(id); setView("admin-employee-detail"); }} />;
  }

  return (
    <ToastProvider>
      <Shell
        session={session}
        currentEmployee={currentEmployee}
        view={view}
        setView={(v) => { setView(v); if (v !== "admin-employee-detail") setOpenEmployeeId(null); }}
        onLogout={handleLogout}
        missingCount={missingCount}
      >
        {content}
      </Shell>
    </ToastProvider>
  );
}

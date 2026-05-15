/*
 * ORIGINAL MONOLITHIC FILE — COMMENTED OUT AFTER REFACTOR
 * All code has been split into src/ modules. See src/App.jsx as entry point.
 * This file is kept for reference only.
 */

/*
import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import {
  fetchUsers, loginByEmail, addUser, updateUserRole, deleteUser,
  fetchPods, addPod, deletePod,
  fetchStatuses, addStatusDb, updateStatusDb, deleteStatusDb,
  fetchSprints, addSprintDb, setActiveSprintDb, deleteSprintDb,
  fetchTasks, addTaskDb, updateTaskDb, deleteTaskDb,
  addTaskHistory, fetchTaskHistory,
  fetchMerchants, addMerchant, updateMerchantPhase, deleteMerchant,
  fetchDsmEntries, upsertDsmEntry, deleteDsmEntry, bulkUpsertDsmEntries,
  fetchNotifications, createNotification, createNotifications,
  markNotificationRead, markAllNotificationsRead,
  fetchChecklistTemplates, addChecklistTemplate, updateChecklistTemplate, deleteChecklistTemplate,
  fetchChecklistRuns, createChecklistRun, updateChecklistRun, deleteChecklistRun,
  fetchChecklistItems, createChecklistItemsFromTemplates, updateChecklistItem, bulkUpdateChecklistItems,
} from "./src/db";
import {
  Search,
  Plus,
  X,
  ChevronDown,
  ChevronRight,
  Filter,
  MoreVertical,
  Trash2,
  Settings,
  BarChart3,
  ListTodo,
  Users,
  Calendar,
  Clock,
  AlertCircle,
  Check,
  ExternalLink,
  LogOut,
  Mail,
  ArrowUpRight,
  Layers,
  Activity,
  ShieldCheck,
  Zap,
  ChevronLeft,
  Pencil,
  Eye,
  EyeOff,
  CircleDot,
  Sparkles,
  History,
  PanelRight,
  Inbox,
  TrendingUp,
  CalendarClock,
  PauseCircle,
  ClipboardList,
  Store,
  Upload,
  AtSign,
  CalendarDays,
  FileText,
  Grid3X3,
  PlusCircle,
  LayoutGrid,
  Target,
  Copy,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  XCircle,
  MinusCircle,
  AlertTriangle,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

/* =============================================================================
 *  QA GOAL TRACKER — frontend prototype
 *  Stateless prototype: refreshing the page restores seed data.
 *  Backend, persistence, and live presence are intentionally stubbed.
 * ============================================================================= */

/* ------------------------------ SEED DATA ---------------------------------- */

const _now = Date.now();
const daysAgo = (n) => new Date(_now - n * 24 * 60 * 60 * 1000).toISOString();

const SEED_LEADS = [
  { email: "priya.lead@company.com", name: "Priya" },
  { email: "naman.lead@company.com", name: "Naman" },
];

const SEED_MEMBERS = [
  { email: "shahik@company.com", name: "Shahik" },
  { email: "umang@company.com", name: "Umang" },
  { email: "ujjwal@company.com", name: "Ujjwal" },
  { email: "bhumi@company.com", name: "Bhumi" },
  { email: "vaibhav@company.com", name: "Vaibhav" },
  { email: "nikhil@company.com", name: "Nikhil" },
];

const SEED_PODS = [
  "FE core & editor",
  "Merchant Onboarding",
  "BE - Core & editor",
  "App ecosystem",
  "Merchant Service",
];

const MERCHANT_PHASES = ["Discovery", "Development", "QA", "UAT", "Staging", "Live", "Maintenance"];

const PHASE_COLORS = {
  Discovery:   { bg: "#F3E8FF", fg: "#6B21A8" },
  Development: { bg: "#DBEAFE", fg: "#1E40AF" },
  QA:          { bg: "#FEF3C7", fg: "#92400E" },
  UAT:         { bg: "#FED7AA", fg: "#9A3412" },
  Staging:     { bg: "#E0F2FE", fg: "#0C4A6E" },
  Live:        { bg: "#D1FAE5", fg: "#065F46" },
  Maintenance: { bg: "#F3F4F6", fg: "#374151" },
};

const SEED_STATUSES = [
  { id: "st1", name: "Testing not started", bg: "#FEF3C7", fg: "#92400E", isDone: false },
  { id: "st2", name: "In progress R1",      bg: "#DBEAFE", fg: "#1E40AF", isDone: false },
  { id: "st3", name: "In progress R2",      bg: "#EDE9FE", fg: "#5B21B6", isDone: false },
  { id: "st4", name: "QA Sign off",         bg: "#F5D0FE", fg: "#86198F", isDone: false },
  { id: "st5", name: "Prod Sanity",         bg: "#FED7AA", fg: "#9A3412", isDone: false },
  { id: "st6", name: "Live",                bg: "#D1FAE5", fg: "#065F46", isDone: true  },
];

const SEED_SPRINTS = [
  { id: "sp1", label: "27 Apr – 1 May",  startDate: "2026-04-27", endDate: "2026-05-01", active: true  },
  { id: "sp2", label: "20 Apr – 26 Apr", startDate: "2026-04-20", endDate: "2026-04-26", active: false },
];

const SEED_TASKS = [
  {
    id: "t1", sprintId: "sp1", pod: "FE core & editor",
    owners: ["shahik@company.com"],
    jira: ["NSJ-1167"], efforts: "4 hrs",
    statusId: "st1",
    remarks: "Received testcases from @Lakshya Wadhwa. Will review today and prepare a query sheet for clarifications.",
    priority: "medium", eta: "2026-05-01", developer: "Sandeep", clarity: "medium",
    createdAt: daysAgo(2), updatedAt: daysAgo(0.4), createdBy: "priya.lead@company.com",
  },
  {
    id: "t2", sprintId: "sp1", pod: "Merchant Onboarding",
    owners: ["shahik@company.com", "umang@company.com"],
    jira: [], efforts: "—",
    statusId: "st4",
    remarks: "Meta Pixel OS App — Except initiate checkout, add payment info and purchase due to checkout issue in Momsco. Add to cart is not working. Page view and view content is working fine.\n\nTest on sandbox.",
    priority: "high", eta: "2026-04-30", developer: "Anuj Gautam", clarity: "high",
    createdAt: daysAgo(3), updatedAt: daysAgo(0.2), createdBy: "priya.lead@company.com",
  },
  {
    id: "t3", sprintId: "sp1", pod: "BE - Core & editor",
    owners: ["ujjwal@company.com"],
    jira: ["INFN-1593"], efforts: "6 hrs",
    statusId: "st2",
    remarks: "Not picked, shared the testcase sheet with developer (@Anuj Gautam) first to execute it before the QA cycle.\nReceived in QA.",
    priority: "medium", eta: "2026-04-30", developer: "Anuj Gautam", clarity: "low",
    createdAt: daysAgo(4), updatedAt: daysAgo(3.2), createdBy: "naman.lead@company.com",
  },
  {
    id: "t4", sprintId: "sp1", pod: "BE - Core & editor",
    owners: ["umang@company.com"],
    jira: ["INFN-1062"], efforts: "3 hrs",
    statusId: "st6",
    remarks: "Pushed live this morning. Monitoring for the next 24 hrs.",
    priority: "low", eta: "2026-04-29", developer: "Rohit", clarity: "high",
    createdAt: daysAgo(5), updatedAt: daysAgo(0.8), createdBy: "priya.lead@company.com",
  },
  {
    id: "t5", sprintId: "sp1", pod: "App ecosystem",
    owners: ["bhumi@company.com"],
    jira: ["NSJ-529"], efforts: "5 hrs",
    statusId: "st3",
    remarks: "FBT update.\nTotal — 21 cases\nReopened — 9\nQA Sign off — 8\nTBD — 4 (Naman/Priya comment needed)",
    priority: "high", eta: "2026-04-30", developer: "Karan", clarity: "medium",
    createdAt: daysAgo(3), updatedAt: daysAgo(0.1), createdBy: "priya.lead@company.com",
  },
  {
    id: "t6", sprintId: "sp1", pod: "FE core & editor",
    owners: ["vaibhav@company.com"],
    jira: ["NSJ-1170", "NSJ-1172"], efforts: "free text — half day",
    statusId: "st5",
    remarks: 'Signed off in QA env, will check on prod.\n"Visual Editor — Not Signed Off"\n@Sandeep Yadav fix this bugs on P\n— push to live\nPlixkids new UI sign off',
    priority: "high", eta: "2026-04-30", developer: "Sandeep", clarity: "medium",
    createdAt: daysAgo(2), updatedAt: daysAgo(0.6), createdBy: "naman.lead@company.com",
  },
  {
    id: "t7", sprintId: "sp1", pod: "Merchant Service",
    owners: ["nikhil@company.com"],
    jira: ["NSJ-1308", "NSJ-1309", "NSJ-1311", "NSJ-1312"], efforts: "8 hrs",
    statusId: "st6",
    remarks: "We are monitoring it.",
    priority: "medium", eta: "2026-04-29", developer: "Manish", clarity: "high",
    createdAt: daysAgo(4), updatedAt: daysAgo(0.5), createdBy: "priya.lead@company.com",
  },
  {
    id: "t8", sprintId: "sp1", pod: "App ecosystem",
    owners: ["bhumi@company.com"],
    jira: ["NSJ-602"], efforts: "—",
    statusId: "st1",
    remarks: "Waiting for build from dev.",
    priority: "low", eta: "2026-05-01", developer: "Karan", clarity: "low",
    createdAt: daysAgo(3), updatedAt: daysAgo(2.6), createdBy: "naman.lead@company.com",
  },
  {
    id: "t9", sprintId: "sp1", pod: "FE core & editor",
    owners: ["vaibhav@company.com", "shahik@company.com"],
    jira: ["NSJ-1180"], efforts: "5 story points",
    statusId: "st2",
    remarks: "Splitting test cases between us. Vaibhav — checkout flow, Shahik — UI states.",
    priority: "medium", eta: "2026-04-30", developer: "Sandeep", clarity: "high",
    createdAt: daysAgo(2), updatedAt: daysAgo(0.3), createdBy: "priya.lead@company.com",
  },
  {
    id: "t10", sprintId: "sp2", pod: "BE - Core & editor",
    owners: ["ujjwal@company.com"],
    jira: ["INFN-1610"], efforts: "4 hrs",
    statusId: "st6",
    remarks: "Closed last sprint, monitoring.",
    priority: "medium", eta: "2026-04-26", developer: "Rohit", clarity: "high",
    createdAt: daysAgo(9), updatedAt: daysAgo(4), createdBy: "priya.lead@company.com",
  },
  {
    id: "t11", sprintId: "sp1", pod: "Merchant Service",
    owners: ["nikhil@company.com"],
    jira: ["NSJ-1320"], efforts: "3 story points",
    statusId: "st3",
    remarks: "Round 2 in progress. 3 bugs filed, 1 critical.",
    priority: "high", eta: "2026-04-30", developer: "Manish", clarity: "medium",
    createdAt: daysAgo(2), updatedAt: daysAgo(0.7), createdBy: "naman.lead@company.com",
  },
  {
    id: "t12", sprintId: "sp2", pod: "BE - Core & editor",
    owners: ["umang@company.com"],
    jira: ["INFN-1620"], efforts: "2 hrs",
    statusId: "st6",
    remarks: "Live since last week.",
    priority: "low", eta: "2026-04-25", developer: "Rohit", clarity: "high",
    createdAt: daysAgo(10), updatedAt: daysAgo(5), createdBy: "priya.lead@company.com",
  },
  {
    id: "t13", sprintId: "sp2", pod: "App ecosystem",
    owners: ["bhumi@company.com"],
    jira: ["NSJ-540"], efforts: "5 hrs",
    statusId: "st4",
    remarks: "Sign-off pending one final review.",
    priority: "medium", eta: "2026-04-26", developer: "Karan", clarity: "high",
    createdAt: daysAgo(8), updatedAt: daysAgo(3), createdBy: "naman.lead@company.com",
  },
  {
    id: "t14", sprintId: "sp1", pod: "App ecosystem",
    owners: ["priya.lead@company.com"],
    jira: ["NSJ-1500"], efforts: "free text — depends on feedback",
    statusId: "st2",
    remarks: "Self-assigned. Walking through the new dashboard with the team.",
    priority: "medium", eta: "2026-05-01", developer: "Karan", clarity: "medium",
    createdAt: daysAgo(2), updatedAt: daysAgo(0.5), createdBy: "priya.lead@company.com",
  },
];

/* ------------------------------ HELPERS ------------------------------------ */

const STALE_DAYS = 2;
const UPCOMING_DAYS = 3;

const PRIORITY = {
  low:    { label: "Low",    bg: "#ECFDF5", fg: "#065F46", dot: "#10B981" },
  medium: { label: "Med",    bg: "#FEF3C7", fg: "#92400E", dot: "#F59E0B" },
  high:   { label: "High",   bg: "#FEE2E2", fg: "#991B1B", dot: "#EF4444" },
};

const CLARITY = {
  low:    { label: "Low",    bg: "#FEF2F2", fg: "#991B1B" },
  medium: { label: "Medium", bg: "#FEFCE8", fg: "#854D0E" },
  high:   { label: "High",   bg: "#F0FDF4", fg: "#166534" },
};

const initialsOf = (name = "") =>
  name.trim().split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase();

const colorFromString = (s) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  const palette = [
    ["#EEF2FF", "#3730A3"], ["#FEF3C7", "#92400E"], ["#ECFDF5", "#065F46"],
    ["#FCE7F3", "#9D174D"], ["#E0F2FE", "#0C4A6E"], ["#F3E8FF", "#6B21A8"],
    ["#FFE4E6", "#9F1239"], ["#FEF2F2", "#7C2D12"],
  ];
  return palette[Math.abs(h) % palette.length];
};

const fmtDate = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

const fmtRelative = (iso) => {
  if (!iso) return "—";
  const diff = (Date.now() - new Date(iso).getTime()) / (1000 * 60 * 60);
  if (diff < 1) return "just now";
  if (diff < 24) return `${Math.floor(diff)}h ago`;
  const d = Math.floor(diff / 24);
  if (d === 1) return "yesterday";
  if (d < 7) return `${d}d ago`;
  return fmtDate(iso);
};

const isStale = (task, statuses) => {
  const st = statuses.find((s) => s.id === task.statusId);
  if (st?.isDone) return false;
  const hours = (Date.now() - new Date(task.updatedAt).getTime()) / (1000 * 60 * 60);
  return hours > STALE_DAYS * 24;
};

const isUpcoming = (task) => {
  if (!task.eta) return false;
  const days = (new Date(task.eta).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
  return days >= 0 && days <= UPCOMING_DAYS;
};

const parseJiraId = (s) => {
  if (!s) return "";
  const m = String(s).match(/[A-Z]+-\d+/);
  return m ? m[0] : s;
};

const jiraUrl = (id) => `https://prima.atlassian.net/browse/${id}`;

/* ------------------------------ ATOMIC UI ---------------------------------- */

const Avatar = ({ name, size = 28, ring = false }) => {
  const [bg, fg] = colorFromString(name || "?");
  return (
    <div
      className={`inline-flex items-center justify-center rounded-full font-semibold ${ring ? "ring-2 ring-white" : ""}`}
      style={{
        width: size, height: size, background: bg, color: fg,
        fontSize: Math.max(10, size * 0.42), fontFamily: "Geist, sans-serif",
        letterSpacing: "0.02em",
      }}
      title={name}
    >
      {initialsOf(name)}
    </div>
  );
};

const AvatarStack = ({ names, size = 26 }) => (
  <div className="flex -space-x-2">
    {names.map((n, i) => (
      <Avatar key={i} name={n} size={size} ring />
    ))}
  </div>
);

const Pill = ({ children, bg, fg, className = "", style = {} }) => (
  <span
    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${className}`}
    style={{ background: bg, color: fg, ...style }}
  >
    {children}
  </span>
);

const PriorityChip = ({ value }) => {
  const p = PRIORITY[value] || PRIORITY.medium;
  return (
    <Pill bg={p.bg} fg={p.fg}>
      <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ background: p.dot }} />
      {p.label}
    </Pill>
  );
};

const ClarityChip = ({ value }) => {
  const c = CLARITY[value] || CLARITY.medium;
  return <Pill bg={c.bg} fg={c.fg}>{c.label}</Pill>;
};

const StatusBadge = ({ status, onClick, editable }) => {
  if (!status) return null;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!editable}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11.5px] font-medium transition ${
        editable ? "hover:brightness-95 cursor-pointer" : "cursor-default"
      }`}
      style={{ background: status.bg, color: status.fg }}
    >
      {status.name}
      {editable && <ChevronDown size={12} />}
    </button>
  );
};

/* ------------------------------ DROPDOWN ----------------------------------- */

const useClickOutside = (ref, handler) => {
  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) handler();
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [ref, handler]);
};

const Dropdown = ({ trigger, children, align = "left" }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useClickOutside(ref, () => setOpen(false));
  return (
    <div className="relative" ref={ref}>
      <div onClick={() => setOpen((v) => !v)}>{trigger}</div>
      {open && (
        <div
          className={`absolute z-30 mt-2 min-w-[180px] rounded-xl border bg-white shadow-lg overflow-hidden ${
            align === "right" ? "right-0" : "left-0"
          }`}
          style={{ borderColor: "#E8E2D5" }}
        >
          <div onClick={() => setTimeout(() => setOpen(false), 0)}>{children}</div>
        </div>
      )}
    </div>
  );
};

/* ------------------------------ MODAL/SHEET -------------------------------- */

const ModalShell = ({ open, onClose, children, side = "right", maxWidth = "max-w-xl" }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" onClick={onClose} />
      <div
        className={`absolute bg-[var(--surface)] shadow-2xl flex flex-col
          ${side === "right" ? "right-0 top-0 h-full w-full sm:max-w-xl" : ""}
          ${side === "center" ? `left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-2xl ${maxWidth} w-[95%] max-h-[90vh]` : ""}
          ${side === "bottom" ? "left-0 right-0 bottom-0 rounded-t-2xl max-h-[90vh]" : ""}
        `}
        style={{ borderLeft: side === "right" ? "1px solid var(--line)" : "none" }}
      >
        {children}
      </div>
    </div>
  );
};

/* ------------------------------ LOGIN -------------------------------------- */

const LoginScreen = ({ leads, members, onLogin }) => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const [loading, setLoading] = useState(false);

  const tryLogin = async (val) => {
    const v = val.trim().toLowerCase();
    if (!v) return setError("Enter your email to continue.");
    setLoading(true);
    try {
      const user = await loginByEmail(v);
      if (user) return onLogin(user);
      setError("Email not registered. Ask your lead to add you.");
    } catch {
      setError("Connection error. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-5 py-10" style={{ background: "var(--bg)" }}>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-6 px-3 py-1 rounded-full border" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <Sparkles size={13} style={{ color: "var(--accent)" }} />
            <span className="text-[11px] tracking-widest font-medium" style={{ color: "var(--ink-2)" }}>
              FOR QA &amp; SDET TEAMS
            </span>
          </div>
          <h1 className="font-display text-5xl sm:text-6xl leading-[1.05] tracking-tight" style={{ color: "var(--ink)" }}>
            <em className="italic font-normal">Goal</em><br />
            Tracker
          </h1>
          <p className="mt-4 text-sm font-body" style={{ color: "var(--ink-2)" }}>
            Allocations, statuses and analytics — in one place.
          </p>
        </div>

        <div className="rounded-2xl border p-5 sm:p-6" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
          <label className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--ink-2)" }}>
            Sign in with email
          </label>
          <form
            onSubmit={(e) => { e.preventDefault(); tryLogin(email); }}
            className="mt-2 flex items-stretch gap-2"
          >
            <div className="flex-1 flex items-center gap-2 px-3 rounded-xl border focus-within:border-[var(--accent)] transition" style={{ borderColor: "var(--line-2)", background: "var(--surface-2)" }}>
              <Mail size={15} style={{ color: "var(--muted)" }} />
              <input
                type="email"
                autoFocus
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(""); }}
                placeholder="you@company.com"
                className="flex-1 bg-transparent py-3 text-sm outline-none font-body"
                style={{ color: "var(--ink)" }}
              />
            </div>
            <button
              type="submit"
              className="px-4 rounded-xl text-white text-sm font-medium font-body inline-flex items-center gap-1.5 transition hover:brightness-110"
              style={{ background: "var(--accent)" }}
            >
              Enter <ArrowUpRight size={15} />
            </button>
          </form>
          {error && (
            <div className="mt-3 text-xs flex items-center gap-1.5" style={{ color: "var(--danger)" }}>
              <AlertCircle size={13} /> {error}
            </div>
          )}

          <div className="mt-6">
            <div className="text-[11px] uppercase tracking-widest font-semibold mb-2" style={{ color: "var(--ink-2)" }}>
              Quick sign in <span className="font-normal opacity-70">(demo)</span>
            </div>
            <div className="space-y-3">
              <div>
                <div className="text-[10.5px] mb-1.5" style={{ color: "var(--muted)" }}>LEADS</div>
                <div className="flex flex-wrap gap-1.5">
                  {leads.map((l) => (
                    <button
                      key={l.email}
                      onClick={() => tryLogin(l.email)}
                      className="text-xs px-2.5 py-1.5 rounded-lg border inline-flex items-center gap-2 hover:border-[var(--accent)] transition"
                      style={{ borderColor: "var(--line-2)", color: "var(--ink)", background: "var(--surface-2)" }}
                    >
                      <Avatar name={l.name} size={18} />
                      {l.name}
                      <ShieldCheck size={11} style={{ color: "var(--accent)" }} />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-[10.5px] mb-1.5" style={{ color: "var(--muted)" }}>MEMBERS</div>
                <div className="flex flex-wrap gap-1.5">
                  {members.map((m) => (
                    <button
                      key={m.email}
                      onClick={() => tryLogin(m.email)}
                      className="text-xs px-2.5 py-1.5 rounded-lg border inline-flex items-center gap-2 hover:border-[var(--accent)] transition"
                      style={{ borderColor: "var(--line-2)", color: "var(--ink)", background: "var(--surface-2)" }}
                    >
                      <Avatar name={m.name} size={18} />
                      {m.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-5 text-center text-[11px]" style={{ color: "var(--muted)" }}>
          Connected to Supabase
        </p>
      </div>
    </div>
  );
};

/* ------------------------------ TOP BAR ------------------------------------ */

const TopBar = ({
  user, sprints, currentSprintId, onSprintChange, activeMembers,
  onLogout, onOpenMobileNav,
}) => {
  const sprint = sprints.find((s) => s.id === currentSprintId);
  return (
    <header
      className="sticky top-0 z-20 border-b"
      style={{ background: "var(--surface)", borderColor: "var(--line)" }}
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-14 flex items-center gap-3">
        <button
          className="lg:hidden -ml-1 p-1.5 rounded-md hover:bg-[var(--surface-2)]"
          onClick={onOpenMobileNav}
          aria-label="Menu"
        >
          <Layers size={18} style={{ color: "var(--ink)" }} />
        </button>

        <button onClick={onLogout} className="flex items-center gap-2 mr-2 cursor-pointer hover:opacity-80 transition" title="Back to login">
          <div className="w-7 h-7 rounded-md flex items-center justify-center" style={{ background: "var(--ink)" }}>
            <CircleDot size={14} color="#F7F4EE" />
          </div>
          <div className="leading-none hidden sm:block">
            <div className="font-display text-[17px] tracking-tight" style={{ color: "var(--ink)" }}>
              <em className="italic font-normal">Goal</em> Tracker
            </div>
          </div>
        </button>

        <div className="flex-1 flex justify-center sm:justify-start">
          <Dropdown
            trigger={
              <button className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-lg border hover:border-[var(--accent)] transition text-[13px] font-body"
                style={{ borderColor: "var(--line-2)", background: "var(--surface-2)", color: "var(--ink)" }}>
                <Calendar size={13} />
                <span className="font-medium">{sprint ? sprint.label : "No sprint"}</span>
                <ChevronDown size={13} />
              </button>
            }
          >
            <div className="py-1">
              {sprints.map((s) => (
                <button
                  key={s.id}
                  onClick={() => onSprintChange(s.id)}
                  className="w-full text-left px-3 py-2 hover:bg-[var(--surface-2)] flex items-center justify-between gap-3"
                >
                  <span className="text-sm" style={{ color: "var(--ink)" }}>{s.label}</span>
                  {s.id === currentSprintId && <Check size={14} style={{ color: "var(--accent)" }} />}
                </button>
              ))}
            </div>
          </Dropdown>
        </div>

        <div className="hidden sm:flex items-center gap-2 mr-2">
          <span className="text-[11px] font-medium tracking-wider uppercase" style={{ color: "var(--muted)" }}>
            Active
          </span>
          <div className="flex -space-x-1.5">
            {activeMembers.map((m) => (
              <div key={m.email} className="relative" title={`${m.name} · editing`}>
                <Avatar name={m.name} size={22} ring />
                <span className="absolute -right-0.5 -bottom-0.5 w-2 h-2 rounded-full ring-2 ring-white" style={{ background: "#10B981" }} />
              </div>
            ))}
          </div>
        </div>

        <Dropdown
          align="right"
          trigger={
            <button className="inline-flex items-center gap-2 pl-1 pr-2 py-1 rounded-full border hover:border-[var(--accent)] transition" style={{ borderColor: "var(--line-2)" }}>
              <Avatar name={user.name} size={24} />
              <span className="text-[13px] font-medium hidden sm:block" style={{ color: "var(--ink)" }}>{user.name}</span>
              {user.role === "admin" && <ShieldCheck size={12} style={{ color: "var(--accent)" }} />}
              <ChevronDown size={12} style={{ color: "var(--muted)" }} />
            </button>
          }
        >
          <div className="py-1 min-w-[200px]">
            <div className="px-3 py-2 border-b" style={{ borderColor: "var(--line)" }}>
              <div className="text-sm font-medium" style={{ color: "var(--ink)" }}>{user.name}</div>
              <div className="text-[11px]" style={{ color: "var(--muted)" }}>{user.email}</div>
              <div className="mt-1 inline-flex items-center gap-1 text-[10.5px] font-medium px-1.5 py-0.5 rounded"
                style={{ background: user.role === "admin" ? "#FFF1EA" : "#F0F0F0", color: user.role === "admin" ? "var(--accent)" : "var(--ink-2)" }}>
                {user.role === "admin" ? <ShieldCheck size={10} /> : <Users size={10} />}
                {user.role === "admin" ? "LEAD" : "MEMBER"}
              </div>
            </div>
            <button onClick={onLogout} className="w-full text-left px-3 py-2 hover:bg-[var(--surface-2)] flex items-center gap-2 text-sm" style={{ color: "var(--ink)" }}>
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </Dropdown>
      </div>
    </header>
  );
};

/* ------------------------------ DESKTOP SIDE NAV --------------------------- */

const SideNav = ({ view, onViewChange, isAdmin, counts }) => {
  const items = [
    { id: "tasks",     label: "Tasks",     icon: ListTodo,  count: counts.tasks },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "inbox",     label: "Inbox",     icon: Inbox,     badge: counts.unread },
    { id: "dsm",       label: "DSM",       icon: ClipboardList },
    { id: "sanity",    label: "Sanity",    icon: ShieldCheck },
    ...(isAdmin ? [{ id: "settings", label: "Settings", icon: Settings }] : []),
  ];
  return (
    <nav className="hidden lg:flex flex-col gap-1 w-56 shrink-0 pr-4">
      {items.map((it) => {
        const Icon = it.icon;
        const active = view === it.id;
        return (
          <button
            key={it.id}
            onClick={() => onViewChange(it.id)}
            className="flex items-center justify-between px-3 py-2 rounded-lg text-sm transition group"
            style={{
              background: active ? "var(--surface)" : "transparent",
              color: active ? "var(--ink)" : "var(--ink-2)",
              border: active ? "1px solid var(--line)" : "1px solid transparent",
              fontWeight: active ? 600 : 500,
            }}
          >
            <span className="flex items-center gap-2.5">
              <Icon size={16} style={{ color: active ? "var(--accent)" : "var(--muted)" }} />
              {it.label}
            </span>
            <span className="flex items-center gap-1.5">
              {it.count != null && (
                <span className="text-[10.5px] font-mono px-1.5 py-0.5 rounded" style={{ background: "var(--surface-2)", color: "var(--ink-2)" }}>
                  {it.count}
                </span>
              )}
              {it.badge > 0 && (
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full text-white" style={{ background: "var(--accent)" }}>
                  {it.badge > 99 ? "99+" : it.badge}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </nav>
  );
};

/* ------------------------------ BOTTOM NAV (mobile) ------------------------ */

const BottomNav = ({ view, onViewChange, isAdmin, unreadCount }) => {
  const items = [
    { id: "tasks",     label: "Tasks",     icon: ListTodo },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "inbox",     label: "Inbox",     icon: Inbox, badge: unreadCount },
    { id: "dsm",       label: "DSM",       icon: ClipboardList },
    { id: "sanity",    label: "Sanity",    icon: ShieldCheck },
    ...(isAdmin ? [{ id: "settings", label: "Settings", icon: Settings }] : []),
  ];
  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 z-20 border-t flex items-stretch"
      style={{ background: "var(--surface)", borderColor: "var(--line)", paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {items.map((it) => {
        const Icon = it.icon;
        const active = view === it.id;
        return (
          <button
            key={it.id}
            onClick={() => onViewChange(it.id)}
            className="flex-1 py-2.5 flex flex-col items-center gap-0.5 relative"
          >
            <div className="relative">
              <Icon size={18} style={{ color: active ? "var(--accent)" : "var(--muted)" }} />
              {it.badge > 0 && (
                <span className="absolute -top-1.5 -right-2.5 text-[8px] font-bold px-1 py-0.5 rounded-full text-white leading-none"
                  style={{ background: "var(--accent)", minWidth: 14, textAlign: "center" }}>
                  {it.badge > 9 ? "9+" : it.badge}
                </span>
              )}
            </div>
            <span className="text-[10.5px] font-medium" style={{ color: active ? "var(--ink)" : "var(--muted)" }}>
              {it.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};

/* ------------------------------ FILTER BAR --------------------------------- */

const FilterBar = ({
  query, setQuery, filters, setFilters, members, pods, statuses, isAdmin,
  showMyToggle, myOnly, setMyOnly, onAdd,
}) => {
  const toggle = (key, val) => {
    setFilters((f) => {
      const cur = new Set(f[key]);
      cur.has(val) ? cur.delete(val) : cur.add(val);
      return { ...f, [key]: [...cur] };
    });
  };
  const reset = () => setFilters({ pods: [], statuses: [], priorities: [], owners: [] });
  const activeCount = filters.pods.length + filters.statuses.length + filters.priorities.length + filters.owners.length;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex-1 min-w-[180px] flex items-center gap-2 px-3 rounded-lg border" style={{ borderColor: "var(--line-2)", background: "var(--surface)" }}>
        <Search size={14} style={{ color: "var(--muted)" }} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search Jira ID, remarks, owner…"
          className="flex-1 bg-transparent py-2 text-sm outline-none"
          style={{ color: "var(--ink)" }}
        />
        {query && (
          <button onClick={() => setQuery("")} className="text-[var(--muted)] hover:text-[var(--ink)]">
            <X size={14} />
          </button>
        )}
      </div>

      {showMyToggle && (
        <button
          onClick={() => setMyOnly((v) => !v)}
          className="px-3 py-2 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition"
          style={{
            borderColor: myOnly ? "var(--accent)" : "var(--line-2)",
            background: myOnly ? "var(--accent-soft)" : "var(--surface)",
            color: myOnly ? "var(--accent)" : "var(--ink-2)",
          }}
        >
          {myOnly ? <Eye size={13} /> : <EyeOff size={13} />}
          {myOnly ? "My tasks" : "All tasks"}
        </button>
      )}

      <Dropdown
        trigger={
          <button className="px-3 py-2 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5"
            style={{ borderColor: "var(--line-2)", background: "var(--surface)", color: "var(--ink-2)" }}>
            <Filter size={13} /> Filter
            {activeCount > 0 && (
              <span className="ml-1 text-[10px] px-1.5 py-0.5 rounded" style={{ background: "var(--accent)", color: "white" }}>{activeCount}</span>
            )}
          </button>
        }
      >
        <div className="w-[260px] max-h-[60vh] overflow-y-auto p-2">
          <div className="px-2 py-1 text-[10.5px] tracking-widest uppercase font-semibold" style={{ color: "var(--muted)" }}>Pod</div>
          {pods.map((p) => (
            <label key={p} className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-[var(--surface-2)] cursor-pointer text-sm">
              <input type="checkbox" checked={filters.pods.includes(p)} onChange={() => toggle("pods", p)} />
              <span style={{ color: "var(--ink)" }}>{p}</span>
            </label>
          ))}
          <div className="mt-2 px-2 py-1 text-[10.5px] tracking-widest uppercase font-semibold" style={{ color: "var(--muted)" }}>Status</div>
          {statuses.map((s) => (
            <label key={s.id} className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-[var(--surface-2)] cursor-pointer text-sm">
              <input type="checkbox" checked={filters.statuses.includes(s.id)} onChange={() => toggle("statuses", s.id)} />
              <span className="px-1.5 py-0.5 rounded text-[11px] font-medium" style={{ background: s.bg, color: s.fg }}>{s.name}</span>
            </label>
          ))}
          <div className="mt-2 px-2 py-1 text-[10.5px] tracking-widest uppercase font-semibold" style={{ color: "var(--muted)" }}>Priority</div>
          {Object.keys(PRIORITY).map((p) => (
            <label key={p} className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-[var(--surface-2)] cursor-pointer text-sm">
              <input type="checkbox" checked={filters.priorities.includes(p)} onChange={() => toggle("priorities", p)} />
              <PriorityChip value={p} />
            </label>
          ))}
          {isAdmin && (
            <>
              <div className="mt-2 px-2 py-1 text-[10.5px] tracking-widest uppercase font-semibold" style={{ color: "var(--muted)" }}>QA</div>
              {members.map((m) => (
                <label key={m.email} className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-[var(--surface-2)] cursor-pointer text-sm">
                  <input type="checkbox" checked={filters.owners.includes(m.email)} onChange={() => toggle("owners", m.email)} />
                  <Avatar name={m.name} size={18} />
                  <span style={{ color: "var(--ink)" }}>{m.name}</span>
                </label>
              ))}
            </>
          )}
          {activeCount > 0 && (
            <button onClick={reset} className="mt-2 w-full text-xs px-2 py-1.5 rounded hover:bg-[var(--surface-2)] text-left" style={{ color: "var(--accent)" }}>
              Clear filters
            </button>
          )}
        </div>
      </Dropdown>

      {isAdmin && (
        <button
          onClick={onAdd}
          className="ml-auto px-3 py-2 rounded-lg text-white text-xs font-medium inline-flex items-center gap-1.5 hover:brightness-110"
          style={{ background: "var(--accent)" }}
        >
          <Plus size={14} /> New task
        </button>
      )}
    </div>
  );
};

/* ------------------------------ TASK ROW (desktop) ------------------------- */

const TaskRow = ({ task, statuses, peopleByEmail, currentUser, isAdmin, onOpen, onChangeStatus }) => {
  const status = statuses.find((s) => s.id === task.statusId);
  const stale = isStale(task, statuses);
  const owners = task.owners.map((e) => peopleByEmail[e]?.name || e);
  const ownsThis = task.owners.includes(currentUser.email);
  const canEditStatus = ownsThis || isAdmin;

  const accent = ownsThis ? "var(--accent)" : "transparent";

  return (
    <tr
      onClick={() => onOpen(task)}
      className="cursor-pointer group transition"
      style={{ borderTop: "1px solid var(--line)" }}
    >
      <td className="pl-3 pr-2 py-3 align-top relative">
        <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full" style={{ background: accent }} />
        <div className="flex items-center gap-2">
          <span className="text-[10.5px] font-mono" style={{ color: "var(--muted)" }}>{task.id.toUpperCase()}</span>
        </div>
      </td>
      <td className="px-2 py-3 align-top">
        <div className="text-[12.5px] font-medium" style={{ color: "var(--ink)" }}>{task.pod}</div>
        {task.developer && <div className="text-[11px] mt-0.5" style={{ color: "var(--muted)" }}>dev · {task.developer}</div>}
      </td>
      <td className="px-2 py-3 align-top">
        <AvatarStack names={owners} size={22} />
      </td>
      <td className="px-2 py-3 align-top">
        {task.jira.length === 0 ? (
          <span className="text-xs" style={{ color: "var(--muted)" }}>—</span>
        ) : (
          <div className="flex flex-wrap gap-1">
            {task.jira.map((j) => (
              <a
                key={j}
                href={jiraUrl(parseJiraId(j))}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 text-[11px] px-1.5 py-0.5 rounded font-mono hover:underline"
                style={{ background: "var(--surface-2)", color: "var(--ink)" }}
              >
                {parseJiraId(j)}
                <ExternalLink size={10} style={{ color: "var(--muted)" }} />
              </a>
            ))}
          </div>
        )}
      </td>
      <td className="px-2 py-3 align-top" onClick={(e) => e.stopPropagation()}>
        {canEditStatus ? (
          <Dropdown
            trigger={<StatusBadge status={status} editable />}
          >
            <div className="py-1">
              {statuses.map((s) => (
                <button key={s.id} onClick={() => onChangeStatus(task, s.id)} className="w-full text-left px-2 py-1.5 hover:bg-[var(--surface-2)]">
                  <span className="px-1.5 py-0.5 rounded text-[11px] font-medium" style={{ background: s.bg, color: s.fg }}>{s.name}</span>
                </button>
              ))}
            </div>
          </Dropdown>
        ) : (
          <StatusBadge status={status} />
        )}
      </td>
      <td className="px-2 py-3 align-top"><PriorityChip value={task.priority} /></td>
      <td className="px-2 py-3 align-top text-[12.5px]" style={{ color: "var(--ink)" }}>{fmtDate(task.eta)}</td>
      <td className="px-2 py-3 align-top">
        <div className="flex items-center gap-1.5 text-[11.5px]" style={{ color: stale ? "var(--danger)" : "var(--muted)" }}>
          {stale && <AlertCircle size={12} />}
          {fmtRelative(task.updatedAt)}
        </div>
      </td>
      <td className="pr-3 pl-2 py-3 align-top">
        <ChevronRight size={14} style={{ color: "var(--muted)" }} className="opacity-0 group-hover:opacity-100 transition" />
      </td>
    </tr>
  );
};

/* ------------------------------ TASK CARD (mobile) ------------------------- */

const TaskCard = ({ task, statuses, peopleByEmail, currentUser, isAdmin, onOpen, onChangeStatus }) => {
  const status = statuses.find((s) => s.id === task.statusId);
  const stale = isStale(task, statuses);
  const owners = task.owners.map((e) => peopleByEmail[e]?.name || e);
  const ownsThis = task.owners.includes(currentUser.email);
  const canEditStatus = ownsThis || isAdmin;

  return (
    <div
      onClick={() => onOpen(task)}
      className="rounded-xl border p-3.5 active:scale-[0.99] transition relative"
      style={{ background: "var(--surface)", borderColor: "var(--line)" }}
    >
      {ownsThis && <span className="absolute left-0 top-3 bottom-3 w-[3px] rounded-r" style={{ background: "var(--accent)" }} />}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0">
          <div className="text-[11px] uppercase tracking-wider font-medium" style={{ color: "var(--muted)" }}>{task.pod}</div>
          <div className="mt-0.5 flex flex-wrap gap-1">
            {task.jira.length > 0 ? task.jira.map((j) => (
              <a key={j} href={jiraUrl(parseJiraId(j))} target="_blank" rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="text-[12px] px-1.5 py-0.5 rounded font-mono"
                style={{ background: "var(--surface-2)", color: "var(--ink)" }}>
                {parseJiraId(j)}
              </a>
            )) : <span className="text-[11px]" style={{ color: "var(--muted)" }}>No Jira</span>}
          </div>
        </div>
        <div onClick={(e) => e.stopPropagation()}>
          {canEditStatus ? (
            <Dropdown align="right" trigger={<StatusBadge status={status} editable />}>
              <div className="py-1">
                {statuses.map((s) => (
                  <button key={s.id} onClick={() => onChangeStatus(task, s.id)} className="w-full text-left px-2 py-1.5 hover:bg-[var(--surface-2)]">
                    <span className="px-1.5 py-0.5 rounded text-[11px] font-medium" style={{ background: s.bg, color: s.fg }}>{s.name}</span>
                  </button>
                ))}
              </div>
            </Dropdown>
          ) : <StatusBadge status={status} />}
        </div>
      </div>

      {task.remarks && (
        <p className="text-[12.5px] line-clamp-2 mb-2.5" style={{ color: "var(--ink-2)" }}>{task.remarks.split("\n")[0]}</p>
      )}

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <AvatarStack names={owners} size={20} />
          <PriorityChip value={task.priority} />
        </div>
        <div className="text-[10.5px] inline-flex items-center gap-1" style={{ color: stale ? "var(--danger)" : "var(--muted)" }}>
          {stale && <AlertCircle size={11} />}
          {fmtRelative(task.updatedAt)}
        </div>
      </div>
    </div>
  );
};

/* ------------------------------ TASK DETAIL PANEL -------------------------- */

const Field = ({ label, children }) => (
  <div className="grid grid-cols-[110px_1fr] gap-3 items-start py-2.5 border-b" style={{ borderColor: "var(--line)" }}>
    <div className="text-[11px] uppercase tracking-widest font-semibold pt-1" style={{ color: "var(--muted)" }}>{label}</div>
    <div className="text-sm" style={{ color: "var(--ink)" }}>{children}</div>
  </div>
);

const FIELD_LABELS = { statusId: "Status", pod: "Pod", owners: "Owners", jira: "Jira", priority: "Priority", eta: "ETA", efforts: "Efforts", developer: "Developer", clarity: "Clarity", remarks: "Remarks" };

const TaskDetailPanel = ({
  task, open, onClose, statuses, members, leads, pods, sprints,
  isAdmin, currentUser, onSave, onDelete,
}) => {
  const [draft, setDraft] = useState(task);
  const [history, setHistory] = useState([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => { setDraft(task); setHistory([]); setHistoryOpen(false); }, [task]);

  if (!task || !draft) return null;

  const allPeople = [...leads, ...members];
  const peopleByEmail = Object.fromEntries(allPeople.map((p) => [p.email, p]));
  const owns = task.owners.includes(currentUser.email);
  const canEditStatusRemarks = owns || isAdmin;
  const canEditAll = isAdmin;
  const status = statuses.find((s) => s.id === draft.statusId);
  const dirty = JSON.stringify(draft) !== JSON.stringify(task);

  const update = (patch) => setDraft((d) => ({ ...d, ...patch }));

  const toggleOwner = (email) => {
    setDraft((d) => {
      const has = d.owners.includes(email);
      return { ...d, owners: has ? d.owners.filter((e) => e !== email) : [...d.owners, email] };
    });
  };

  return (
    <ModalShell open={open} onClose={onClose} side="right">
      <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: "var(--line)" }}>
        <div className="flex items-center gap-2">
          <span className="text-[10.5px] font-mono px-1.5 py-0.5 rounded" style={{ background: "var(--surface-2)", color: "var(--ink-2)" }}>
            {task.id.toUpperCase()}
          </span>
          {status && (
            <span className="px-2 py-0.5 rounded text-[11px] font-medium" style={{ background: status.bg, color: status.fg }}>
              {status.name}
            </span>
          )}
          {!canEditStatusRemarks && (
            <span className="text-[10.5px] inline-flex items-center gap-1 px-1.5 py-0.5 rounded" style={{ background: "var(--surface-2)", color: "var(--muted)" }}>
              <Eye size={10} /> read-only
            </span>
          )}
        </div>
        <button onClick={onClose} className="p-1.5 rounded hover:bg-[var(--surface-2)]"><X size={16} /></button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-3">
        <h2 className="font-display text-2xl tracking-tight mb-3" style={{ color: "var(--ink)" }}>
          {task.pod}
          <span className="ml-2 font-body text-sm font-medium" style={{ color: "var(--muted)" }}>
            · {sprints.find((s) => s.id === task.sprintId)?.label}
          </span>
        </h2>

        <Field label="Status">
          {canEditStatusRemarks ? (
            <Dropdown trigger={<StatusBadge status={status} editable />}>
              <div className="py-1">
                {statuses.map((s) => (
                  <button key={s.id} onClick={() => update({ statusId: s.id })} className="w-full text-left px-2 py-1.5 hover:bg-[var(--surface-2)]">
                    <span className="px-1.5 py-0.5 rounded text-[11px] font-medium" style={{ background: s.bg, color: s.fg }}>{s.name}</span>
                  </button>
                ))}
              </div>
            </Dropdown>
          ) : <StatusBadge status={status} />}
        </Field>

        <Field label="Owners">
          {canEditAll ? (
            <Dropdown trigger={
              <button className="inline-flex items-center gap-2 px-2 py-1 rounded-md border text-xs hover:border-[var(--accent)]" style={{ borderColor: "var(--line-2)" }}>
                <AvatarStack names={draft.owners.map((e) => peopleByEmail[e]?.name || e)} size={20} />
                <ChevronDown size={12} />
              </button>
            }>
              <div className="py-1 min-w-[220px]">
                {allPeople.map((p) => {
                  const checked = draft.owners.includes(p.email);
                  return (
                    <label key={p.email} className="flex items-center gap-2 px-2 py-1.5 hover:bg-[var(--surface-2)] cursor-pointer text-sm">
                      <input type="checkbox" checked={checked} onChange={() => toggleOwner(p.email)} />
                      <Avatar name={p.name} size={18} />
                      <span style={{ color: "var(--ink)" }}>{p.name}</span>
                      {leads.find((l) => l.email === p.email) && <ShieldCheck size={11} style={{ color: "var(--accent)" }} />}
                    </label>
                  );
                })}
              </div>
            </Dropdown>
          ) : (
            <div className="flex items-center gap-2 flex-wrap">
              {draft.owners.map((e) => (
                <span key={e} className="inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded" style={{ background: "var(--surface-2)" }}>
                  <Avatar name={peopleByEmail[e]?.name || e} size={18} />
                  <span className="text-[12.5px]" style={{ color: "var(--ink)" }}>{peopleByEmail[e]?.name || e}</span>
                </span>
              ))}
            </div>
          )}
        </Field>

        <Field label="Pod">
          {canEditAll ? (
            <select value={draft.pod} onChange={(e) => update({ pod: e.target.value })} className="bg-transparent border rounded px-2 py-1 text-sm" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }}>
              {pods.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          ) : <span>{draft.pod}</span>}
        </Field>

        <Field label="Jira">
          {canEditAll ? (
            <input type="text" value={draft.jira.join(", ")} onChange={(e) => update({ jira: e.target.value.split(",").map((x) => parseJiraId(x.trim())).filter(Boolean) })}
              className="w-full bg-transparent border rounded px-2 py-1 text-sm" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }} placeholder="NSJ-123, INFN-456" />
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {draft.jira.length === 0 ? <span style={{ color: "var(--muted)" }}>—</span> :
                draft.jira.map((j) => (
                  <a key={j} href={jiraUrl(parseJiraId(j))} target="_blank" rel="noreferrer"
                    className="text-[12px] px-1.5 py-0.5 rounded font-mono inline-flex items-center gap-1 hover:underline"
                    style={{ background: "var(--surface-2)", color: "var(--ink)" }}>
                    {parseJiraId(j)} <ExternalLink size={10} />
                  </a>
                ))}
            </div>
          )}
        </Field>

        <Field label="Priority">
          {canEditAll ? (
            <select value={draft.priority} onChange={(e) => update({ priority: e.target.value })} className="bg-transparent border rounded px-2 py-1 text-sm" style={{ borderColor: "var(--line-2)" }}>
              {Object.keys(PRIORITY).map((p) => <option key={p} value={p}>{PRIORITY[p].label}</option>)}
            </select>
          ) : <PriorityChip value={draft.priority} />}
        </Field>

        <Field label="ETA">
          {canEditAll ? (
            <input type="date" value={draft.eta || ""} onChange={(e) => update({ eta: e.target.value })}
              className="bg-transparent border rounded px-2 py-1 text-sm" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }} />
          ) : <span>{fmtDate(draft.eta)}</span>}
        </Field>

        <Field label="Efforts">
          {canEditAll ? (
            <input type="text" value={draft.efforts} onChange={(e) => update({ efforts: e.target.value })}
              placeholder="hours, story points or free text"
              className="w-full bg-transparent border rounded px-2 py-1 text-sm" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }} />
          ) : <span>{draft.efforts || "—"}</span>}
        </Field>

        <Field label="Developer">
          {canEditAll ? (
            <input type="text" value={draft.developer} onChange={(e) => update({ developer: e.target.value })}
              className="w-full bg-transparent border rounded px-2 py-1 text-sm" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }} />
          ) : <span>{draft.developer || "—"}</span>}
        </Field>

        <Field label="Clarity">
          {canEditAll ? (
            <select value={draft.clarity} onChange={(e) => update({ clarity: e.target.value })} className="bg-transparent border rounded px-2 py-1 text-sm" style={{ borderColor: "var(--line-2)" }}>
              {Object.keys(CLARITY).map((c) => <option key={c} value={c}>{CLARITY[c].label}</option>)}
            </select>
          ) : <ClarityChip value={draft.clarity} />}
        </Field>

        <div className="pt-4">
          <div className="text-[11px] uppercase tracking-widest font-semibold mb-2" style={{ color: "var(--muted)" }}>Remarks</div>
          {canEditStatusRemarks ? (
            <textarea
              value={draft.remarks}
              onChange={(e) => update({ remarks: e.target.value })}
              rows={6}
              className="w-full bg-[var(--surface-2)] rounded-lg p-3 text-[13px] outline-none border focus:border-[var(--accent)] transition"
              style={{ borderColor: "var(--line-2)", color: "var(--ink)" }}
              placeholder="Status notes, blockers, next steps…"
            />
          ) : (
            <p className="whitespace-pre-wrap text-[13px] leading-relaxed" style={{ color: "var(--ink-2)" }}>{draft.remarks || "—"}</p>
          )}
        </div>

        <div className="mt-5 pt-4 border-t" style={{ borderColor: "var(--line)" }}>
          <div className="text-[11px] uppercase tracking-widest font-semibold mb-2" style={{ color: "var(--muted)" }}>Activity</div>
          <ul className="space-y-2 text-[12.5px]" style={{ color: "var(--ink-2)" }}>
            <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--accent)" }} /> Created · {fmtRelative(task.createdAt)} by {peopleByEmail[task.createdBy]?.name || task.createdBy}</li>
            <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--muted)" }} /> Last update · {fmtRelative(task.updatedAt)}{task.updatedBy ? ` by ${peopleByEmail[task.updatedBy]?.name || task.updatedBy}` : ""}</li>
          </ul>

          <button
            onClick={async () => {
              if (!historyOpen && history.length === 0) {
                setLoadingHistory(true);
                try {
                  const h = await fetchTaskHistory(task.id);
                  setHistory(h);
                } catch { /* ignore */ }
                setLoadingHistory(false);
              }
              setHistoryOpen((o) => !o);
            }}
            className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-medium px-2 py-1 rounded hover:bg-[var(--surface-2)] transition"
            style={{ color: "var(--accent)" }}
          >
            <History size={13} />
            {historyOpen ? "Hide history" : "View history"}
            {loadingHistory && <span className="ml-1 animate-pulse">…</span>}
          </button>

          {historyOpen && (
            <div className="mt-2 ml-1 border-l-2 pl-3 space-y-3" style={{ borderColor: "var(--line)" }}>
              {history.length === 0 && !loadingHistory && (
                <p className="text-[12px] py-1" style={{ color: "var(--muted)" }}>No changes recorded yet.</p>
              )}
              {history.map((h) => {
                const who = peopleByEmail[h.changed_by]?.name || h.changed_by;
                const label = FIELD_LABELS[h.field] || h.field;
                const displayVal = (field, val) => {
                  if (!val) return "—";
                  if (field === "statusId") { const s = statuses.find((st) => st.id === val); return s ? s.name : val; }
                  if (field === "owners") return val;
                  return val;
                };
                return (
                  <div key={h.id} className="text-[12px]" style={{ color: "var(--ink-2)" }}>
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <Avatar name={who} size={16} />
                      <span className="font-medium" style={{ color: "var(--ink)" }}>{who}</span>
                      <span style={{ color: "var(--muted)" }}>· {fmtRelative(h.created_at)}</span>
                    </div>
                    <div className="ml-[22px]">
                      Changed <span className="font-medium">{label}</span>
                      <span style={{ color: "var(--muted)" }}> from </span>
                      <span className="line-through opacity-60">{displayVal(h.field, h.old_value)}</span>
                      <span style={{ color: "var(--muted)" }}> → </span>
                      <span className="font-medium">{displayVal(h.field, h.new_value)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="px-5 py-3 border-t flex items-center justify-between gap-2" style={{ borderColor: "var(--line)", background: "var(--surface-2)" }}>
        <div className="text-[11px]" style={{ color: "var(--muted)" }}>
          {dirty ? "You have unsaved changes" : "All changes saved"}
        </div>
        <div className="flex items-center gap-2">
          {isAdmin && (
            <button onClick={() => { onDelete(task.id); onClose(); }} className="px-2.5 py-1.5 rounded-lg text-xs inline-flex items-center gap-1 hover:bg-white" style={{ color: "var(--danger)" }}>
              <Trash2 size={13} /> Delete
            </button>
          )}
          <button onClick={onClose} className="px-3 py-1.5 rounded-lg text-xs border" style={{ borderColor: "var(--line-2)", color: "var(--ink)", background: "white" }}>Cancel</button>
          <button
            disabled={!dirty}
            onClick={() => { onSave({ ...draft, updatedAt: new Date().toISOString() }); onClose(); }}
            className="px-3 py-1.5 rounded-lg text-xs text-white disabled:opacity-50 hover:brightness-110"
            style={{ background: "var(--accent)" }}
          >
            Save changes
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

/* ------------------------------ NEW TASK MODAL ----------------------------- */

const NewTaskModal = ({ open, onClose, onCreate, members, leads, pods, statuses, sprints, currentUser }) => {
  const [draft, setDraft] = useState({
    sprintId: sprints.find((s) => s.active)?.id || sprints[0]?.id,
    pod: pods[0],
    owners: [],
    jira: "",
    statusId: statuses[0]?.id,
    priority: "medium",
    eta: "",
    efforts: "",
    developer: "",
    clarity: "medium",
    remarks: "",
  });

  useEffect(() => {
    if (open) {
      setDraft({
        sprintId: sprints.find((s) => s.active)?.id || sprints[0]?.id,
        pod: pods[0],
        owners: [],
        jira: "",
        statusId: statuses[0]?.id,
        priority: "medium",
        eta: "",
        efforts: "",
        developer: "",
        clarity: "medium",
        remarks: "",
      });
    }
  }, [open, sprints, pods, statuses]);

  const allPeople = [...leads, ...members];
  const toggleOwner = (email) => {
    setDraft((d) => ({ ...d, owners: d.owners.includes(email) ? d.owners.filter((e) => e !== email) : [...d.owners, email] }));
  };

  const submit = () => {
    if (draft.owners.length === 0) return;
    const t = {
      ...draft,
      jira: draft.jira.split(",").map((s) => parseJiraId(s.trim())).filter(Boolean),
      createdBy: currentUser.email,
    };
    onCreate(t);
    onClose();
  };

  return (
    <ModalShell open={open} onClose={onClose} side="center" maxWidth="max-w-2xl">
      <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: "var(--line)" }}>
        <h3 className="font-display text-xl" style={{ color: "var(--ink)" }}>New task</h3>
        <button onClick={onClose}><X size={16} /></button>
      </div>

      <div className="p-5 overflow-y-auto grid sm:grid-cols-2 gap-4">
        <div>
          <label className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--muted)" }}>Sprint</label>
          <select value={draft.sprintId} onChange={(e) => setDraft({ ...draft, sprintId: e.target.value })} className="mt-1 w-full bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }}>
            {sprints.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--muted)" }}>Pod</label>
          <select value={draft.pod} onChange={(e) => setDraft({ ...draft, pod: e.target.value })} className="mt-1 w-full bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }}>
            {pods.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--muted)" }}>Owners (one or more)</label>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {allPeople.map((p) => {
              const on = draft.owners.includes(p.email);
              return (
                <button key={p.email} onClick={() => toggleOwner(p.email)}
                  className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border text-xs transition"
                  style={{ borderColor: on ? "var(--accent)" : "var(--line-2)", background: on ? "var(--accent-soft)" : "var(--surface)", color: on ? "var(--accent)" : "var(--ink)" }}>
                  <Avatar name={p.name} size={18} />
                  {p.name}
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--muted)" }}>Jira IDs</label>
          <input value={draft.jira} onChange={(e) => setDraft({ ...draft, jira: e.target.value })} placeholder="NSJ-123, INFN-456"
            className="mt-1 w-full bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }} />
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--muted)" }}>Status</label>
          <select value={draft.statusId} onChange={(e) => setDraft({ ...draft, statusId: e.target.value })} className="mt-1 w-full bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }}>
            {statuses.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--muted)" }}>Priority</label>
          <select value={draft.priority} onChange={(e) => setDraft({ ...draft, priority: e.target.value })} className="mt-1 w-full bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }}>
            {Object.keys(PRIORITY).map((p) => <option key={p} value={p}>{PRIORITY[p].label}</option>)}
          </select>
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--muted)" }}>ETA</label>
          <input type="date" value={draft.eta} onChange={(e) => setDraft({ ...draft, eta: e.target.value })}
            className="mt-1 w-full bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }} />
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--muted)" }}>Efforts</label>
          <input type="text" value={draft.efforts} onChange={(e) => setDraft({ ...draft, efforts: e.target.value })}
            placeholder="4 hrs / 5 sp / free text"
            className="mt-1 w-full bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }} />
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--muted)" }}>Developer</label>
          <input type="text" value={draft.developer} onChange={(e) => setDraft({ ...draft, developer: e.target.value })}
            className="mt-1 w-full bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }} />
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--muted)" }}>Clarity</label>
          <select value={draft.clarity} onChange={(e) => setDraft({ ...draft, clarity: e.target.value })} className="mt-1 w-full bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }}>
            {Object.keys(CLARITY).map((c) => <option key={c} value={c}>{CLARITY[c].label}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--muted)" }}>Remarks</label>
          <textarea rows={3} value={draft.remarks} onChange={(e) => setDraft({ ...draft, remarks: e.target.value })}
            className="mt-1 w-full bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }} />
        </div>
      </div>

      <div className="px-5 py-3 border-t flex items-center justify-end gap-2" style={{ borderColor: "var(--line)" }}>
        <button onClick={onClose} className="px-3 py-1.5 rounded-lg text-xs border" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }}>Cancel</button>
        <button
          onClick={submit}
          disabled={draft.owners.length === 0}
          className="px-3 py-1.5 rounded-lg text-xs text-white inline-flex items-center gap-1 hover:brightness-110 disabled:opacity-50"
          style={{ background: "var(--accent)" }}
        >
          <Plus size={13} /> Create task
        </button>
      </div>
    </ModalShell>
  );
};

/* ------------------------------ TASKS VIEW --------------------------------- */

const TasksView = (props) => {
  const {
    tasks, statuses, members, leads, pods, sprints, currentSprintId,
    currentUser, isAdmin, query, setQuery, filters, setFilters, myOnly, setMyOnly,
    onOpen, onChangeStatus, onAdd,
  } = props;

  const allPeople = [...leads, ...members];
  const peopleByEmail = Object.fromEntries(allPeople.map((p) => [p.email, p]));

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      if (t.sprintId !== currentSprintId) return false;
      if (myOnly && !t.owners.includes(currentUser.email)) return false;
      if (filters.pods.length && !filters.pods.includes(t.pod)) return false;
      if (filters.statuses.length && !filters.statuses.includes(t.statusId)) return false;
      if (filters.priorities.length && !filters.priorities.includes(t.priority)) return false;
      if (filters.owners.length && !t.owners.some((o) => filters.owners.includes(o))) return false;
      if (query) {
        const q = query.toLowerCase();
        const inJira = t.jira.some((j) => j.toLowerCase().includes(q));
        const inRemarks = t.remarks?.toLowerCase().includes(q);
        const inOwner = t.owners.some((e) => peopleByEmail[e]?.name?.toLowerCase().includes(q));
        const inPod = t.pod.toLowerCase().includes(q);
        if (!(inJira || inRemarks || inOwner || inPod)) return false;
      }
      return true;
    });
  }, [tasks, currentSprintId, myOnly, currentUser, filters, query, peopleByEmail]);

  const grouped = useMemo(() => {
    const map = {};
    filtered.forEach((t) => {
      if (!map[t.statusId]) map[t.statusId] = [];
      map[t.statusId].push(t);
    });
    return statuses.map((s) => ({ status: s, items: map[s.id] || [] })).filter((g) => g.items.length > 0);
  }, [filtered, statuses]);

  const showMyToggle = !isAdmin || true; // both admins and members get the toggle
  const sprint = sprints.find((s) => s.id === currentSprintId);
  const totals = { total: filtered.length, done: filtered.filter((t) => statuses.find((s) => s.id === t.statusId)?.isDone).length };

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl tracking-tight" style={{ color: "var(--ink)" }}>
            {myOnly && !isAdmin ? <><em className="italic font-normal">My</em> tasks</> : <>Tasks <em className="italic font-normal">·</em> {sprint?.label}</>}
          </h1>
          <p className="text-[12.5px] mt-1" style={{ color: "var(--muted)" }}>
            {totals.total} task{totals.total !== 1 ? "s" : ""} · {totals.done} live · {filtered.filter((t) => isStale(t, statuses)).length} stale
          </p>
        </div>
      </div>

      <FilterBar
        query={query} setQuery={setQuery}
        filters={filters} setFilters={setFilters}
        members={members} pods={pods} statuses={statuses}
        isAdmin={isAdmin}
        showMyToggle={showMyToggle} myOnly={myOnly} setMyOnly={setMyOnly}
        onAdd={onAdd}
      />

      {/* DESKTOP TABLE */}
      <div className="hidden lg:block rounded-xl border overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
        <table className="w-full">
          <thead>
            <tr className="text-left text-[10.5px] uppercase tracking-widest" style={{ color: "var(--muted)" }}>
              <th className="pl-3 pr-2 py-2.5 font-medium">ID</th>
              <th className="px-2 py-2.5 font-medium">Pod</th>
              <th className="px-2 py-2.5 font-medium">Owners</th>
              <th className="px-2 py-2.5 font-medium">Jira</th>
              <th className="px-2 py-2.5 font-medium">Status</th>
              <th className="px-2 py-2.5 font-medium">Pri</th>
              <th className="px-2 py-2.5 font-medium">ETA</th>
              <th className="px-2 py-2.5 font-medium">Updated</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {grouped.length === 0 && (
              <tr><td colSpan={9} className="py-16 text-center text-sm" style={{ color: "var(--muted)" }}>
                <Inbox size={20} className="mx-auto mb-2 opacity-50" />
                No tasks match the current filters.
              </td></tr>
            )}
            {grouped.map((g) => (
              <React.Fragment key={g.status.id}>
                <tr style={{ background: "var(--surface-2)" }}>
                  <td colSpan={9} className="px-3 py-2 text-[11px] uppercase tracking-widest font-semibold" style={{ color: g.status.fg }}>
                    <span className="inline-flex items-center gap-2">
                      <span className="px-1.5 py-0.5 rounded text-[11px] font-medium" style={{ background: g.status.bg, color: g.status.fg }}>{g.status.name}</span>
                      <span style={{ color: "var(--muted)" }}>{g.items.length}</span>
                    </span>
                  </td>
                </tr>
                {g.items.map((t) => (
                  <TaskRow
                    key={t.id} task={t} statuses={statuses} peopleByEmail={peopleByEmail}
                    currentUser={currentUser} isAdmin={isAdmin}
                    onOpen={onOpen} onChangeStatus={onChangeStatus}
                  />
                ))}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* MOBILE CARDS */}
      <div className="lg:hidden space-y-4">
        {grouped.length === 0 && (
          <div className="rounded-xl border p-10 text-center text-sm" style={{ background: "var(--surface)", borderColor: "var(--line)", color: "var(--muted)" }}>
            <Inbox size={20} className="mx-auto mb-2 opacity-50" />
            No tasks match the current filters.
          </div>
        )}
        {grouped.map((g) => (
          <div key={g.status.id} className="space-y-2">
            <div className="flex items-center gap-2 px-1">
              <span className="px-1.5 py-0.5 rounded text-[11px] font-medium" style={{ background: g.status.bg, color: g.status.fg }}>{g.status.name}</span>
              <span className="text-[11px]" style={{ color: "var(--muted)" }}>{g.items.length}</span>
            </div>
            <div className="space-y-2">
              {g.items.map((t) => (
                <TaskCard key={t.id} task={t} statuses={statuses} peopleByEmail={peopleByEmail}
                  currentUser={currentUser} isAdmin={isAdmin}
                  onOpen={onOpen} onChangeStatus={onChangeStatus} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ------------------------------ ANALYTICS ---------------------------------- */

const StatCard = ({ icon: Icon, label, value, accent, sub }) => (
  <div className="rounded-xl border p-4" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
    <div className="flex items-center justify-between mb-3">
      <span className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--muted)" }}>{label}</span>
      <span className="w-7 h-7 rounded-md inline-flex items-center justify-center" style={{ background: accent || "var(--surface-2)" }}>
        <Icon size={14} style={{ color: "var(--ink)" }} />
      </span>
    </div>
    <div className="font-display text-3xl tracking-tight" style={{ color: "var(--ink)" }}>{value}</div>
    {sub && <div className="text-[11.5px] mt-1" style={{ color: "var(--muted)" }}>{sub}</div>}
  </div>
);

const AnalyticsView = ({ tasks, statuses, members, leads, pods, sprints, currentSprintId }) => {
  const [scope, setScope] = useState("sprint"); // sprint | all
  const [qaEmail, setQaEmail] = useState("");
  const allPeople = [...leads, ...members];

  const scoped = useMemo(() => scope === "sprint" ? tasks.filter((t) => t.sprintId === currentSprintId) : tasks, [scope, tasks, currentSprintId]);

  const totals = {
    total: scoped.length,
    done: scoped.filter((t) => statuses.find((s) => s.id === t.statusId)?.isDone).length,
    inProgress: scoped.filter((t) => !statuses.find((s) => s.id === t.statusId)?.isDone).length,
    stale: scoped.filter((t) => isStale(t, statuses)).length,
    upcoming: scoped.filter((t) => isUpcoming(t)).length,
  };

  // Pod-wise throughput
  const podData = pods.map((p) => {
    const items = scoped.filter((t) => t.pod === p);
    return {
      name: p.split(" ")[0],
      done: items.filter((t) => statuses.find((s) => s.id === t.statusId)?.isDone).length,
      open: items.filter((t) => !statuses.find((s) => s.id === t.statusId)?.isDone).length,
    };
  });

  // Status distribution
  const statusData = statuses.map((s) => ({
    name: s.name,
    value: scoped.filter((t) => t.statusId === s.id).length,
    color: s.fg,
    bg: s.bg,
  })).filter((d) => d.value > 0);

  const peopleByEmail = Object.fromEntries(allPeople.map((p) => [p.email, p]));

  // Per-QA stats
  const perQa = useMemo(() => {
    return allPeople.map((p) => {
      const assigned = scoped.filter((t) => t.owners.includes(p.email));
      const done = assigned.filter((t) => statuses.find((s) => s.id === t.statusId)?.isDone);
      const stale = assigned.filter((t) => isStale(t, statuses));
      const upcoming = assigned.filter((t) => isUpcoming(t));
      const notPicked = assigned.filter((t) => statuses.find((s) => s.id === t.statusId)?.name === "Testing not started");
      // average time-to-done in hours
      const avgHrs = (() => {
        if (done.length === 0) return null;
        const total = done.reduce((acc, t) => acc + (new Date(t.updatedAt) - new Date(t.createdAt)) / (1000 * 60 * 60), 0);
        return total / done.length;
      })();
      return {
        ...p,
        assigned: assigned.length,
        done: done.length,
        inProgress: assigned.length - done.length,
        stale: stale.length,
        upcoming: upcoming.length,
        notPicked: notPicked.length,
        avgHrs,
        completion: assigned.length === 0 ? 0 : Math.round((done.length / assigned.length) * 100),
        tasks: assigned,
      };
    });
  }, [scoped, allPeople, statuses]);

  const selectedQa = qaEmail ? perQa.find((q) => q.email === qaEmail) : null;

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl tracking-tight" style={{ color: "var(--ink)" }}>
            <em className="italic font-normal">Performance</em> &amp; throughput
          </h1>
          <p className="text-[12.5px] mt-1" style={{ color: "var(--muted)" }}>
            Read the team's pulse and dig into any QA's history.
          </p>
        </div>
        <div className="inline-flex rounded-lg border p-0.5" style={{ borderColor: "var(--line-2)", background: "var(--surface)" }}>
          {[{ id: "sprint", label: "Current sprint" }, { id: "all", label: "All time" }].map((opt) => (
            <button key={opt.id} onClick={() => setScope(opt.id)}
              className="px-3 py-1.5 rounded-md text-xs font-medium"
              style={{ background: scope === opt.id ? "var(--ink)" : "transparent", color: scope === opt.id ? "white" : "var(--ink-2)" }}>
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatCard icon={ListTodo}   label="Total"       value={totals.total}      accent="#FFF1EA" />
        <StatCard icon={Activity}   label="In progress" value={totals.inProgress} accent="#DBEAFE" />
        <StatCard icon={Check}      label="Live"        value={totals.done}       accent="#D1FAE5" />
        <StatCard icon={AlertCircle} label="Stale"       value={totals.stale}      accent="#FEE2E2" sub={`> ${STALE_DAYS} days no update`} />
        <StatCard icon={CalendarClock} label="Upcoming"    value={totals.upcoming}   accent="#FEF3C7" sub={`ETA in ${UPCOMING_DAYS}d`} />
      </div>

      <div className="grid lg:grid-cols-5 gap-3">
        <div className="lg:col-span-3 rounded-xl border p-4" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display text-lg" style={{ color: "var(--ink)" }}>Pod throughput</h3>
            <span className="text-[11px]" style={{ color: "var(--muted)" }}>open vs live</span>
          </div>
          <div style={{ height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={podData}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#6B6663" }} axisLine={{ stroke: "#E8E2D5" }} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#6B6663" }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: "#FAF7F2" }} contentStyle={{ borderRadius: 8, border: "1px solid #E8E2D5", fontSize: 12 }} />
                <Bar dataKey="open" stackId="a" fill="#FCD5B5" radius={[0, 0, 0, 0]} />
                <Bar dataKey="done" stackId="a" fill="#0F766E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-2 rounded-xl border p-4" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
          <h3 className="font-display text-lg mb-3" style={{ color: "var(--ink)" }}>Status mix</h3>
          {statusData.length === 0 ? (
            <div className="text-sm py-12 text-center" style={{ color: "var(--muted)" }}>No tasks in this scope.</div>
          ) : (
            <div className="flex items-center gap-3">
              <div style={{ width: 140, height: 140 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={statusData} dataKey="value" innerRadius={40} outerRadius={62} paddingAngle={2}>
                      {statusData.map((d, i) => <Cell key={i} fill={d.color} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="flex-1 space-y-1 text-[12.5px]">
                {statusData.map((d) => (
                  <li key={d.name} className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-sm" style={{ background: d.color }} />
                    <span style={{ color: "var(--ink)" }} className="flex-1 truncate">{d.name}</span>
                    <span className="font-medium" style={{ color: "var(--ink)" }}>{d.value}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* PER-QA */}
      <div className="rounded-xl border" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
        <div className="p-4 border-b flex items-center justify-between gap-2 flex-wrap" style={{ borderColor: "var(--line)" }}>
          <div>
            <h3 className="font-display text-lg" style={{ color: "var(--ink)" }}>Per-QA performance</h3>
            <p className="text-[11.5px]" style={{ color: "var(--muted)" }}>Tap a name to drill in.</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2 p-3">
          {perQa.map((q) => {
            const isLead = leads.find((l) => l.email === q.email);
            const active = qaEmail === q.email;
            return (
              <button
                key={q.email}
                onClick={() => setQaEmail(active ? "" : q.email)}
                className="rounded-lg border p-3 text-left transition relative"
                style={{
                  borderColor: active ? "var(--accent)" : "var(--line)",
                  background: active ? "var(--accent-soft)" : "var(--surface-2)",
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Avatar name={q.name} size={28} />
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate flex items-center gap-1" style={{ color: "var(--ink)" }}>
                      {q.name}
                      {isLead && <ShieldCheck size={11} style={{ color: "var(--accent)" }} />}
                    </div>
                    <div className="text-[11px]" style={{ color: "var(--muted)" }}>{q.assigned} task{q.assigned !== 1 ? "s" : ""}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-[11.5px]">
                  <span style={{ color: "var(--ink)" }}>{q.completion}% done</span>
                  <span style={{ color: q.stale ? "var(--danger)" : "var(--muted)" }}>{q.stale} stale</span>
                  <span style={{ color: "var(--muted)" }}>{q.upcoming} up</span>
                </div>
                <div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{ background: "var(--line)" }}>
                  <div className="h-full" style={{ width: `${q.completion}%`, background: "var(--accent)" }} />
                </div>
              </button>
            );
          })}
        </div>

        {selectedQa && (
          <div className="border-t p-4" style={{ borderColor: "var(--line)" }}>
            <div className="flex items-center gap-3 mb-4">
              <Avatar name={selectedQa.name} size={40} />
              <div>
                <h4 className="font-display text-xl" style={{ color: "var(--ink)" }}>{selectedQa.name}</h4>
                <p className="text-[12px]" style={{ color: "var(--muted)" }}>{selectedQa.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
              <MiniStat label="Assigned"    value={selectedQa.assigned} />
              <MiniStat label="Live"         value={selectedQa.done} accent="#D1FAE5" />
              <MiniStat label="Not picked"   value={selectedQa.notPicked} accent="#FEF3C7" />
              <MiniStat label="Avg time"     value={selectedQa.avgHrs == null ? "—" : `${selectedQa.avgHrs.toFixed(1)}h`} sub="created → live" />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <QaTaskList title="Stale" empty="None" tasks={selectedQa.tasks.filter((t) => isStale(t, statuses))} statuses={statuses} accent="var(--danger)" icon={PauseCircle} />
              <QaTaskList title="Upcoming" empty="None this window" tasks={selectedQa.tasks.filter(isUpcoming)} statuses={statuses} accent="var(--warning)" icon={CalendarClock} />
              <QaTaskList title="In progress" empty="—" tasks={selectedQa.tasks.filter((t) => !statuses.find((s) => s.id === t.statusId)?.isDone)} statuses={statuses} accent="#1E40AF" icon={Activity} />
              <QaTaskList title="Completed" empty="—" tasks={selectedQa.tasks.filter((t) => statuses.find((s) => s.id === t.statusId)?.isDone)} statuses={statuses} accent="#065F46" icon={Check} showDuration />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const MiniStat = ({ label, value, sub, accent }) => (
  <div className="rounded-lg border p-2.5" style={{ borderColor: "var(--line)", background: accent || "var(--surface-2)" }}>
    <div className="text-[10.5px] uppercase tracking-widest" style={{ color: "var(--muted)" }}>{label}</div>
    <div className="font-display text-xl mt-0.5" style={{ color: "var(--ink)" }}>{value}</div>
    {sub && <div className="text-[10.5px]" style={{ color: "var(--muted)" }}>{sub}</div>}
  </div>
);

const QaTaskList = ({ title, tasks, statuses, accent, icon: Icon, empty, showDuration }) => (
  <div className="rounded-lg border" style={{ borderColor: "var(--line)", background: "var(--surface-2)" }}>
    <div className="px-3 py-2 border-b text-[11px] uppercase tracking-widest font-semibold flex items-center gap-2"
      style={{ borderColor: "var(--line)", color: "var(--ink-2)" }}>
      <Icon size={12} style={{ color: accent }} />
      {title} <span className="ml-auto" style={{ color: "var(--muted)" }}>{tasks.length}</span>
    </div>
    <ul className="divide-y" style={{ borderColor: "var(--line)" }}>
      {tasks.length === 0 ? (
        <li className="px-3 py-3 text-[12.5px]" style={{ color: "var(--muted)" }}>{empty}</li>
      ) : tasks.slice(0, 5).map((t) => {
        const st = statuses.find((s) => s.id === t.statusId);
        const dur = (new Date(t.updatedAt) - new Date(t.createdAt)) / (1000 * 60 * 60);
        return (
          <li key={t.id} className="px-3 py-2 text-[12.5px] flex items-center gap-2">
            <span className="font-mono" style={{ color: "var(--ink)" }}>{t.jira[0] || t.id.toUpperCase()}</span>
            <span className="truncate flex-1" style={{ color: "var(--muted)" }}>{t.pod}</span>
            <span className="px-1.5 py-0.5 rounded text-[10.5px] font-medium" style={{ background: st?.bg, color: st?.fg }}>{st?.name}</span>
            {showDuration && <span className="text-[10.5px]" style={{ color: "var(--muted)" }}>{dur.toFixed(1)}h</span>}
          </li>
        );
      })}
    </ul>
  </div>
);

/* ------------------------------ SETTINGS ----------------------------------- */

const ChecklistTab = () => {
  const [templates, setTemplates] = useState([]);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [adding, setAdding] = useState(false);
  const [newItem, setNewItem] = useState({ sNo: 0, category: "USER EXPERIENCE", task: "", type: "after_live", defaultOwner: "QA", remarksDefine: "", priority: "P0", applicableTo: "Both", toolsUrl: "", estimatedTime: "", sortOrder: 0 });

  useEffect(() => { fetchChecklistTemplates().then(setTemplates).catch(console.error); }, []);

  const filtered = templates.filter((t) => {
    if (catFilter !== "All" && t.category !== catFilter) return false;
    if (typeFilter !== "All" && t.type !== typeFilter && t.type !== "both") return false;
    if (search && !t.task.toLowerCase().includes(search.toLowerCase()) && !t.category.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleAdd = async () => {
    if (!newItem.task.trim()) return;
    const maxSort = templates.reduce((max, t) => Math.max(max, t.sortOrder || 0), 0);
    const maxSno = templates.reduce((max, t) => Math.max(max, t.sNo || 0), 0);
    await addChecklistTemplate({ ...newItem, sNo: maxSno + 1, sortOrder: maxSort + 1 });
    const data = await fetchChecklistTemplates();
    setTemplates(data);
    setNewItem({ ...newItem, task: "", remarksDefine: "" });
    setAdding(false);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this checklist item?")) return;
    await deleteChecklistTemplate(id);
    setTemplates((t) => t.filter((x) => x.id !== id));
  };

  const handleInlineEdit = async (id, field, value) => {
    setTemplates((ts) => ts.map((t) => t.id === id ? { ...t, [field]: value } : t));
    await updateChecklistTemplate(id, { [field]: value }).catch(console.error);
  };

  const handleCsvImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const text = await file.text();
    const lines = text.split("\n").slice(1).filter((l) => l.trim());
    let count = 0;
    const maxSort = templates.reduce((max, t) => Math.max(max, t.sortOrder || 0), 0);
    for (let i = 0; i < lines.length; i++) {
      const cols = parseCSVRow(lines[i]);
      if (cols.length < 4 || !cols[2]?.trim()) continue;
      const typeRaw = (cols[3] || "").trim().toLowerCase();
      const type = typeRaw.includes("before") ? "before_live" : typeRaw.includes("after") ? "after_live" : "both";
      await addChecklistTemplate({
        sNo: parseInt(cols[0]) || (i + 1),
        category: (cols[1] || "USER EXPERIENCE").trim(),
        task: cols[2].trim(),
        type, defaultOwner: (cols[4] || "QA").trim(),
        remarksDefine: (cols[12] || "").trim(),
        priority: (cols[15] || "P0").trim(),
        applicableTo: (cols[16] || "Both").trim(),
        toolsUrl: (cols[13] || "").trim(),
        estimatedTime: (cols[14] || "").trim(),
        sortOrder: maxSort + i + 1,
      });
      count++;
    }
    const data = await fetchChecklistTemplates();
    setTemplates(data);
    alert(`Imported ${count} items.`);
  };

  const handleCsvExport = () => {
    const header = "S.No,Category,Task,Type,Owner,Remarks Define,Priority,Applicable To,Tools URL,Estimated Time\n";
    const rows = templates.map((t) =>
      `${t.sNo},"${(t.category || "").replace(/"/g, '""')}","${(t.task || "").replace(/"/g, '""')}",${t.type},${t.defaultOwner},"${(t.remarksDefine || "").replace(/"/g, '""')}",${t.priority},${t.applicableTo},"${(t.toolsUrl || "").replace(/"/g, '""')}",${t.estimatedTime}`
    ).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "checklist-templates.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-xl border" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
      <div className="p-4 border-b space-y-3" style={{ borderColor: "var(--line)" }}>
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={() => setAdding(!adding)}
            className="px-3 py-1.5 rounded-lg text-white text-xs font-medium inline-flex items-center gap-1.5" style={{ background: "var(--accent)" }}>
            <Plus size={13} /> Add Item
          </button>
          <label className="px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer hover:bg-[var(--surface-2)]" style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>
            <Upload size={13} /> Import CSV
            <input type="file" accept=".csv" onChange={handleCsvImport} className="hidden" />
          </label>
          <button onClick={handleCsvExport}
            className="px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5" style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>
            <FileText size={13} /> Export CSV
          </button>
          <span className="text-xs ml-auto" style={{ color: "var(--muted)" }}>{templates.length} items</span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex-1 min-w-[150px] flex items-center gap-2 px-2.5 rounded-lg border" style={{ borderColor: "var(--line-2)", background: "var(--surface-2)" }}>
            <Search size={13} style={{ color: "var(--muted)" }} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="flex-1 bg-transparent py-1.5 text-xs outline-none" style={{ color: "var(--ink)" }} />
          </div>
          <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="text-xs bg-[var(--surface-2)] border rounded-lg px-2 py-1.5" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }}>
            <option value="All">All Categories</option>
            {SANITY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="text-xs bg-[var(--surface-2)] border rounded-lg px-2 py-1.5" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }}>
            <option value="All">All Types</option>
            <option value="before_live">Before Live</option>
            <option value="after_live">After Live</option>
          </select>
        </div>

        {adding && (
          <div className="p-3 rounded-lg border space-y-2" style={{ borderColor: "var(--line-2)", background: "var(--surface-2)" }}>
            <div className="flex gap-2 flex-wrap">
              <select value={newItem.category} onChange={(e) => setNewItem({ ...newItem, category: e.target.value })} className="text-xs bg-white border rounded px-2 py-1.5" style={{ borderColor: "var(--line-2)" }}>
                {SANITY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={newItem.type} onChange={(e) => setNewItem({ ...newItem, type: e.target.value })} className="text-xs bg-white border rounded px-2 py-1.5" style={{ borderColor: "var(--line-2)" }}>
                <option value="before_live">Before Live</option>
                <option value="after_live">After Live</option>
                <option value="both">Both</option>
              </select>
              <select value={newItem.defaultOwner} onChange={(e) => setNewItem({ ...newItem, defaultOwner: e.target.value })} className="text-xs bg-white border rounded px-2 py-1.5" style={{ borderColor: "var(--line-2)" }}>
                <option>QA</option><option>FE Tech Lead</option><option>Product</option>
              </select>
              <select value={newItem.priority} onChange={(e) => setNewItem({ ...newItem, priority: e.target.value })} className="text-xs bg-white border rounded px-2 py-1.5" style={{ borderColor: "var(--line-2)" }}>
                <option>P0</option><option>P1</option><option>P2</option>
              </select>
            </div>
            <input value={newItem.task} onChange={(e) => setNewItem({ ...newItem, task: e.target.value })} placeholder="Task description..." className="w-full text-xs bg-white border rounded px-2 py-1.5" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }} />
            <input value={newItem.remarksDefine} onChange={(e) => setNewItem({ ...newItem, remarksDefine: e.target.value })} placeholder="Default remarks / explanation..." className="w-full text-xs bg-white border rounded px-2 py-1.5" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }} />
            <div className="flex gap-2">
              <button onClick={handleAdd} className="px-3 py-1.5 rounded text-xs font-medium text-white" style={{ background: "var(--accent)" }}>Add</button>
              <button onClick={() => setAdding(false)} className="px-3 py-1.5 rounded text-xs font-medium border" style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>Cancel</button>
            </div>
          </div>
        )}
      </div>

      <div className="max-h-[500px] overflow-y-auto">
        <table className="w-full text-xs">
          <thead className="sticky top-0" style={{ background: "var(--surface)" }}>
            <tr className="text-[10px] uppercase tracking-wider border-b" style={{ color: "var(--muted)", borderColor: "var(--line)" }}>
              <th className="text-left py-2 px-3 w-[40px]">#</th>
              <th className="text-left py-2 px-3 w-[130px]">Category</th>
              <th className="text-left py-2 px-3">Task</th>
              <th className="text-center py-2 px-3 w-[70px]">Type</th>
              <th className="text-center py-2 px-3 w-[60px]">Owner</th>
              <th className="text-center py-2 px-3 w-[40px]">P</th>
              <th className="text-center py-2 px-3 w-[40px]"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => (
              <tr key={t.id} className="border-t hover:bg-[var(--surface-2)]" style={{ borderColor: "var(--line)" }}>
                <td className="py-1.5 px-3 font-mono" style={{ color: "var(--muted)" }}>{t.sNo}</td>
                <td className="py-1.5 px-3">
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded" style={{ background: CATEGORY_COLORS[t.category]?.bg || "#F3F4F6", color: CATEGORY_COLORS[t.category]?.fg || "#374151" }}>
                    {t.category}
                  </span>
                </td>
                <td className="py-1.5 px-3" style={{ color: "var(--ink)" }}>{t.task}</td>
                <td className="py-1.5 px-3 text-center">
                  <select value={t.type} onChange={(e) => handleInlineEdit(t.id, "type", e.target.value)}
                    className="text-[10px] bg-transparent border-none cursor-pointer" style={{ color: "var(--ink-2)" }}>
                    <option value="before_live">Before</option>
                    <option value="after_live">After</option>
                    <option value="both">Both</option>
                  </select>
                </td>
                <td className="py-1.5 px-3 text-center">
                  <select value={t.defaultOwner} onChange={(e) => handleInlineEdit(t.id, "defaultOwner", e.target.value)}
                    className="text-[10px] bg-transparent border-none cursor-pointer" style={{ color: "var(--ink-2)" }}>
                    <option>QA</option><option>FE Tech Lead</option><option>Product</option>
                  </select>
                </td>
                <td className="py-1.5 px-3 text-center">
                  <span className="text-[10px] font-semibold px-1 py-0.5 rounded" style={{ ...(PRIORITY_COLORS[t.priority] || PRIORITY_COLORS.P2) }}>{t.priority}</span>
                </td>
                <td className="py-1.5 px-3 text-center">
                  <button onClick={() => handleDelete(t.id)} className="p-0.5 rounded hover:bg-red-50"><Trash2 size={12} style={{ color: "var(--danger)" }} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div className="text-center py-8 text-xs" style={{ color: "var(--muted)" }}>No items match your filters.</div>}
      </div>
    </div>
  );
};

const SettingsView = ({
  members, leads, reloadUsers, pods, reloadPods,
  statuses, reloadStatuses, sprints, reloadSprints,
  merchants, reloadMerchants, currentUser,
}) => {
  const [tab, setTab] = useState("members");

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl tracking-tight" style={{ color: "var(--ink)" }}>
          <em className="italic font-normal">Lead</em> settings
        </h1>
        <p className="text-[12.5px] mt-1" style={{ color: "var(--muted)" }}>Manage members, pods, statuses and sprints.</p>
      </div>

      <div className="inline-flex rounded-lg border p-0.5 overflow-x-auto" style={{ borderColor: "var(--line-2)", background: "var(--surface)" }}>
        {[
          { id: "members",   label: "Members" },
          { id: "pods",      label: "Pods" },
          { id: "merchants", label: "Merchants" },
          { id: "statuses",  label: "Statuses" },
          { id: "sprints",   label: "Sprints" },
          { id: "checklist", label: "Checklist" },
        ].map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className="px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap"
            style={{ background: tab === t.id ? "var(--ink)" : "transparent", color: tab === t.id ? "white" : "var(--ink-2)" }}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "members"   && <MembersTab members={members} leads={leads} reloadUsers={reloadUsers} currentUser={currentUser} />}
      {tab === "pods"      && <PodsTab pods={pods} reloadPods={reloadPods} />}
      {tab === "merchants" && <MerchantsTab merchants={merchants} reloadMerchants={reloadMerchants} />}
      {tab === "statuses"  && <StatusesTab statuses={statuses} reloadStatuses={reloadStatuses} />}
      {tab === "sprints"   && <SprintsTab sprints={sprints} reloadSprints={reloadSprints} />}
      {tab === "checklist" && <ChecklistTab />}
    </div>
  );
};

const MembersTab = ({ members, leads, reloadUsers, currentUser }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("member");
  const add = async () => {
    if (!name.trim() || !email.trim()) return;
    const em = email.trim().toLowerCase();
    if (members.find((m) => m.email === em) || leads.find((l) => l.email === em)) return;
    await addUser({ name: name.trim(), email: em, role: role === "admin" ? "admin" : "member" });
    await reloadUsers();
    setName(""); setEmail(""); setRole("member");
  };
  const removeMember = async (em) => {
    const m = members.find((x) => x.email === em);
    if (m) { await deleteUser(m.id); await reloadUsers(); }
  };
  const removeLead = async (em) => {
    const l = leads.find((x) => x.email === em);
    if (l) { await deleteUser(l.id); await reloadUsers(); }
  };
  const promoteToLead = async (em) => {
    const m = members.find((x) => x.email === em);
    if (m) { await updateUserRole(m.id, "admin"); await reloadUsers(); }
  };
  const demoteToMember = async (em) => {
    const l = leads.find((x) => x.email === em);
    if (l) { await updateUserRole(l.id, "member"); await reloadUsers(); }
  };

  return (
    <div className="rounded-xl border" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
      <div className="p-4 border-b" style={{ borderColor: "var(--line)" }}>
        <h3 className="font-display text-lg mb-2" style={{ color: "var(--ink)" }}>Add team member</h3>
        <div className="flex gap-2 flex-wrap items-center">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Display name" className="flex-1 min-w-[140px] bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }} />
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@company.com" className="flex-[2] min-w-[200px] bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }} />
          <select value={role} onChange={(e) => setRole(e.target.value)} className="bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm font-medium" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }}>
            <option value="member">Member</option>
            <option value="admin">Lead / Admin</option>
          </select>
          <button onClick={add} className="px-3 py-2 rounded-lg text-white text-xs font-medium inline-flex items-center gap-1.5" style={{ background: "var(--accent)" }}>
            <Plus size={13} /> Add
          </button>
        </div>
      </div>

      <div className="p-3">
        <div className="text-[11px] uppercase tracking-widest font-semibold mb-2 px-1" style={{ color: "var(--muted)" }}>
          Leads <span className="ml-1 font-normal opacity-70">· can edit everything</span>
        </div>
        <ul className="space-y-1 mb-4">
          {leads.map((l) => (
            <li key={l.email} className="flex items-center gap-2 px-2 py-1.5 rounded-lg" style={{ background: "var(--surface-2)" }}>
              <Avatar name={l.name} size={26} />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate" style={{ color: "var(--ink)" }}>{l.name}</div>
                <div className="text-[11px]" style={{ color: "var(--muted)" }}>{l.email}</div>
              </div>
              <ShieldCheck size={14} style={{ color: "var(--accent)" }} />
              {l.email !== currentUser.email && (
                <>
                  <button onClick={() => demoteToMember(l.email)} className="text-[10.5px] px-2 py-1 rounded font-medium hover:bg-white" style={{ color: "var(--ink-2)" }} title="Demote to member">
                    <ArrowUpRight size={13} className="rotate-180" />
                  </button>
                  <button onClick={() => removeLead(l.email)} className="p-1.5 rounded hover:bg-white" style={{ color: "var(--danger)" }}>
                    <Trash2 size={14} />
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
        <div className="text-[11px] uppercase tracking-widest font-semibold mb-2 px-1" style={{ color: "var(--muted)" }}>Members</div>
        <ul className="space-y-1">
          {members.map((m) => (
            <li key={m.email} className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-[var(--surface-2)]">
              <Avatar name={m.name} size={26} />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate" style={{ color: "var(--ink)" }}>{m.name}</div>
                <div className="text-[11px]" style={{ color: "var(--muted)" }}>{m.email}</div>
              </div>
              <button onClick={() => promoteToLead(m.email)} className="text-[10.5px] px-2 py-1 rounded font-medium hover:bg-white inline-flex items-center gap-1" style={{ color: "var(--accent)" }} title="Promote to lead">
                <ShieldCheck size={12} /> Make lead
              </button>
              <button onClick={() => removeMember(m.email)} className="p-1.5 rounded hover:bg-white" style={{ color: "var(--danger)" }}>
                <Trash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

const PodsTab = ({ pods, reloadPods }) => {
  const [n, setN] = useState("");
  const add = async () => {
    if (n.trim() && !pods.includes(n.trim())) {
      await addPod(n.trim());
      await reloadPods();
      setN("");
    }
  };
  const remove = async (name) => {
    const allPods = await fetchPods().catch(() => []);
    const row = allPods.find((r) => r.name === name);
    if (row) { await deletePod(row.id); await reloadPods(); }
  };
  return (
    <div className="rounded-xl border" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
      <div className="p-4 border-b" style={{ borderColor: "var(--line)" }}>
        <h3 className="font-display text-lg mb-2" style={{ color: "var(--ink)" }}>Add pod</h3>
        <div className="flex gap-2 flex-wrap">
          <input value={n} onChange={(e) => setN(e.target.value)} placeholder="Pod name" className="flex-1 min-w-[200px] bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }} />
          <button onClick={add} className="px-3 py-2 rounded-lg text-white text-xs font-medium inline-flex items-center gap-1.5" style={{ background: "var(--accent)" }}>
            <Plus size={13} /> Add
          </button>
        </div>
      </div>
      <ul className="p-3 space-y-1">
        {pods.map((p) => (
          <li key={p} className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-[var(--surface-2)]">
            <Layers size={14} style={{ color: "var(--muted)" }} />
            <span className="flex-1 text-sm" style={{ color: "var(--ink)" }}>{p}</span>
            <button onClick={() => remove(p)} className="p-1.5 rounded hover:bg-white" style={{ color: "var(--danger)" }}>
              <Trash2 size={14} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

const StatusesTab = ({ statuses, reloadStatuses }) => {
  const [n, setN] = useState("");
  const add = async () => {
    if (!n.trim()) return;
    await addStatusDb({ name: n.trim(), bg: "#F3F4F6", fg: "#374151", isDone: false, sortOrder: statuses.length });
    await reloadStatuses();
    setN("");
  };
  const update = async (id, patch) => {
    await updateStatusDb(id, patch);
    await reloadStatuses();
  };
  const remove = async (id) => {
    await deleteStatusDb(id);
    await reloadStatuses();
  };

  return (
    <div className="rounded-xl border" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
      <div className="p-4 border-b" style={{ borderColor: "var(--line)" }}>
        <h3 className="font-display text-lg mb-2" style={{ color: "var(--ink)" }}>Add status</h3>
        <div className="flex gap-2 flex-wrap">
          <input value={n} onChange={(e) => setN(e.target.value)} placeholder='e.g. "Blocked"' className="flex-1 min-w-[200px] bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }} />
          <button onClick={add} className="px-3 py-2 rounded-lg text-white text-xs font-medium inline-flex items-center gap-1.5" style={{ background: "var(--accent)" }}>
            <Plus size={13} /> Add
          </button>
        </div>
      </div>
      <ul className="p-3 space-y-2">
        {statuses.map((s) => (
          <li key={s.id} className="flex items-center gap-2 flex-wrap rounded-lg px-2 py-2 hover:bg-[var(--surface-2)]">
            <span className="px-2 py-0.5 rounded text-[11px] font-medium" style={{ background: s.bg, color: s.fg }}>{s.name}</span>
            <input type="text" value={s.name} onChange={(e) => update(s.id, { name: e.target.value })}
              className="bg-transparent border rounded px-2 py-1 text-sm" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }} />
            <label className="text-[11px] inline-flex items-center gap-1" style={{ color: "var(--ink-2)" }}>
              bg <input type="color" value={s.bg} onChange={(e) => update(s.id, { bg: e.target.value })} className="w-7 h-7 rounded border-0" />
            </label>
            <label className="text-[11px] inline-flex items-center gap-1" style={{ color: "var(--ink-2)" }}>
              text <input type="color" value={s.fg} onChange={(e) => update(s.id, { fg: e.target.value })} className="w-7 h-7 rounded border-0" />
            </label>
            <label className="text-[11px] inline-flex items-center gap-1.5 ml-auto" style={{ color: "var(--ink-2)" }}>
              <input type="checkbox" checked={s.isDone} onChange={(e) => update(s.id, { isDone: e.target.checked })} />
              counts as done
            </label>
            <button onClick={() => remove(s.id)} className="p-1.5 rounded hover:bg-white" style={{ color: "var(--danger)" }}>
              <Trash2 size={14} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

const SprintsTab = ({ sprints, reloadSprints }) => {
  const [label, setLabel] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const add = async () => {
    if (!label || !start || !end) return;
    await addSprintDb({ label, startDate: start, endDate: end });
    await reloadSprints();
    setLabel(""); setStart(""); setEnd("");
  };
  const setActive = async (id) => {
    await setActiveSprintDb(id);
    await reloadSprints();
  };
  const remove = async (id) => {
    await deleteSprintDb(id);
    await reloadSprints();
  };

  return (
    <div className="rounded-xl border" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
      <div className="p-4 border-b" style={{ borderColor: "var(--line)" }}>
        <h3 className="font-display text-lg mb-2" style={{ color: "var(--ink)" }}>New sprint</h3>
        <div className="flex gap-2 flex-wrap">
          <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder='Label e.g. "5 May – 9 May"' className="flex-[2] min-w-[180px] bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }} />
          <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className="bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }} />
          <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} className="bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }} />
          <button onClick={add} className="px-3 py-2 rounded-lg text-white text-xs font-medium inline-flex items-center gap-1.5" style={{ background: "var(--accent)" }}>
            <Plus size={13} /> Add
          </button>
        </div>
      </div>
      <ul className="p-3 space-y-1">
        {sprints.map((s) => (
          <li key={s.id} className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-[var(--surface-2)]">
            <Calendar size={14} style={{ color: "var(--muted)" }} />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate" style={{ color: "var(--ink)" }}>{s.label}</div>
              <div className="text-[11px]" style={{ color: "var(--muted)" }}>{fmtDate(s.startDate)} → {fmtDate(s.endDate)}</div>
            </div>
            <button onClick={() => setActive(s.id)} className="text-[11px] px-2 py-1 rounded font-medium"
              style={{ background: s.active ? "var(--accent-soft)" : "var(--surface-2)", color: s.active ? "var(--accent)" : "var(--ink-2)" }}>
              {s.active ? "Active" : "Make active"}
            </button>
            <button onClick={() => remove(s.id)} className="p-1.5 rounded hover:bg-white" style={{ color: "var(--danger)" }}>
              <Trash2 size={14} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

/* ------------------------------ MERCHANTS TAB (Settings) ------------------- */

const MerchantsTab = ({ merchants, reloadMerchants }) => {
  const [n, setN] = useState("");
  const add = async () => {
    if (n.trim() && !merchants.find((m) => m.name === n.trim())) {
      await addMerchant(n.trim());
      await reloadMerchants();
      setN("");
    }
  };
  const remove = async (id) => {
    await deleteMerchant(id);
    await reloadMerchants();
  };
  const changePhase = async (id, phase) => {
    await updateMerchantPhase(id, phase);
    await reloadMerchants();
  };

  return (
    <div className="rounded-xl border" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
      <div className="p-4 border-b" style={{ borderColor: "var(--line)" }}>
        <h3 className="font-display text-lg mb-2" style={{ color: "var(--ink)" }}>Add merchant</h3>
        <div className="flex gap-2 flex-wrap">
          <input value={n} onChange={(e) => setN(e.target.value)} placeholder="Merchant / client name"
            className="flex-1 min-w-[200px] bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm"
            style={{ borderColor: "var(--line-2)" }}
            onKeyDown={(e) => e.key === "Enter" && add()} />
          <button onClick={add} className="px-3 py-2 rounded-lg text-white text-xs font-medium inline-flex items-center gap-1.5" style={{ background: "var(--accent)" }}>
            <Plus size={13} /> Add
          </button>
        </div>
      </div>
      <ul className="p-3 space-y-1">
        {merchants.map((m) => {
          const pc = PHASE_COLORS[m.phase] || PHASE_COLORS.Development;
          return (
            <li key={m.id} className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-[var(--surface-2)]">
              <Store size={14} style={{ color: "var(--muted)" }} />
              <span className="flex-1 text-sm font-medium" style={{ color: "var(--ink)" }}>{m.name}</span>
              <select value={m.phase} onChange={(e) => changePhase(m.id, e.target.value)}
                className="text-[11px] font-medium px-2 py-1 rounded-md border-none cursor-pointer"
                style={{ background: pc.bg, color: pc.fg }}>
                {MERCHANT_PHASES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
              <button onClick={() => remove(m.id)} className="p-1.5 rounded hover:bg-white" style={{ color: "var(--danger)" }}>
                <Trash2 size={14} />
              </button>
            </li>
          );
        })}
        {merchants.length === 0 && (
          <li className="text-center py-6 text-sm" style={{ color: "var(--muted)" }}>No merchants yet. Add one above.</li>
        )}
      </ul>
    </div>
  );
};

/* ------------------------------ INBOX VIEW --------------------------------- */

const InboxView = ({ notifications, currentUser, allUsers, onMarkRead, onMarkAllRead, onOpenTask }) => {
  const [filter, setFilter] = useState("all"); // "all" | "unread" | "task_assigned" | "dsm_mention"

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (filter === "unread") return !n.isRead;
      if (filter === "task_assigned") return n.type === "task_assigned";
      if (filter === "dsm_mention") return n.type === "dsm_mention";
      return true;
    });
  }, [notifications, filter]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const timeAgo = (iso) => {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  };

  const senderName = (email) => {
    const u = allUsers.find((x) => x.email === email);
    return u?.name || email;
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl tracking-tight" style={{ color: "var(--ink)" }}>
            <em className="italic font-normal">Inbox</em>
          </h1>
          <p className="text-[12.5px] mt-1" style={{ color: "var(--muted)" }}>
            {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"} &middot; {notifications.length} total
          </p>
        </div>
        {unreadCount > 0 && (
          <button onClick={onMarkAllRead}
            className="px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[var(--surface-2)] transition"
            style={{ borderColor: "var(--line-2)", color: "var(--ink-2)", background: "var(--surface)" }}>
            <Check size={13} /> Mark all read
          </button>
        )}
      </div>

      {/* Filter tabs */}
      <div className="inline-flex rounded-lg border p-0.5" style={{ borderColor: "var(--line-2)", background: "var(--surface)" }}>
        {[
          { id: "all", label: "All" },
          { id: "unread", label: "Unread" },
          { id: "task_assigned", label: "Tasks" },
          { id: "dsm_mention", label: "DSM Tags" },
        ].map((f) => (
          <button key={f.id} onClick={() => setFilter(f.id)}
            className="px-2.5 py-1 rounded-md text-[11px] font-medium transition"
            style={{ background: filter === f.id ? "var(--ink)" : "transparent", color: filter === f.id ? "white" : "var(--ink-2)" }}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Notification list */}
      {filtered.length === 0 ? (
        <div className="text-center py-16" style={{ color: "var(--muted)" }}>
          <Inbox size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm font-medium">
            {filter === "unread" ? "No unread notifications" : filter === "all" ? "No notifications yet" : "No notifications of this type"}
          </p>
          <p className="text-xs mt-1">Notifications appear when tasks are assigned to you or you&apos;re tagged in DSM notes.</p>
        </div>
      ) : (
        <div className="space-y-1.5">
          {filtered.map((n) => {
            const isTask = n.type === "task_assigned";
            const isDsm = n.type === "dsm_mention";
            return (
              <div key={n.id}
                onClick={() => {
                  if (!n.isRead) onMarkRead(n.id);
                  if (isTask && n.metadata?.taskId && onOpenTask) onOpenTask(n.metadata.taskId);
                }}
                className="flex items-start gap-3 px-4 py-3 rounded-xl border cursor-pointer hover:shadow-sm transition"
                style={{
                  background: n.isRead ? "var(--surface)" : "var(--accent-soft)",
                  borderColor: n.isRead ? "var(--line)" : "var(--accent)",
                  borderWidth: n.isRead ? 1 : "1.5px",
                }}>
                {/* Icon */}
                <div className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-0.5"
                  style={{
                    background: isTask ? "#DBEAFE" : isDsm ? "#FEF3C7" : "var(--surface-2)",
                    color: isTask ? "#1E40AF" : isDsm ? "#92400E" : "var(--muted)",
                  }}>
                  {isTask ? <ListTodo size={15} /> : <AtSign size={15} />}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-semibold" style={{ color: "var(--ink)" }}>{n.title}</span>
                    {!n.isRead && (
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: "var(--accent)" }} />
                    )}
                  </div>
                  <p className="text-[12px] mt-0.5 leading-relaxed" style={{ color: "var(--ink-2)" }}>
                    {n.message}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full"
                      style={{
                        background: isTask ? "#DBEAFE" : "#FEF3C7",
                        color: isTask ? "#1E40AF" : "#92400E",
                      }}>
                      {isTask ? "Task" : "DSM Tag"}
                    </span>
                    <span className="text-[10px]" style={{ color: "var(--muted)" }}>
                      from {senderName(n.createdBy)}
                    </span>
                    <span className="text-[10px]" style={{ color: "var(--muted)" }}>
                      &middot; {timeAgo(n.createdAt)}
                    </span>
                  </div>
                </div>

                {/* Arrow for task notifications */}
                {isTask && (
                  <ChevronRight size={16} className="shrink-0 mt-2" style={{ color: "var(--muted)" }} />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

/* ------------------------------ DSM VIEW (spreadsheet) --------------------- */

/* helper: render note text with @mentions highlighted */
const renderNoteWithMentions = (text, allUsers) => {
  if (!text) return null;
  const parts = text.split(/(@\w+(?:\s\w+)?)/g);
  return parts.map((part, i) => {
    if (part.startsWith("@")) {
      const nameQuery = part.slice(1).toLowerCase();
      const matched = allUsers.find((u) => u.name.toLowerCase() === nameQuery || u.name.toLowerCase().split(" ")[0] === nameQuery);
      return (
        <span key={i} className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded text-[11px] font-medium"
          style={{ background: "var(--accent-soft)", color: "var(--accent)" }}>
          <AtSign size={10} />{part.slice(1)}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });
};

/* Mention dropdown for textarea */
const MentionTextarea = ({ value, onChange, placeholder, rows, className, style, allUsers, readOnly }) => {
  const [mentionQuery, setMentionQuery] = useState("");
  const [showMentions, setShowMentions] = useState(false);
  const [mentionPos, setMentionPos] = useState(0);
  const textareaRef = useRef(null);

  const handleChange = (e) => {
    const val = e.target.value;
    onChange(val);

    // detect @mention
    const cursorPos = e.target.selectionStart;
    const textBeforeCursor = val.slice(0, cursorPos);
    const atMatch = textBeforeCursor.match(/@(\w*)$/);
    if (atMatch) {
      setMentionQuery(atMatch[1].toLowerCase());
      setMentionPos(cursorPos);
      setShowMentions(true);
    } else {
      setShowMentions(false);
    }
  };

  const insertMention = (user) => {
    const before = value.slice(0, mentionPos);
    const atIdx = before.lastIndexOf("@");
    const after = value.slice(mentionPos);
    const firstName = user.name.split(" ")[0].toLowerCase();
    const newVal = before.slice(0, atIdx) + "@" + firstName + " " + after;
    onChange(newVal);
    setShowMentions(false);
    textareaRef.current?.focus();
  };

  const filteredUsers = allUsers.filter((u) =>
    !mentionQuery || u.name.toLowerCase().includes(mentionQuery) || u.name.split(" ")[0].toLowerCase().startsWith(mentionQuery)
  );

  if (readOnly) {
    return (
      <div className={className} style={{ ...style, minHeight: rows * 24, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
        {renderNoteWithMentions(value, allUsers) || <span style={{ color: "var(--muted)" }}>—</span>}
      </div>
    );
  }

  return (
    <div className="relative">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        onBlur={() => setTimeout(() => setShowMentions(false), 200)}
        placeholder={placeholder}
        rows={rows}
        className={className}
        style={style}
      />
      {showMentions && filteredUsers.length > 0 && (
        <div className="absolute z-30 left-0 mt-1 w-48 rounded-lg border shadow-lg overflow-hidden"
          style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
          {filteredUsers.slice(0, 6).map((u) => (
            <button key={u.email} onMouseDown={(e) => { e.preventDefault(); insertMention(u); }}
              className="w-full px-3 py-2 text-left text-[12px] hover:bg-[var(--surface-2)] flex items-center gap-2 transition"
              style={{ color: "var(--ink)" }}>
              <span className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-semibold text-white shrink-0"
                style={{ background: "var(--accent)" }}>
                {u.name.charAt(0).toUpperCase()}
              </span>
              <span className="truncate">{u.name}</span>
              <span className="text-[10px] ml-auto" style={{ color: "var(--muted)" }}>{u.role === "admin" ? "Lead" : "Member"}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const DSMView = ({ merchants, members, leads, currentUser, reloadMerchants, isAdmin, onMentionNotify }) => {
  const [entries, setEntries] = useState([]);
  const [saving, setSaving] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMerchant, setMobileMerchant] = useState(0);
  const [importing, setImporting] = useState(false);
  const [importPreview, setImportPreview] = useState(null);
  const debounceTimers = useRef({});
  const fileInputRef = useRef(null);

  // --- Month-wise navigation ---
  const today = new Date();
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth()); // 0-indexed

  // --- View mode: "sheet" or "note" (single date) ---
  const [viewMode, setViewMode] = useState("sheet"); // "sheet" | "note"
  const [selectedDate, setSelectedDate] = useState(today.toISOString().split("T")[0]);

  // --- Add merchant modal ---
  const [showAddMerchant, setShowAddMerchant] = useState(false);
  const [newMerchantName, setNewMerchantName] = useState("");
  const [addingMerchant, setAddingMerchant] = useState(false);

  // --- Delete merchant confirm ---
  const [deletingMerchantId, setDeletingMerchantId] = useState(null);

  const allUsers = useMemo(() => [...leads, ...members], [leads, members]);

  const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // dates for selected month
  const dates = useMemo(() => {
    const arr = [];
    const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
    for (let d = daysInMonth; d >= 1; d--) {
      const iso = `${selectedYear}-${String(selectedMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      arr.push(iso);
    }
    return arr; // newest first
  }, [selectedYear, selectedMonth]);

  // load entries for selected month
  const loadEntries = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchDsmEntries(dates[dates.length - 1], dates[0]);
      setEntries(data);
    } catch (err) {
      console.error("Failed to load DSM entries:", err);
    }
    setLoading(false);
  }, [dates]);

  useEffect(() => { loadEntries(); }, [loadEntries]);

  const getNote = (merchantId, date) => {
    const e = entries.find((x) => x.merchantId === merchantId && x.entryDate === date);
    return e?.notes || "";
  };

  // track mentions already notified to avoid re-sending on each keystroke
  const sentMentions = useRef({});

  const handleNoteChange = (merchantId, date, value) => {
    if (!isAdmin) return;
    const oldNote = getNote(merchantId, date);

    setEntries((prev) => {
      const idx = prev.findIndex((x) => x.merchantId === merchantId && x.entryDate === date);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], notes: value };
        return updated;
      }
      return [...prev, { merchantId, entryDate: date, notes: value, createdBy: currentUser.email }];
    });

    const key = `${merchantId}-${date}`;
    clearTimeout(debounceTimers.current[key]);
    debounceTimers.current[key] = setTimeout(async () => {
      setSaving((s) => ({ ...s, [key]: true }));
      try {
        await upsertDsmEntry({ merchantId, entryDate: date, notes: value, createdBy: currentUser.email });

        // detect new @mentions and notify
        if (onMentionNotify) {
          const oldMentions = (oldNote.match(/@(\w+)/g) || []).map((m) => m.slice(1).toLowerCase());
          const newMentions = (value.match(/@(\w+)/g) || []).map((m) => m.slice(1).toLowerCase());
          const added = newMentions.filter((m) => !oldMentions.includes(m));
          const merchant = merchants.find((mx) => mx.id === merchantId);
          const notifs = [];
          for (const mention of added) {
            const mentionKey = `${key}-${mention}`;
            if (sentMentions.current[mentionKey]) continue;
            const matchedUser = allUsers.find((u) =>
              u.name.toLowerCase() === mention || u.name.split(" ")[0].toLowerCase() === mention
            );
            if (matchedUser && matchedUser.email !== currentUser.email) {
              sentMentions.current[mentionKey] = true;
              notifs.push({
                userEmail: matchedUser.email,
                type: "dsm_mention",
                title: `${currentUser.name} tagged you in DSM`,
                message: `${merchant?.name || "Unknown"} — ${date}: "${value.slice(0, 120)}"`,
                metadata: { merchantId, merchantName: merchant?.name, entryDate: date, mentionedBy: currentUser.name },
                createdBy: currentUser.email,
              });
            }
          }
          if (notifs.length) onMentionNotify(notifs);
        }
      } catch (err) {
        console.error("Failed to save DSM entry:", err);
      }
      setSaving((s) => ({ ...s, [key]: false }));
    }, 800);
  };

  const fmtShortDate = (iso) => {
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  };

  const fmtDayName = (iso) => {
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("en-GB", { weekday: "short" });
  };

  const fmtFullDate = (iso) => {
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  };

  const isTodayDate = (iso) => iso === new Date().toISOString().split("T")[0];

  // filtered merchants
  const filtered = merchants.filter((m) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    if (m.name.toLowerCase().includes(q)) return true;
    return entries.some((e) => e.merchantId === m.id && e.notes.toLowerCase().includes(q));
  });

  // --- Add merchant ---
  const handleAddMerchant = async () => {
    if (!newMerchantName.trim()) return;
    setAddingMerchant(true);
    try {
      await addMerchant(newMerchantName.trim());
      await reloadMerchants();
      setNewMerchantName("");
      setShowAddMerchant(false);
    } catch (err) {
      console.error("Failed to add merchant:", err);
    }
    setAddingMerchant(false);
  };

  // --- Delete merchant ---
  const handleDeleteMerchant = async (id) => {
    try {
      await deleteMerchant(id);
      await reloadMerchants();
      setDeletingMerchantId(null);
    } catch (err) {
      console.error("Failed to delete merchant:", err);
    }
  };

  // --- Month navigation ---
  const goToPrevMonth = () => {
    if (selectedMonth === 0) { setSelectedMonth(11); setSelectedYear((y) => y - 1); }
    else setSelectedMonth((m) => m - 1);
  };
  const goToNextMonth = () => {
    if (selectedMonth === 11) { setSelectedMonth(0); setSelectedYear((y) => y + 1); }
    else setSelectedMonth((m) => m + 1);
  };

  // --- CSV IMPORT ---
  const parseDsmDate = (raw) => {
    if (!raw) return null;
    const s = raw.trim();
    const months = { jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06", jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12" };
    const match = s.match(/^(\d{1,2})[- ]([A-Za-z]{3})(?:[- ](\d{2,4}))?$/);
    if (match) {
      const day = match[1].padStart(2, "0");
      const mon = months[match[2].toLowerCase()];
      if (!mon) return null;
      let year = match[3];
      if (!year) year = new Date().getFullYear().toString();
      if (year.length === 2) year = "20" + year;
      return `${year}-${mon}-${day}`;
    }
    const d = new Date(s);
    if (!isNaN(d.getTime())) return d.toISOString().split("T")[0];
    return null;
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target.result;
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      if (lines.length < 2) return;

      const headers = parseCSVRow(lines[0]);
      const merchantNames = headers.slice(1).map((h) => h.trim()).filter(Boolean);

      const rows = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = parseCSVRow(lines[i]);
        const date = parseDsmDate(cols[0]);
        if (!date) continue;
        const cells = {};
        merchantNames.forEach((name, idx) => {
          const val = (cols[idx + 1] || "").trim();
          if (val) cells[name] = val;
        });
        if (Object.keys(cells).length) rows.push({ date, cells });
      }

      setImportPreview({ merchantNames, rows, totalCells: rows.reduce((a, r) => a + Object.keys(r.cells).length, 0) });
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const doImport = async () => {
    if (!importPreview) return;
    setImporting(true);
    try {
      const existingNames = merchants.map((m) => m.name.toLowerCase());
      const newMerchantNames = importPreview.merchantNames.filter((n) => !existingNames.includes(n.toLowerCase()));
      for (const name of newMerchantNames) {
        await addMerchant(name);
      }
      if (newMerchantNames.length) await reloadMerchants();

      const allMerchants = await fetchMerchants();
      const nameToId = {};
      allMerchants.forEach((m) => { nameToId[m.name.toLowerCase()] = m.id; });

      const dedupMap = {};
      for (const row of importPreview.rows) {
        for (const [name, notes] of Object.entries(row.cells)) {
          const mid = nameToId[name.toLowerCase()];
          if (!mid) continue;
          const key = `${mid}|${row.date}`;
          if (dedupMap[key]) {
            dedupMap[key].notes += "\n" + notes;
          } else {
            dedupMap[key] = { merchantId: mid, entryDate: row.date, notes, createdBy: currentUser.email };
          }
        }
      }
      const batch = Object.values(dedupMap);
      for (const entry of batch) {
        await upsertDsmEntry(entry);
      }

      await reloadMerchants();
      await loadEntries();
      setImportPreview(null);
    } catch (err) {
      console.error("CSV import failed:", err);
    }
    setImporting(false);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl tracking-tight" style={{ color: "var(--ink)" }}>
            <em className="italic font-normal">Daily</em> standup
          </h1>
          <p className="text-[12.5px] mt-1" style={{ color: "var(--muted)" }}>
            {filtered.length} merchant{filtered.length !== 1 ? "s" : ""} &middot; {MONTH_NAMES[selectedMonth]} {selectedYear}
            {!isAdmin && <span className="ml-1">&middot; view only</span>}
          </p>
        </div>
        {isAdmin && (
          <div className="flex items-center gap-2">
            <button onClick={() => setShowAddMerchant(true)}
              className="px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5"
              style={{ borderColor: "var(--line-2)", color: "var(--ink-2)", background: "var(--surface)" }}>
              <PlusCircle size={13} /> Add Merchant
            </button>
            <button onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5"
              style={{ borderColor: "var(--line-2)", color: "var(--ink-2)", background: "var(--surface)" }}>
              <ArrowUpRight size={13} className="rotate-180" /> Import CSV
            </button>
            <input ref={fileInputRef} type="file" accept=".csv" className="hidden" onChange={handleFileSelect} />
          </div>
        )}
      </div>

      {/* Month tabs + View toggle */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Month navigation */}
        <div className="flex items-center gap-1">
          <button onClick={goToPrevMonth} className="p-1.5 rounded-lg border hover:bg-[var(--surface-2)] transition"
            style={{ borderColor: "var(--line-2)" }}>
            <ChevronLeft size={14} style={{ color: "var(--ink-2)" }} />
          </button>
          <div className="flex gap-0.5 overflow-x-auto px-1">
            {MONTH_SHORT.map((m, i) => (
              <button key={i} onClick={() => setSelectedMonth(i)}
                className="px-2 py-1.5 rounded-md text-[11px] font-medium whitespace-nowrap transition"
                style={{
                  background: i === selectedMonth ? "var(--ink)" : "transparent",
                  color: i === selectedMonth ? "white" : "var(--ink-2)",
                }}>
                {m}
              </button>
            ))}
          </div>
          <button onClick={goToNextMonth} className="p-1.5 rounded-lg border hover:bg-[var(--surface-2)] transition"
            style={{ borderColor: "var(--line-2)" }}>
            <ChevronRight size={14} style={{ color: "var(--ink-2)" }} />
          </button>
          {/* Year selector */}
          <select value={selectedYear} onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="ml-1 px-2 py-1.5 rounded-lg border text-[11px] font-medium bg-[var(--surface)]"
            style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>
            {[selectedYear - 1, selectedYear, selectedYear + 1].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* View mode toggle */}
        <div className="inline-flex rounded-lg border p-0.5" style={{ borderColor: "var(--line-2)", background: "var(--surface)" }}>
          <button onClick={() => setViewMode("sheet")}
            className="px-2.5 py-1 rounded-md text-[11px] font-medium inline-flex items-center gap-1"
            style={{ background: viewMode === "sheet" ? "var(--ink)" : "transparent", color: viewMode === "sheet" ? "white" : "var(--ink-2)" }}>
            <Grid3X3 size={12} /> Sheet
          </button>
          <button onClick={() => setViewMode("note")}
            className="px-2.5 py-1 rounded-md text-[11px] font-medium inline-flex items-center gap-1"
            style={{ background: viewMode === "note" ? "var(--ink)" : "transparent", color: viewMode === "note" ? "white" : "var(--ink-2)" }}>
            <FileText size={12} /> Note
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[160px] max-w-xs relative">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: "var(--muted)" }} />
          <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search merchants or notes..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg border text-sm bg-[var(--surface)]"
            style={{ borderColor: "var(--line-2)" }} />
        </div>
        {viewMode === "note" && (
          <div className="flex items-center gap-2">
            <CalendarDays size={14} style={{ color: "var(--muted)" }} />
            <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)}
              className="px-2 py-1.5 rounded-lg border text-[12px] bg-[var(--surface)]"
              style={{ borderColor: "var(--line-2)", color: "var(--ink)" }} />
            <button onClick={() => setSelectedDate(new Date().toISOString().split("T")[0])}
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium"
              style={{ background: "var(--accent-soft)", color: "var(--accent)" }}>
              Today
            </button>
          </div>
        )}
      </div>

      {/* Add Merchant Modal */}
      {showAddMerchant && isAdmin && (
        <div className="rounded-xl border p-4 space-y-3" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold" style={{ color: "var(--ink)" }}>Add New Merchant Column</h3>
            <button onClick={() => setShowAddMerchant(false)} className="p-1 rounded hover:bg-[var(--surface-2)]">
              <X size={14} style={{ color: "var(--ink-2)" }} />
            </button>
          </div>
          <div className="flex gap-2">
            <input value={newMerchantName} onChange={(e) => setNewMerchantName(e.target.value)}
              placeholder="Merchant name..."
              onKeyDown={(e) => e.key === "Enter" && handleAddMerchant()}
              className="flex-1 px-3 py-1.5 rounded-lg border text-sm bg-[var(--surface)]"
              style={{ borderColor: "var(--line-2)" }} />
            <button onClick={handleAddMerchant} disabled={addingMerchant || !newMerchantName.trim()}
              className="px-4 py-1.5 rounded-lg text-white text-xs font-medium"
              style={{ background: addingMerchant || !newMerchantName.trim() ? "var(--muted)" : "var(--accent)" }}>
              {addingMerchant ? "Adding..." : "Add"}
            </button>
          </div>
        </div>
      )}

      {/* Delete Merchant Confirmation */}
      {deletingMerchantId && isAdmin && (
        <div className="rounded-xl border p-4 space-y-3" style={{ background: "#FEF2F2", borderColor: "#FECACA" }}>
          <p className="text-sm" style={{ color: "var(--danger)" }}>
            Delete <strong>{merchants.find((m) => m.id === deletingMerchantId)?.name}</strong>? This will remove all DSM entries for this merchant.
          </p>
          <div className="flex gap-2">
            <button onClick={() => handleDeleteMerchant(deletingMerchantId)}
              className="px-3 py-1.5 rounded-lg text-white text-xs font-medium"
              style={{ background: "var(--danger)" }}>
              Delete
            </button>
            <button onClick={() => setDeletingMerchantId(null)}
              className="px-3 py-1.5 rounded-lg border text-xs font-medium"
              style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* CSV Import Preview Modal */}
      {importPreview && (
        <div className="rounded-xl border p-4 space-y-3" style={{ background: "#FFFBEB", borderColor: "#FCD34D" }}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold" style={{ color: "var(--ink)" }}>CSV Import Preview</h3>
            <button onClick={() => setImportPreview(null)} className="p-1 rounded hover:bg-white">
              <X size={14} style={{ color: "var(--ink-2)" }} />
            </button>
          </div>
          <div className="text-[12.5px] space-y-1" style={{ color: "var(--ink-2)" }}>
            <p><strong>{importPreview.merchantNames.length}</strong> merchants: {importPreview.merchantNames.join(", ")}</p>
            <p><strong>{importPreview.rows.length}</strong> dates with data</p>
            <p><strong>{importPreview.totalCells}</strong> total cells to import</p>
            {importPreview.merchantNames.filter((n) => !merchants.find((m) => m.name.toLowerCase() === n.toLowerCase())).length > 0 && (
              <p style={{ color: "#B45309" }}>
                New merchants will be created: {importPreview.merchantNames.filter((n) => !merchants.find((m) => m.name.toLowerCase() === n.toLowerCase())).join(", ")}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <button onClick={doImport} disabled={importing}
              className="px-3 py-1.5 rounded-lg text-white text-xs font-medium inline-flex items-center gap-1.5"
              style={{ background: importing ? "var(--muted)" : "var(--accent)" }}>
              {importing ? "Importing..." : "Import"}
            </button>
            <button onClick={() => setImportPreview(null)} className="px-3 py-1.5 rounded-lg border text-xs font-medium"
              style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* ========= NOTE VIEW (single date) ========= */}
      {viewMode === "note" && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 px-1">
            <CalendarDays size={16} style={{ color: "var(--accent)" }} />
            <h2 className="text-lg font-semibold" style={{ color: "var(--ink)" }}>{fmtFullDate(selectedDate)}</h2>
            {isTodayDate(selectedDate) && (
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full" style={{ background: "#D1FAE5", color: "#065F46" }}>Today</span>
            )}
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-12" style={{ color: "var(--muted)" }}>
              <Store size={32} className="mx-auto mb-2 opacity-40" />
              <p className="text-sm">{merchants.length === 0 ? "No merchants yet. Add them in Settings." : "No matches."}</p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {filtered.map((m) => {
                const pc = PHASE_COLORS[m.phase] || PHASE_COLORS.Development;
                const note = getNote(m.id, selectedDate);
                const key = `${m.id}-${selectedDate}`;
                return (
                  <div key={m.id} className="rounded-xl border p-4 space-y-2"
                    style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Store size={14} style={{ color: "var(--accent)" }} />
                        <span className="text-sm font-semibold" style={{ color: "var(--ink)" }}>{m.name}</span>
                        <span className="text-[9px] font-medium px-1.5 py-0.5 rounded-full" style={{ background: pc.bg, color: pc.fg }}>{m.phase}</span>
                      </div>
                      {saving[key] && <span className="text-[9px]" style={{ color: "var(--muted)" }}>saving...</span>}
                    </div>
                    <MentionTextarea
                      value={note}
                      onChange={(val) => handleNoteChange(m.id, selectedDate, val)}
                      placeholder={isAdmin ? "Add notes... (type @ to mention)" : "No notes for this date"}
                      rows={3}
                      allUsers={allUsers}
                      readOnly={!isAdmin}
                      className="w-full text-[13px] leading-relaxed px-3 py-2 rounded-lg bg-[var(--surface-2)] border resize-none focus:outline-none focus:ring-1"
                      style={{ borderColor: "var(--line-2)", color: "var(--ink)" }}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ========= SHEET VIEW ========= */}
      {viewMode === "sheet" && (
        <>
          {/* DESKTOP: spreadsheet grid */}
          <div className="hidden md:block rounded-xl border overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse" style={{ minWidth: Math.max(600, filtered.length * 180 + 100) }}>
                <thead>
                  <tr>
                    <th className="sticky left-0 z-10 px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider border-b border-r"
                      style={{ background: "var(--surface-2)", color: "var(--muted)", borderColor: "var(--line)", width: 90 }}>
                      Date
                    </th>
                    {filtered.map((m) => {
                      const pc = PHASE_COLORS[m.phase] || PHASE_COLORS.Development;
                      return (
                        <th key={m.id} className="px-2 py-2.5 text-left text-[11.5px] font-semibold border-b border-r"
                          style={{ background: "var(--surface-2)", color: "var(--ink)", borderColor: "var(--line)", minWidth: 170 }}>
                          <div className="flex items-center gap-1.5">
                            {m.name}
                            <span className="text-[9px] font-medium px-1 py-0.5 rounded-full" style={{ background: pc.bg, color: pc.fg }}>{m.phase}</span>
                            {isAdmin && (
                              <button onClick={() => setDeletingMerchantId(m.id)}
                                className="ml-auto p-0.5 rounded hover:bg-red-50 opacity-0 group-hover:opacity-100 transition"
                                title="Remove merchant column">
                                <X size={11} style={{ color: "var(--danger)" }} />
                              </button>
                            )}
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {dates.map((date) => (
                    <tr key={date} className="group" style={{ background: isTodayDate(date) ? "#FFFBEB" : "transparent" }}>
                      <td className="sticky left-0 z-10 px-3 py-1 border-b border-r align-top"
                        style={{ background: isTodayDate(date) ? "#FFFBEB" : "var(--surface)", borderColor: "var(--line)" }}>
                        <div className="text-[12px] font-semibold whitespace-nowrap" style={{ color: isTodayDate(date) ? "var(--accent)" : "var(--ink)" }}>
                          {fmtShortDate(date)}
                        </div>
                        <div className="text-[10px]" style={{ color: "var(--muted)" }}>{fmtDayName(date)}</div>
                      </td>
                      {filtered.map((m) => {
                        const key = `${m.id}-${date}`;
                        return (
                          <td key={key} className="px-1 py-1 border-b border-r align-top" style={{ borderColor: "var(--line)" }}>
                            <MentionTextarea
                              value={getNote(m.id, date)}
                              onChange={(val) => handleNoteChange(m.id, date, val)}
                              placeholder="—"
                              rows={2}
                              allUsers={allUsers}
                              readOnly={!isAdmin}
                              className="w-full text-[12px] leading-relaxed px-2 py-1.5 rounded border-transparent bg-transparent resize-none focus:outline-none focus:bg-[var(--surface-2)] focus:border-[var(--line-2)] hover:bg-[var(--surface-2)] transition"
                              style={{ color: "var(--ink)", border: "1px solid transparent" }}
                            />
                            {saving[key] && (
                              <span className="text-[9px] px-1" style={{ color: "var(--muted)" }}>saving...</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* MOBILE: card layout — one merchant at a time */}
          <div className="md:hidden space-y-3">
            {/* Merchant swiper */}
            <div className="flex items-center gap-2">
              <button onClick={() => setMobileMerchant((p) => Math.max(0, p - 1))}
                disabled={mobileMerchant === 0}
                className="p-1.5 rounded-lg border"
                style={{ borderColor: "var(--line-2)", opacity: mobileMerchant === 0 ? 0.3 : 1 }}>
                <ChevronLeft size={16} style={{ color: "var(--ink-2)" }} />
              </button>

              <div className="flex-1 overflow-x-auto">
                <div className="flex gap-1.5 px-1">
                  {filtered.map((m, i) => (
                    <button key={m.id} onClick={() => setMobileMerchant(i)}
                      className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 transition"
                      style={{
                        background: i === mobileMerchant ? "var(--ink)" : "var(--surface)",
                        color: i === mobileMerchant ? "white" : "var(--ink-2)",
                        border: `1px solid ${i === mobileMerchant ? "var(--ink)" : "var(--line-2)"}`,
                      }}>
                      {m.name}
                    </button>
                  ))}
                </div>
              </div>

              <button onClick={() => setMobileMerchant((p) => Math.min(filtered.length - 1, p + 1))}
                disabled={mobileMerchant >= filtered.length - 1}
                className="p-1.5 rounded-lg border"
                style={{ borderColor: "var(--line-2)", opacity: mobileMerchant >= filtered.length - 1 ? 0.3 : 1 }}>
                <ChevronRight size={16} style={{ color: "var(--ink-2)" }} />
              </button>
            </div>

            {/* Active merchant phase */}
            {filtered[mobileMerchant] && (() => {
              const m = filtered[mobileMerchant];
              const pc = PHASE_COLORS[m.phase] || PHASE_COLORS.Development;
              return (
                <div className="flex items-center gap-2 px-1">
                  <Store size={14} style={{ color: "var(--accent)" }} />
                  <span className="text-sm font-semibold" style={{ color: "var(--ink)" }}>{m.name}</span>
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full" style={{ background: pc.bg, color: pc.fg }}>{m.phase}</span>
                  {isAdmin && (
                    <button onClick={() => setDeletingMerchantId(m.id)} className="ml-auto p-1 rounded hover:bg-red-50"
                      title="Remove merchant">
                      <Trash2 size={13} style={{ color: "var(--danger)" }} />
                    </button>
                  )}
                </div>
              );
            })()}

            {/* Date rows for active merchant */}
            {filtered[mobileMerchant] && (
              <div className="space-y-1.5">
                {dates.map((date) => {
                  const m = filtered[mobileMerchant];
                  const key = `${m.id}-${date}`;
                  return (
                    <div key={date} className="rounded-lg border px-3 py-2"
                      style={{ background: isTodayDate(date) ? "#FFFBEB" : "var(--surface)", borderColor: "var(--line)" }}>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-[12px] font-semibold" style={{ color: isTodayDate(date) ? "var(--accent)" : "var(--ink)" }}>
                            {fmtShortDate(date)}
                          </span>
                          <span className="text-[10px]" style={{ color: "var(--muted)" }}>{fmtDayName(date)}</span>
                          {isTodayDate(date) && (
                            <span className="text-[9px] font-medium px-1.5 py-0.5 rounded-full" style={{ background: "#D1FAE5", color: "#065F46" }}>Today</span>
                          )}
                        </div>
                        {saving[key] && <span className="text-[9px]" style={{ color: "var(--muted)" }}>saving...</span>}
                      </div>
                      <MentionTextarea
                        value={getNote(m.id, date)}
                        onChange={(val) => handleNoteChange(m.id, date, val)}
                        placeholder={isAdmin ? "Add notes... (type @ to mention)" : "No notes"}
                        rows={2}
                        allUsers={allUsers}
                        readOnly={!isAdmin}
                        className="w-full text-[13px] leading-relaxed px-2 py-1.5 rounded-lg bg-[var(--surface-2)] border resize-none focus:outline-none focus:ring-1"
                        style={{ borderColor: "var(--line-2)", color: "var(--ink)" }}
                      />
                    </div>
                  );
                })}
              </div>
            )}

            {filtered.length === 0 && (
              <div className="text-center py-12" style={{ color: "var(--muted)" }}>
                <Store size={32} className="mx-auto mb-2 opacity-40" />
                <p className="text-sm">{merchants.length === 0 ? "No merchants yet. Add them in Settings." : "No matches."}</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

/* --- CSV row parser (handles quoted fields with commas/newlines) --- */
function parseCSVRow(line) {
  const result = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') { current += '"'; i++; }
      else if (ch === '"') { inQuotes = false; }
      else { current += ch; }
    } else {
      if (ch === '"') { inQuotes = true; }
      else if (ch === ",") { result.push(current); current = ""; }
      else { current += ch; }
    }
  }
  result.push(current);
  return result;
}

/* ------------------------------ SANITY CHECKLIST --------------------------- */

const SANITY_CATEGORIES = [
  "USER EXPERIENCE", "ANALYTICS & EVENTS", "PIXELS & TRACKING",
  "ROUTER & TRAFFIC ALLOCATION", "URL & REDIRECT HANDLING", "UTM & ATTRIBUTION",
  "INFRASTRUCTURE & DEVOPS", "SEO & CONTENT", "GK CHECKOUT", "3RD PARTY INTEGRATIONS",
];

const CATEGORY_COLORS = {
  "USER EXPERIENCE":             { bg: "#DBEAFE", fg: "#1E40AF", icon: "👤" },
  "ANALYTICS & EVENTS":          { bg: "#FEF3C7", fg: "#92400E", icon: "📊" },
  "PIXELS & TRACKING":           { bg: "#EDE9FE", fg: "#5B21B6", icon: "🎯" },
  "ROUTER & TRAFFIC ALLOCATION": { bg: "#FED7AA", fg: "#9A3412", icon: "🔀" },
  "URL & REDIRECT HANDLING":     { bg: "#E0F2FE", fg: "#0C4A6E", icon: "🔗" },
  "UTM & ATTRIBUTION":           { bg: "#F3E8FF", fg: "#6B21A8", icon: "🏷️" },
  "INFRASTRUCTURE & DEVOPS":     { bg: "#F3F4F6", fg: "#374151", icon: "⚙️" },
  "SEO & CONTENT":               { bg: "#D1FAE5", fg: "#065F46", icon: "🔍" },
  "GK CHECKOUT":                 { bg: "#FCE7F3", fg: "#9D174D", icon: "💳" },
  "3RD PARTY INTEGRATIONS":      { bg: "#FEF9C3", fg: "#854D0E", icon: "🔌" },
};

const PRIORITY_COLORS = { P0: { bg: "#FEE2E2", fg: "#991B1B" }, P1: { bg: "#FEF3C7", fg: "#92400E" }, P2: { bg: "#F3F4F6", fg: "#6B7280" } };
const STATUS_LABELS = { pending: "Pending", pass: "Pass", fail: "Fail", blocked: "Blocked", na: "N/A" };
const STATUS_COLORS = {
  pending: { bg: "#F3F4F6", fg: "#6B7280" }, pass: { bg: "#D1FAE5", fg: "#065F46" },
  fail: { bg: "#FEE2E2", fg: "#991B1B" }, blocked: { bg: "#FEF3C7", fg: "#92400E" }, na: { bg: "#F3F4F6", fg: "#9CA3AF" },
};

const JIRA_REGEX = /\b([A-Z][A-Z0-9]+-\d+)\b/g;
const JIRA_BASE = "https://prima.atlassian.net/browse/";

const linkifyJira = (text) => {
  if (!text) return null;
  const parts = [];
  let last = 0;
  let m;
  const re = new RegExp(JIRA_REGEX.source, "g");
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    parts.push(<a key={m.index} href={`${JIRA_BASE}${m[1]}`} target="_blank" rel="noopener noreferrer" className="underline font-medium" style={{ color: "var(--accent)" }}>{m[1]}</a>);
    last = re.lastIndex;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts.length ? parts : text;
};

const parseMinutes = (s) => { if (!s) return 0; const m = s.match(/(\d+)/); return m ? parseInt(m[1], 0) : 0; };

const MiniDonut = ({ counts, size = 22 }) => {
  const total = counts.pass + counts.fail + counts.blocked + counts.pending + counts.na;
  if (!total) return null;
  const r = size / 2 - 2;
  const cx = size / 2;
  const cy = size / 2;
  const segments = [
    { count: counts.pass, color: "#22C55E" },
    { count: counts.fail, color: "#EF4444" },
    { count: counts.blocked, color: "#F59E0B" },
    { count: counts.pending, color: "#D1D5DB" },
    { count: counts.na, color: "#E5E7EB" },
  ].filter((s) => s.count > 0);
  let startAngle = -90;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {segments.map((seg, i) => {
        const angle = (seg.count / total) * 360;
        const endAngle = startAngle + angle;
        const largeArc = angle > 180 ? 1 : 0;
        const x1 = cx + r * Math.cos((startAngle * Math.PI) / 180);
        const y1 = cy + r * Math.sin((startAngle * Math.PI) / 180);
        const x2 = cx + r * Math.cos((endAngle * Math.PI) / 180);
        const y2 = cy + r * Math.sin((endAngle * Math.PI) / 180);
        const path = total === seg.count
          ? <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={seg.color} strokeWidth={3} />
          : <path key={i} d={`M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${largeArc},1 ${x2},${y2} Z`} fill={seg.color} />;
        startAngle = endAngle;
        return path;
      })}
      <circle cx={cx} cy={cy} r={r - 3} fill="var(--surface)" />
    </svg>
  );
};

/* Large ring chart for dashboard header */
const RingProgress = ({ stats, size = 120 }) => {
  const total = stats.total || 1;
  const done = stats.pass + stats.fail + stats.blocked + stats.na;
  const pct = Math.round((done / total) * 100);
  const r = size / 2 - 10;
  const circumference = 2 * Math.PI * r;

  const segments = [
    { count: stats.pass, color: "#22C55E" },
    { count: stats.fail, color: "#EF4444" },
    { count: stats.blocked, color: "#F59E0B" },
    { count: stats.na, color: "#D1D5DB" },
  ];

  let offset = 0;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--surface-2)" strokeWidth={10} />
        {segments.map((seg, i) => {
          if (!seg.count) return null;
          const segLen = (seg.count / total) * circumference;
          const el = (
            <circle key={i} cx={size/2} cy={size/2} r={r} fill="none"
              stroke={seg.color} strokeWidth={10} strokeLinecap="round"
              strokeDasharray={`${segLen} ${circumference - segLen}`}
              strokeDashoffset={-offset}
              style={{ transition: "stroke-dasharray 0.5s ease, stroke-dashoffset 0.5s ease" }}
            />
          );
          offset += segLen;
          return el;
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold" style={{ color: "var(--ink)" }}>{pct}%</span>
        <span className="text-[10px]" style={{ color: "var(--muted)" }}>{done}/{total}</span>
      </div>
    </div>
  );
};

const SanityView = ({ merchants, currentUser, isAdmin }) => {
  const [templates, setTemplates] = useState([]);
  const [runs, setRuns] = useState([]);
  const [items, setItems] = useState([]);
  const [selectedMerchant, setSelectedMerchant] = useState("");
  const [selectedRunId, setSelectedRunId] = useState("");
  const [liveType, setLiveType] = useState("after_live");
  const [applicableFilter, setApplicableFilter] = useState("All");
  const [collapsed, setCollapsed] = useState({});
  const [saving, setSaving] = useState({});
  const [showReport, setShowReport] = useState(false);
  const [reportText, setReportText] = useState("");
  const [compareMode, setCompareMode] = useState(false);
  const [compareRunId, setCompareRunId] = useState("");
  const [compareItems, setCompareItems] = useState([]);
  const [focusedRow, setFocusedRow] = useState(-1);
  const debounceTimers = useRef({});
  const rowRefs = useRef({});

  // Load templates on mount
  useEffect(() => { fetchChecklistTemplates().then(setTemplates).catch(console.error); }, []);

  // Load runs when merchant changes
  useEffect(() => {
    if (!selectedMerchant) { setRuns([]); setSelectedRunId(""); return; }
    fetchChecklistRuns(selectedMerchant).then((r) => { setRuns(r); if (r.length) setSelectedRunId(r[0].id); else setSelectedRunId(""); }).catch(console.error);
  }, [selectedMerchant]);

  // Load items when run changes
  useEffect(() => {
    if (!selectedRunId) { setItems([]); return; }
    fetchChecklistItems(selectedRunId).then(setItems).catch(console.error);
  }, [selectedRunId]);

  // Load compare items
  useEffect(() => {
    if (!compareRunId) { setCompareItems([]); return; }
    fetchChecklistItems(compareRunId).then(setCompareItems).catch(console.error);
  }, [compareRunId]);

  // Auto-select first merchant
  useEffect(() => {
    if (!selectedMerchant && merchants.length) setSelectedMerchant(merchants[0].id);
  }, [merchants, selectedMerchant]);

  const currentRun = runs.find((r) => r.id === selectedRunId);
  const merchantName = merchants.find((m) => m.id === selectedMerchant)?.name || "";

  // Filter items by liveType toggle and applicable_to filter
  const filtered = useMemo(() => {
    return items.filter((it) => {
      if (it.liveType !== liveType) return false;
      const appMatch = applicableFilter === "All" || it.applicableTo === "Both" || it.applicableTo === applicableFilter;
      return appMatch;
    });
  }, [items, applicableFilter, liveType]);

  // Group by category
  const grouped = useMemo(() => {
    const map = {};
    SANITY_CATEGORIES.forEach((c) => { map[c] = []; });
    filtered.forEach((it) => { if (map[it.category]) map[it.category].push(it); });
    return map;
  }, [filtered]);

  // Stats
  const stats = useMemo(() => {
    const s = { pass: 0, fail: 0, blocked: 0, na: 0, pending: 0, total: filtered.length };
    filtered.forEach((it) => { s[it.status] = (s[it.status] || 0) + 1; });
    return s;
  }, [filtered]);

  const estimatedMinutes = useMemo(() => {
    return filtered.filter((it) => it.status === "pending").reduce((acc, it) => acc + parseMinutes(it.estimatedTime), 0);
  }, [filtered]);

  const lastUpdated = useMemo(() => {
    if (!items.length) return null;
    let latest = items[0];
    items.forEach((it) => { if (it.updatedAt > latest.updatedAt) latest = it; });
    return latest;
  }, [items]);

  // Create new run — copies ALL templates (before + after), duplicating "both" items
  const handleNewRun = async () => {
    if (!selectedMerchant) return;
    const m = merchants.find((x) => x.id === selectedMerchant);
    const label = `${m?.name || "Merchant"} - Sanity - ${new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}`;
    try {
      const run = await createChecklistRun({ merchantId: selectedMerchant, runLabel: label, createdBy: currentUser.email });
      await createChecklistItemsFromTemplates(run.id, templates);
      const newRuns = await fetchChecklistRuns(selectedMerchant);
      setRuns(newRuns);
      setSelectedRunId(run.id);
    } catch (e) { console.error(e); }
  };

  // Update item with debounce
  const handleItemUpdate = (id, patch) => {
    setItems((prev) => prev.map((it) => it.id === id ? { ...it, ...patch, updatedBy: currentUser.email, updatedAt: new Date().toISOString() } : it));
    clearTimeout(debounceTimers.current[id]);
    debounceTimers.current[id] = setTimeout(async () => {
      setSaving((s) => ({ ...s, [id]: true }));
      await updateChecklistItem(id, { ...patch, updatedBy: currentUser.email }).catch(console.error);
      setSaving((s) => ({ ...s, [id]: false }));
    }, 600);
  };

  const handleStatusToggle = (item, newStatus) => {
    const status = item.status === newStatus ? "pending" : newStatus;
    handleItemUpdate(item.id, { status });
  };

  // Bulk actions
  const handleBulkNa = async (category) => {
    const catItems = grouped[category] || [];
    const ids = catItems.map((it) => it.id);
    setItems((prev) => prev.map((it) => ids.includes(it.id) ? { ...it, status: "na", updatedBy: currentUser.email } : it));
    await bulkUpdateChecklistItems(ids, { status: "na", updatedBy: currentUser.email }).catch(console.error);
  };

  const handleResetCategory = async (category) => {
    const catItems = grouped[category] || [];
    const ids = catItems.map((it) => it.id);
    setItems((prev) => prev.map((it) => ids.includes(it.id) ? { ...it, status: "pending", remarksQa: "", updatedBy: currentUser.email } : it));
    await bulkUpdateChecklistItems(ids, { status: "pending", remarksQa: "", updatedBy: currentUser.email }).catch(console.error);
  };

  // Generate report
  const generateReport = () => {
    const m = merchants.find((x) => x.id === selectedMerchant);
    const date = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    const typeLabel = liveType === "before_live" ? "Before Live" : "After Live";

    const passItems = filtered.filter((it) => it.status === "pass");
    const failItems = filtered.filter((it) => it.status === "fail");
    const blockedItems = filtered.filter((it) => it.status === "blocked");

    let report = `${m?.name || "Merchant"} — ${typeLabel} Sanity Status (${date})\n`;
    report += `~${stats.pass} Pass · ${stats.fail} Fail · ~${stats.blocked} Blocked · ${stats.na} N/A · ${stats.pending} Pending\n`;

    if (passItems.length) {
      report += `\nPass — Core Flow Stable:\n\n`;
      // Group pass items by category, summarize
      const passByCat = {};
      passItems.forEach((it) => { if (!passByCat[it.category]) passByCat[it.category] = []; passByCat[it.category].push(it); });
      Object.entries(passByCat).forEach(([, catItems]) => {
        if (catItems.length <= 3) {
          catItems.forEach((it) => { report += `  ${it.task}\n`; });
        } else {
          // Summarize: list first few, then combine related ones
          const names = catItems.map((it) => it.task);
          // Try to fit on fewer lines by joining short names
          let line = "  ";
          const lines = [];
          names.forEach((n, i) => {
            const short = n.length > 60 ? n.slice(0, 57) + "..." : n;
            if (line.length + short.length > 100) {
              lines.push(line);
              line = "  " + short + (i < names.length - 1 ? ", " : "");
            } else {
              line += short + (i < names.length - 1 ? ", " : "");
            }
          });
          if (line.trim()) lines.push(line);
          report += lines.join("\n") + "\n";
        }
      });
    }

    if (failItems.length) {
      report += `\n\nFail:\n\n`;
      failItems.forEach((it) => {
        const remarks = it.remarksQa ? ` — ${it.remarksQa}` : "";
        report += `  ${it.task}${remarks}\n`;
      });
    }

    if (blockedItems.length) {
      report += `\n\nBlocked:\n\n`;
      // Group blocked items by shared remarks
      const remarksMap = {};
      blockedItems.forEach((it) => {
        const key = it.remarksQa || "__none__";
        if (!remarksMap[key]) remarksMap[key] = [];
        remarksMap[key].push(it);
      });
      Object.entries(remarksMap).forEach(([remark, items]) => {
        if (items.length > 1 && remark !== "__none__") {
          report += `  ${items.map((it) => it.task).join(", ")} — ${remark}\n`;
        } else {
          items.forEach((it) => {
            const remarks = it.remarksQa ? ` — ${it.remarksQa}` : "";
            report += `  ${it.task}${remarks}\n`;
          });
        }
      });
    }

    setReportText(report);
    setShowReport(true);
  };

  // Keyboard navigation
  const flatItems = useMemo(() => {
    const result = [];
    SANITY_CATEGORIES.forEach((cat) => {
      if (!collapsed[cat] && grouped[cat]?.length) {
        grouped[cat].forEach((it) => result.push(it));
      }
    });
    return result;
  }, [grouped, collapsed]);

  useEffect(() => {
    const handler = (e) => {
      if (focusedRow < 0 || focusedRow >= flatItems.length) return;
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT") return;
      const item = flatItems[focusedRow];
      if (!item) return;
      if (e.key === "p" || e.key === "P") { e.preventDefault(); handleStatusToggle(item, "pass"); }
      else if (e.key === "f" || e.key === "F") { e.preventDefault(); handleStatusToggle(item, "fail"); }
      else if (e.key === "b" || e.key === "B") { e.preventDefault(); handleStatusToggle(item, "blocked"); }
      else if (e.key === "n" || e.key === "N") { e.preventDefault(); handleStatusToggle(item, "na"); }
      else if (e.key === "ArrowDown") { e.preventDefault(); setFocusedRow((r) => Math.min(r + 1, flatItems.length - 1)); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setFocusedRow((r) => Math.max(r - 1, 0)); }
      else if (e.key === "Escape") { setFocusedRow(-1); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [focusedRow, flatItems]);

  // Scroll focused row into view
  useEffect(() => {
    if (focusedRow >= 0 && flatItems[focusedRow]) {
      const el = rowRefs.current[flatItems[focusedRow].id];
      if (el) el.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [focusedRow, flatItems]);

  // Failed + blocked items for summary
  const failedItems = useMemo(() => filtered.filter((it) => it.status === "fail"), [filtered]);
  const blockedItemsList = useMemo(() => filtered.filter((it) => it.status === "blocked"), [filtered]);

  const failedGrouped = useMemo(() => {
    const map = {};
    failedItems.forEach((it) => { if (!map[it.category]) map[it.category] = []; map[it.category].push(it); });
    return map;
  }, [failedItems]);

  const copyFailedSummary = () => {
    let text = `SANITY CHECKLIST — FAILED ITEMS\nMerchant: ${merchantName} | ${liveType === "before_live" ? "Before" : "After"} Go-Live | ${new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}\nRun by: ${currentUser.email}\n${"─".repeat(40)}\n`;
    Object.entries(failedGrouped).forEach(([cat, items]) => {
      text += `\n${cat} (${items.length} failed)\n`;
      items.forEach((it) => { text += `  #${it.sNo}  ${it.task}${it.remarksQa ? ` — ${it.remarksQa}` : ""}\n`; });
    });
    text += `${"─".repeat(40)}\nTotal: ${stats.fail} failed / ${stats.total} items | ${stats.pass} passed | ${stats.na} N/A | ${stats.pending} pending`;
    navigator.clipboard.writeText(text);
  };

  // Compare logic
  const compareData = useMemo(() => {
    if (!compareItems.length || !items.length) return [];
    return items.map((itemB) => {
      const itemA = compareItems.find((a) => a.templateId === itemB.templateId);
      let change = "unchanged";
      if (itemA) {
        const wasGood = itemA.status === "pass";
        const wasBad = itemA.status === "fail" || itemA.status === "blocked" || itemA.status === "pending";
        const isGood = itemB.status === "pass";
        const isBad = itemB.status === "fail" || itemB.status === "blocked";
        if (wasBad && isGood) change = "improved";
        else if (wasGood && isBad) change = "regressed";
        else if ((itemA.status === "fail" || itemA.status === "blocked") && (itemB.status === "fail" || itemB.status === "blocked")) change = "still_failing";
      }
      return { ...itemB, statusA: itemA?.status || "pending", change };
    });
  }, [items, compareItems]);

  const [compareFilter, setCompareFilter] = useState("all");
  const [viewMode, setViewMode] = useState("category"); // "category" or "priority"
  const [statusFilter, setStatusFilter] = useState("all"); // "all", "pending", "pass", "fail", "blocked", "na"
  const [expandedRemarks, setExpandedRemarks] = useState({});

  // Priority stats
  const priorityStats = useMemo(() => {
    const ps = { P0: { total: 0, done: 0, fail: 0, blocked: 0, pass: 0, pending: 0, na: 0, items: [] }, P1: { total: 0, done: 0, fail: 0, blocked: 0, pass: 0, pending: 0, na: 0, items: [] }, P2: { total: 0, done: 0, fail: 0, blocked: 0, pass: 0, pending: 0, na: 0, items: [] } };
    filtered.forEach((it) => {
      const p = ps[it.priority] || ps.P2;
      p.total++;
      p[it.status] = (p[it.status] || 0) + 1;
      if (it.status !== "pending") p.done++;
      p.items.push(it);
    });
    return ps;
  }, [filtered]);

  // Status-filtered items for rendering
  const statusFiltered = useMemo(() => {
    if (statusFilter === "all") return filtered;
    return filtered.filter((it) => it.status === statusFilter);
  }, [filtered, statusFilter]);

  // Grouped for status-filtered
  const groupedFiltered = useMemo(() => {
    const map = {};
    SANITY_CATEGORIES.forEach((c) => { map[c] = []; });
    statusFiltered.forEach((it) => { if (map[it.category]) map[it.category].push(it); });
    return map;
  }, [statusFiltered]);

  // Sort categories by failures first
  const sortedCategories = useMemo(() => {
    return [...SANITY_CATEGORIES].sort((a, b) => {
      const aItems = grouped[a] || [];
      const bItems = grouped[b] || [];
      const aFail = aItems.filter((it) => it.status === "fail" || it.status === "blocked").length;
      const bFail = bItems.filter((it) => it.status === "fail" || it.status === "blocked").length;
      if (bFail !== aFail) return bFail - aFail;
      const aPending = aItems.filter((it) => it.status === "pending").length;
      const bPending = bItems.filter((it) => it.status === "pending").length;
      return bPending - aPending;
    });
  }, [grouped]);

  if (!merchants.length) {
    return (
      <div className="space-y-4">
        <h1 className="font-display text-3xl sm:text-4xl tracking-tight" style={{ color: "var(--ink)" }}>
          <em className="italic font-normal">Sanity</em> checklist
        </h1>
        <div className="text-center py-16" style={{ color: "var(--muted)" }}>
          <ShieldCheck size={40} className="mx-auto mb-3 opacity-40" />
          <p className="text-sm">No merchants yet. Add merchants in Settings or DSM first.</p>
        </div>
      </div>
    );
  }

  // Shared status button renderer for both desktop and mobile
  const renderStatusButtons = (item, size = "normal") => {
    const btns = [
      { key: "pass", label: "Pass", icon: Check, color: "#22C55E", activeBg: "#D1FAE5", activeBorder: "#86EFAC" },
      { key: "fail", label: "Fail", icon: X, color: "#EF4444", activeBg: "#FEE2E2", activeBorder: "#FCA5A5" },
      { key: "na", label: "N/A", icon: MinusCircle, color: "#9CA3AF", activeBg: "#F3F4F6", activeBorder: "#D1D5DB" },
      { key: "blocked", label: "Blocked", icon: AlertTriangle, color: "#F59E0B", activeBg: "#FEF3C7", activeBorder: "#FDE68A" },
    ];
    const isSmall = size === "small";
    return (
      <div className="flex gap-1.5">
        {btns.map((s) => {
          const active = item.status === s.key;
          const Icon = s.icon;
          return (
            <button key={s.key}
              onClick={(e) => { e.stopPropagation(); handleStatusToggle(item, s.key); }}
              className={`inline-flex items-center gap-1 rounded-full font-semibold transition-all ${isSmall ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]"}`}
              style={{
                background: active ? s.activeBg : "var(--surface-2)",
                color: active ? s.color : "var(--muted)",
                border: `1.5px solid ${active ? s.activeBorder : "transparent"}`,
                transform: active ? "scale(1.05)" : "scale(1)",
              }}
              title={s.label}
            >
              <Icon size={isSmall ? 10 : 12} />
              {s.label}
            </button>
          );
        })}
      </div>
    );
  };

  // Render a single item row (desktop)
  const renderItemRow = (item, showCategory = false) => {
    const globalIdx = flatItems.findIndex((fi) => fi.id === item.id);
    const isFocused = globalIdx === focusedRow;
    const rowBg = item.status === "fail" ? "#FEF2F2"
      : item.status === "blocked" ? "#FFFBEB"
      : item.status === "pass" ? "#F0FDF4"
      : item.status === "na" ? "#FAFAFA"
      : "transparent";
    const rowOpacity = item.status === "na" ? 0.55 : 1;
    const pc = PRIORITY_COLORS[item.priority] || PRIORITY_COLORS.P2;
    const isExpanded = expandedRemarks[item.id];

    return (
      <React.Fragment key={item.id}>
        <tr
          ref={(el) => { rowRefs.current[item.id] = el; }}
          onClick={() => setFocusedRow(globalIdx)}
          className="border-t cursor-pointer transition-all group"
          style={{
            borderColor: "var(--line)",
            background: rowBg,
            opacity: rowOpacity,
            boxShadow: isFocused ? "inset 3px 0 0 var(--accent)" : "none",
          }}
        >
          <td className="py-2.5 px-3 text-xs font-mono" style={{ color: "var(--muted)" }}>{item.sNo}</td>
          <td className="py-2.5 px-3">
            <div className="flex items-start gap-2">
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 mt-0.5" style={{ background: pc.bg, color: pc.fg }}>{item.priority}</span>
              <div>
                <div className="text-[13px] leading-snug" style={{ color: "var(--ink)" }}>{item.task}</div>
                {showCategory && <span className="text-[10px] mt-0.5 inline-block" style={{ color: "var(--muted)" }}>{item.category}</span>}
              </div>
            </div>
          </td>
          <td className="py-2.5 px-3 text-center">
            <select value={item.owner} onChange={(e) => { e.stopPropagation(); handleItemUpdate(item.id, { owner: e.target.value }); }}
              className="text-[11px] font-medium rounded-full px-2 py-0.5 border cursor-pointer" style={{ borderColor: "var(--line-2)", color: "var(--ink-2)", background: "var(--surface-2)" }}>
              <option value="QA">QA</option>
              <option value="FE Tech Lead">FE Lead</option>
              <option value="Product">Product</option>
            </select>
          </td>
          <td className="py-2.5 px-3">
            {renderStatusButtons(item)}
          </td>
          <td className="py-2.5 px-3">
            <div className="relative flex items-center gap-1">
              <input
                value={item.remarksQa}
                onChange={(e) => handleItemUpdate(item.id, { remarksQa: e.target.value })}
                onClick={(e) => e.stopPropagation()}
                onFocus={() => setExpandedRemarks((r) => ({ ...r, [item.id]: true }))}
                onBlur={() => setTimeout(() => setExpandedRemarks((r) => ({ ...r, [item.id]: false })), 200)}
                placeholder={item.status === "fail" ? "Required — add remarks..." : ""}
                className="w-full text-[12px] border rounded-lg px-2.5 py-1.5 outline-none focus:ring-2 transition-all"
                style={{
                  borderColor: item.status === "fail" && !item.remarksQa ? "#FCA5A5" : "var(--line-2)",
                  color: "var(--ink)",
                  background: "var(--surface-2)",
                  "--tw-ring-color": item.status === "fail" && !item.remarksQa ? "#FCA5A5" : "var(--accent)",
                }}
              />
              {item.status === "fail" && !item.remarksQa && (
                <span className="absolute -right-1 -top-1 w-2 h-2 rounded-full" style={{ background: "#EF4444" }} />
              )}
              {saving[item.id] && <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-medium" style={{ color: "var(--accent)" }}>saving...</span>}
            </div>
          </td>
          <td className="py-2.5 px-3 text-center">
            <Dropdown
              trigger={<button className="p-1.5 rounded-lg hover:bg-[var(--surface-2)] opacity-50 group-hover:opacity-100 transition-opacity"><AlertCircle size={14} style={{ color: "var(--muted)" }} /></button>}
              align="right"
            >
              <div className="p-3 max-w-[320px] text-xs space-y-2" style={{ color: "var(--ink)" }}>
                <div className="font-semibold">What to check:</div>
                <div style={{ color: "var(--ink-2)" }}>{item.remarksDefine || "No description available."}</div>
                {item.estimatedTime && <div className="flex items-center gap-1" style={{ color: "var(--muted)" }}><Clock size={10} /> Est. {item.estimatedTime}</div>}
                {item.toolsUrl && (
                  <a href={item.toolsUrl} target="_blank" rel="noopener noreferrer" className="text-xs underline flex items-center gap-1 font-medium" style={{ color: "var(--accent)" }}>
                    Open tool <ExternalLink size={10} />
                  </a>
                )}
              </div>
            </Dropdown>
          </td>
        </tr>
      </React.Fragment>
    );
  };

  // Render a single item card (mobile)
  const renderItemCard = (item, showCategory = false) => {
    const pc = PRIORITY_COLORS[item.priority] || PRIORITY_COLORS.P2;
    return (
      <div key={item.id} className="rounded-xl border p-3.5 space-y-2.5 transition-all"
        style={{
          background: item.status === "fail" ? "#FEF2F2" : item.status === "blocked" ? "#FFFBEB" : item.status === "pass" ? "#F0FDF4" : "var(--surface)",
          borderColor: item.status === "fail" ? "#FECACA" : item.status === "blocked" ? "#FDE68A" : "var(--line)",
          opacity: item.status === "na" ? 0.55 : 1,
        }}>
        <div className="flex items-start gap-2">
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 mt-0.5" style={{ background: pc.bg, color: pc.fg }}>{item.priority}</span>
          <div className="flex-1">
            <div className="text-[13px] leading-snug" style={{ color: "var(--ink)" }}>
              <span className="font-mono text-[11px] mr-1" style={{ color: "var(--muted)" }}>#{item.sNo}</span>
              {item.task}
            </div>
            {showCategory && <span className="text-[10px] mt-0.5 inline-block" style={{ color: "var(--muted)" }}>{item.category}</span>}
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <select value={item.owner} onChange={(e) => handleItemUpdate(item.id, { owner: e.target.value })}
            className="text-[11px] font-medium rounded-full px-2 py-1 border" style={{ borderColor: "var(--line-2)", color: "var(--ink-2)", background: "var(--surface-2)" }}>
            <option value="QA">QA</option>
            <option value="FE Tech Lead">FE Lead</option>
            <option value="Product">Product</option>
          </select>
          {renderStatusButtons(item, "small")}
          {saving[item.id] && <span className="text-[9px] font-medium" style={{ color: "var(--accent)" }}>saving...</span>}
        </div>
        <div className="relative">
          <input
            value={item.remarksQa}
            onChange={(e) => handleItemUpdate(item.id, { remarksQa: e.target.value })}
            placeholder={item.status === "fail" ? "Required — add remarks..." : "Remarks"}
            className="w-full text-[12px] border rounded-lg px-2.5 py-1.5 outline-none focus:ring-2"
            style={{
              borderColor: item.status === "fail" && !item.remarksQa ? "#FCA5A5" : "var(--line-2)",
              color: "var(--ink)",
              background: "var(--surface-2)",
            }}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl sm:text-4xl tracking-tight" style={{ color: "var(--ink)" }}>
          <em className="italic font-normal">Sanity</em> checklist
        </h1>
        <p className="text-[12.5px] mt-1" style={{ color: "var(--muted)" }}>Go-live sanity checks for merchants <span className="font-mono text-[10px] opacity-60 ml-2">P=Pass F=Fail B=Blocked N=N/A ↑↓=Nav</span></p>
      </div>

      {/* Controls row */}
      <div className="flex flex-wrap items-center gap-2">
        <select value={selectedMerchant} onChange={(e) => setSelectedMerchant(e.target.value)}
          className="bg-[var(--surface)] border rounded-lg px-3 py-2 text-sm font-medium" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }}>
          {merchants.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>

        {runs.length > 0 && (
          <select value={selectedRunId} onChange={(e) => setSelectedRunId(e.target.value)}
            className="bg-[var(--surface)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }}>
            {runs.map((r) => <option key={r.id} value={r.id}>{r.runLabel} {r.status === "completed" ? "✓" : ""}</option>)}
          </select>
        )}

        <button onClick={handleNewRun}
          className="px-3 py-2 rounded-lg text-white text-xs font-medium inline-flex items-center gap-1.5" style={{ background: "var(--accent)" }}>
          <Plus size={13} /> New Run
        </button>

        {runs.length > 1 && (
          <button onClick={() => setCompareMode(!compareMode)}
            className="px-3 py-2 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5"
            style={{ borderColor: compareMode ? "var(--accent)" : "var(--line-2)", color: compareMode ? "var(--accent)" : "var(--ink-2)", background: compareMode ? "var(--accent-soft)" : "var(--surface)" }}>
            <Activity size={13} /> Compare
          </button>
        )}
      </div>

      {/* Filter bar: Before/After + Platform + Status tabs + View toggle */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Before/After toggle */}
        <div className="inline-flex rounded-lg border p-0.5" style={{ borderColor: "var(--line-2)", background: "var(--surface)" }}>
          {[{ id: "before_live", label: "Before Go-Live" }, { id: "after_live", label: "After Go-Live" }].map((t) => (
            <button key={t.id} onClick={() => setLiveType(t.id)}
              className="px-3 py-1.5 rounded-md text-xs font-medium transition-all"
              style={{ background: liveType === t.id ? "var(--ink)" : "transparent", color: liveType === t.id ? "white" : "var(--ink-2)" }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Platform filter */}
        <div className="inline-flex rounded-lg border p-0.5" style={{ borderColor: "var(--line-2)", background: "var(--surface)" }}>
          {["All", "Both", "Shopify", "Custom BE"].map((f) => (
            <button key={f} onClick={() => setApplicableFilter(f)}
              className="px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-all"
              style={{ background: applicableFilter === f ? "var(--accent)" : "transparent", color: applicableFilter === f ? "white" : "var(--ink-2)" }}>
              {f}
            </button>
          ))}
        </div>

        {/* View mode toggle */}
        <div className="inline-flex rounded-lg border p-0.5 ml-auto" style={{ borderColor: "var(--line-2)", background: "var(--surface)" }}>
          <button onClick={() => setViewMode("category")}
            className="px-2.5 py-1.5 rounded-md text-[11px] font-medium inline-flex items-center gap-1 transition-all"
            style={{ background: viewMode === "category" ? "var(--ink)" : "transparent", color: viewMode === "category" ? "white" : "var(--ink-2)" }}>
            <LayoutGrid size={11} /> Category
          </button>
          <button onClick={() => setViewMode("priority")}
            className="px-2.5 py-1.5 rounded-md text-[11px] font-medium inline-flex items-center gap-1 transition-all"
            style={{ background: viewMode === "priority" ? "var(--ink)" : "transparent", color: viewMode === "priority" ? "white" : "var(--ink-2)" }}>
            <Target size={11} /> Priority
          </button>
        </div>
      </div>

      {/* Status filter tabs with counts */}
      {items.length > 0 && !compareMode && (
        <div className="flex flex-wrap gap-2">
          {[
            { key: "all", label: "All", count: stats.total, color: "var(--ink)", bg: "var(--surface-2)" },
            { key: "pending", label: "Pending", count: stats.pending, color: "#6B7280", bg: "#F3F4F6" },
            { key: "pass", label: "Pass", count: stats.pass, color: "#065F46", bg: "#D1FAE5" },
            { key: "fail", label: "Fail", count: stats.fail, color: "#991B1B", bg: "#FEE2E2" },
            { key: "blocked", label: "Blocked", count: stats.blocked, color: "#92400E", bg: "#FEF3C7" },
            { key: "na", label: "N/A", count: stats.na, color: "#6B7280", bg: "#F3F4F6" },
          ].map((tab) => (
            <button key={tab.key} onClick={() => setStatusFilter(tab.key)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all"
              style={{
                background: statusFilter === tab.key ? tab.bg : "var(--surface)",
                color: statusFilter === tab.key ? tab.color : "var(--muted)",
                border: statusFilter === tab.key ? `1.5px solid ${tab.color}30` : "1.5px solid transparent",
                fontWeight: statusFilter === tab.key ? 700 : 500,
              }}>
              {tab.label}
              <span className="text-[10px] font-bold px-1.5 py-0 rounded-full" style={{
                background: statusFilter === tab.key ? `${tab.color}18` : "var(--surface-2)",
                color: tab.count > 0 ? tab.color : "var(--muted)",
              }}>{tab.count}</span>
            </button>
          ))}
        </div>
      )}

      {/* Compare mode */}
      {compareMode && (
        <div className="rounded-xl border p-4 space-y-3" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-sm font-medium" style={{ color: "var(--ink)" }}>Compare:</span>
            <select value={compareRunId} onChange={(e) => setCompareRunId(e.target.value)}
              className="bg-[var(--surface-2)] border rounded-lg px-3 py-1.5 text-sm" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }}>
              <option value="">Select run to compare...</option>
              {runs.filter((r) => r.id !== selectedRunId).map((r) => <option key={r.id} value={r.id}>{r.runLabel}</option>)}
            </select>
            <span className="text-xs" style={{ color: "var(--muted)" }}>vs current run</span>
          </div>

          {compareItems.length > 0 && (
            <>
              <div className="flex gap-2 text-xs">
                {(() => {
                  const improved = compareData.filter((d) => d.change === "improved").length;
                  const regressed = compareData.filter((d) => d.change === "regressed").length;
                  const still = compareData.filter((d) => d.change === "still_failing").length;
                  return (
                    <>
                      <span className="px-2 py-1 rounded" style={{ background: "#D1FAE5", color: "#065F46" }}>↑ {improved} Fixed</span>
                      <span className="px-2 py-1 rounded" style={{ background: "#FEE2E2", color: "#991B1B" }}>↓ {regressed} Regressed</span>
                      <span className="px-2 py-1 rounded" style={{ background: "#FEF3C7", color: "#92400E" }}>⚠ {still} Still Failing</span>
                    </>
                  );
                })()}
              </div>

              <div className="flex gap-1.5 mb-2">
                {["all", "improved", "regressed", "still_failing"].map((f) => (
                  <button key={f} onClick={() => setCompareFilter(f)}
                    className="px-2 py-1 rounded text-[11px] font-medium"
                    style={{ background: compareFilter === f ? "var(--ink)" : "var(--surface-2)", color: compareFilter === f ? "white" : "var(--ink-2)" }}>
                    {f === "all" ? "All" : f === "improved" ? "↑ Fixed" : f === "regressed" ? "↓ Regressed" : "⚠ Still Failing"}
                  </button>
                ))}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-[11px] uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                      <th className="text-left py-1.5 px-2">#</th>
                      <th className="text-left py-1.5 px-2">Task</th>
                      <th className="text-center py-1.5 px-2">Previous</th>
                      <th className="text-center py-1.5 px-2">Current</th>
                      <th className="text-center py-1.5 px-2">Change</th>
                    </tr>
                  </thead>
                  <tbody>
                    {compareData.filter((d) => compareFilter === "all" || d.change === compareFilter).map((d) => (
                      <tr key={d.id} className="border-t" style={{ borderColor: "var(--line)" }}>
                        <td className="py-1.5 px-2 text-xs font-mono" style={{ color: "var(--muted)" }}>{d.sNo}</td>
                        <td className="py-1.5 px-2" style={{ color: "var(--ink)" }}>{d.task}</td>
                        <td className="py-1.5 px-2 text-center">
                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded" style={{ ...STATUS_COLORS[d.statusA] }}>{STATUS_LABELS[d.statusA]}</span>
                        </td>
                        <td className="py-1.5 px-2 text-center">
                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded" style={{ ...STATUS_COLORS[d.status] }}>{STATUS_LABELS[d.status]}</span>
                        </td>
                        <td className="py-1.5 px-2 text-center text-xs font-medium" style={{ color: d.change === "improved" ? "#065F46" : d.change === "regressed" ? "#991B1B" : d.change === "still_failing" ? "#92400E" : "var(--muted)" }}>
                          {d.change === "improved" ? "↑ Fixed" : d.change === "regressed" ? "↓ Regressed" : d.change === "still_failing" ? "⚠ Still" : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* ============ DASHBOARD HEADER with Ring Progress ============ */}
      {items.length > 0 && !compareMode && (
        <div className="rounded-2xl border p-5" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Ring chart */}
            <RingProgress stats={stats} />

            {/* Stats grid */}
            <div className="flex-1 space-y-4 w-full">
              {/* Main progress bar */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-semibold" style={{ color: "var(--ink)" }}>Overall Progress</span>
                  {estimatedMinutes > 0 && (
                    <span className="text-xs font-medium inline-flex items-center gap-1" style={{ color: "var(--accent)" }}>
                      <Clock size={11} />~{estimatedMinutes} min remaining
                    </span>
                  )}
                </div>
                <div className="h-3 rounded-full overflow-hidden flex" style={{ background: "var(--surface-2)" }}>
                  {stats.pass > 0 && <div className="transition-all duration-500" style={{ width: `${(stats.pass / stats.total) * 100}%`, background: "#22C55E" }} />}
                  {stats.fail > 0 && <div className="transition-all duration-500" style={{ width: `${(stats.fail / stats.total) * 100}%`, background: "#EF4444" }} />}
                  {stats.blocked > 0 && <div className="transition-all duration-500" style={{ width: `${(stats.blocked / stats.total) * 100}%`, background: "#F59E0B" }} />}
                  {stats.na > 0 && <div className="transition-all duration-500" style={{ width: `${(stats.na / stats.total) * 100}%`, background: "#D1D5DB" }} />}
                </div>
              </div>

              {/* Status legend */}
              <div className="flex flex-wrap gap-3">
                {[
                  { label: "Pass", count: stats.pass, color: "#22C55E", bg: "#D1FAE5" },
                  { label: "Fail", count: stats.fail, color: "#EF4444", bg: "#FEE2E2" },
                  { label: "Blocked", count: stats.blocked, color: "#F59E0B", bg: "#FEF3C7" },
                  { label: "N/A", count: stats.na, color: "#9CA3AF", bg: "#F3F4F6" },
                  { label: "Pending", count: stats.pending, color: "#6B7280", bg: "#F3F4F6" },
                ].map((s) => (
                  <div key={s.label} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium" style={{ background: s.bg, color: s.color }}>
                    <span className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                    {s.count} {s.label}
                  </div>
                ))}
              </div>

              {/* Priority breakdown */}
              <div className="flex flex-wrap gap-3">
                {["P0", "P1", "P2"].map((p) => {
                  const ps = priorityStats[p];
                  const pColor = PRIORITY_COLORS[p];
                  const donePct = ps.total ? Math.round((ps.done / ps.total) * 100) : 0;
                  return (
                    <div key={p} className="flex items-center gap-2 px-3 py-1.5 rounded-lg border" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded" style={{ background: pColor.bg, color: pColor.fg }}>{p}</span>
                      <div className="w-16 h-1.5 rounded-full overflow-hidden" style={{ background: "var(--surface-2)" }}>
                        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${donePct}%`, background: pColor.fg }} />
                      </div>
                      <span className="text-[11px] font-mono" style={{ color: "var(--ink-2)" }}>{ps.done}/{ps.total}</span>
                      {ps.fail > 0 && <span className="text-[10px] font-bold" style={{ color: "#EF4444" }}>{ps.fail}F</span>}
                    </div>
                  );
                })}
              </div>

              {/* Last updated */}
              <div className="flex items-center justify-between">
                {lastUpdated && (
                  <span className="text-[11px]" style={{ color: "var(--muted)" }}>
                    Last updated {(() => {
                      const diff = Date.now() - new Date(lastUpdated.updatedAt).getTime();
                      const mins = Math.floor(diff / 60000);
                      if (mins < 1) return "just now";
                      if (mins < 60) return `${mins} min ago`;
                      return `${Math.floor(mins / 60)}h ago`;
                    })()} {lastUpdated.updatedBy && `by ${lastUpdated.updatedBy.split("@")[0]}`}
                  </span>
                )}
                <button onClick={generateReport}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5" style={{ background: "var(--accent)", color: "white" }}>
                  <FileText size={12} /> Generate Report
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============ PRIORITY VIEW ============ */}
      {!compareMode && viewMode === "priority" && items.length > 0 && (
        <div className="space-y-4">
          {["P0", "P1", "P2"].map((p) => {
            const ps = priorityStats[p];
            if (!ps.total) return null;
            const pColor = PRIORITY_COLORS[p];
            const priorityLabel = p === "P0" ? "Must Fix" : p === "P1" ? "Should Fix" : "Nice to Have";
            const pItems = ps.items.filter((it) => statusFilter === "all" || it.status === statusFilter);
            if (!pItems.length) return null;
            const donePct = ps.total ? Math.round((ps.done / ps.total) * 100) : 0;

            return (
              <div key={p} className="rounded-xl border overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
                {/* Priority group header */}
                <div className="px-4 py-3 flex items-center gap-3" style={{ background: `${pColor.bg}60`, borderBottom: `2px solid ${pColor.fg}30` }}>
                  <span className="text-sm font-bold px-2.5 py-1 rounded-lg" style={{ background: pColor.bg, color: pColor.fg }}>{p}</span>
                  <span className="text-sm font-semibold" style={{ color: pColor.fg }}>{priorityLabel}</span>
                  <span className="text-xs" style={{ color: "var(--muted)" }}>{pItems.length} items</span>
                  <div className="ml-auto flex items-center gap-2">
                    <div className="w-24 h-2 rounded-full overflow-hidden" style={{ background: "var(--surface-2)" }}>
                      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${donePct}%`, background: pColor.fg }} />
                    </div>
                    <span className="text-xs font-mono font-medium" style={{ color: pColor.fg }}>{donePct}%</span>
                  </div>
                </div>

                {/* Desktop table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-[10px] uppercase tracking-wider border-b" style={{ color: "var(--muted)", borderColor: "var(--line)" }}>
                        <th className="text-left py-2 px-3 w-[50px]">#</th>
                        <th className="text-left py-2 px-3">Task</th>
                        <th className="text-center py-2 px-3 w-[90px]">Owner</th>
                        <th className="text-left py-2 px-3 w-[260px]">Status</th>
                        <th className="text-left py-2 px-3 w-[200px]">Remarks</th>
                        <th className="text-center py-2 px-3 w-[40px]"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {pItems.map((item) => renderItemRow(item, true))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile cards */}
                <div className="md:hidden space-y-2 p-3">
                  {pItems.map((item) => renderItemCard(item, true))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ============ CATEGORY VIEW ============ */}
      {!compareMode && viewMode === "category" && sortedCategories.map((cat) => {
        const catItems = groupedFiltered[cat] || [];
        const allCatItems = grouped[cat] || [];
        if (!allCatItems.length) return null;
        if (!catItems.length && statusFilter !== "all") return null;
        const catCounts = { pass: 0, fail: 0, blocked: 0, na: 0, pending: 0 };
        allCatItems.forEach((it) => { catCounts[it.status] = (catCounts[it.status] || 0) + 1; });
        const cc = CATEGORY_COLORS[cat] || { bg: "#F3F4F6", fg: "#374151", icon: "📋" };
        const isCollapsed = collapsed[cat];
        const catDone = catCounts.pass + catCounts.fail + catCounts.blocked + catCounts.na;
        const catTotal = allCatItems.length;
        const catPct = catTotal ? Math.round((catDone / catTotal) * 100) : 0;
        const hasFails = catCounts.fail > 0 || catCounts.blocked > 0;

        return (
          <div key={cat} className="rounded-xl border overflow-hidden transition-all" style={{
            background: "var(--surface)",
            borderColor: hasFails ? "#FECACA" : "var(--line)",
            borderLeftWidth: hasFails ? "3px" : "1px",
            borderLeftColor: hasFails ? "#EF4444" : undefined,
          }}>
            {/* Category header - redesigned with inline progress */}
            <button
              onClick={() => setCollapsed((c) => ({ ...c, [cat]: !c[cat] }))}
              className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-[var(--surface-2)] transition-all"
            >
              <span className="w-8 h-8 rounded-lg flex items-center justify-center text-base" style={{ background: cc.bg }}>{cc.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold truncate" style={{ color: "var(--ink)" }}>{cat}</span>
                  <span className="text-[10px] font-mono shrink-0" style={{ color: "var(--muted)" }}>{catItems.length}{statusFilter !== "all" ? `/${catTotal}` : ""}</span>
                </div>
                {/* Inline progress bar */}
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 h-1.5 rounded-full overflow-hidden flex" style={{ background: "var(--surface-2)" }}>
                    {catCounts.pass > 0 && <div style={{ width: `${(catCounts.pass / catTotal) * 100}%`, background: "#22C55E", transition: "width 0.4s" }} />}
                    {catCounts.fail > 0 && <div style={{ width: `${(catCounts.fail / catTotal) * 100}%`, background: "#EF4444", transition: "width 0.4s" }} />}
                    {catCounts.blocked > 0 && <div style={{ width: `${(catCounts.blocked / catTotal) * 100}%`, background: "#F59E0B", transition: "width 0.4s" }} />}
                    {catCounts.na > 0 && <div style={{ width: `${(catCounts.na / catTotal) * 100}%`, background: "#D1D5DB", transition: "width 0.4s" }} />}
                  </div>
                  <span className="text-[10px] font-mono shrink-0" style={{ color: "var(--muted)" }}>{catPct}%</span>
                </div>
              </div>

              {/* Status badges */}
              <div className="flex items-center gap-1 shrink-0">
                {catCounts.pass > 0 && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: "#D1FAE5", color: "#22C55E" }}>{catCounts.pass}</span>}
                {catCounts.fail > 0 && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: "#FEE2E2", color: "#EF4444" }}>{catCounts.fail}</span>}
                {catCounts.blocked > 0 && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: "#FEF3C7", color: "#F59E0B" }}>{catCounts.blocked}</span>}
                {catCounts.pending > 0 && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: "#F3F4F6", color: "#6B7280" }}>{catCounts.pending}</span>}
              </div>

              {isCollapsed ? <ChevronRight size={16} style={{ color: "var(--muted)" }} /> : <ChevronDown size={16} style={{ color: "var(--muted)" }} />}
            </button>

            {/* Category table */}
            {!isCollapsed && (
              <div className="border-t" style={{ borderColor: "var(--line)" }}>
                {catItems.length === 0 ? (
                  <div className="py-6 text-center text-xs" style={{ color: "var(--muted)" }}>No {statusFilter} items in this category</div>
                ) : (
                  <>
                    {/* Desktop table */}
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-[10px] uppercase tracking-wider border-b" style={{ color: "var(--muted)", borderColor: "var(--line)" }}>
                            <th className="text-left py-2 px-3 w-[50px]">#</th>
                            <th className="text-left py-2 px-3">Task</th>
                            <th className="text-center py-2 px-3 w-[90px]">Owner</th>
                            <th className="text-left py-2 px-3 w-[260px]">Status</th>
                            <th className="text-left py-2 px-3 w-[200px]">Remarks</th>
                            <th className="text-center py-2 px-3 w-[40px]"></th>
                          </tr>
                        </thead>
                        <tbody>
                          {catItems.map((item) => renderItemRow(item))}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile cards */}
                    <div className="md:hidden space-y-2 p-3">
                      {catItems.map((item) => renderItemCard(item))}
                    </div>
                  </>
                )}

                {/* Bulk actions */}
                <div className="flex items-center gap-2 px-4 py-2 border-t" style={{ borderColor: "var(--line)", background: "var(--surface-2)" }}>
                  <button onClick={() => { if (confirm(`Mark all ${allCatItems.length} items in ${cat} as N/A?`)) handleBulkNa(cat); }}
                    className="text-[11px] font-medium px-2.5 py-1 rounded-lg border hover:bg-[var(--surface)] transition-colors" style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>
                    Mark All N/A
                  </button>
                  <button onClick={() => { if (confirm(`Reset all ${allCatItems.length} items in ${cat}?`)) handleResetCategory(cat); }}
                    className="text-[11px] font-medium px-2.5 py-1 rounded-lg border hover:bg-[var(--surface)] transition-colors" style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>
                    Reset Category
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* Empty state */}
      {items.length === 0 && selectedMerchant && !compareMode && (
        <div className="text-center py-16" style={{ color: "var(--muted)" }}>
          <ShieldCheck size={40} className="mx-auto mb-3 opacity-40" />
          <p className="text-sm mb-2">{runs.length ? "No items in this run." : "No runs yet for this merchant."}</p>
          <p className="text-xs">Click <strong>"New Run"</strong> to create a {liveType === "before_live" ? "Before" : "After"} Go-Live checklist.</p>
        </div>
      )}

      {/* ============ STICKY BOTTOM BAR ============ */}
      {items.length > 0 && !compareMode && (stats.fail > 0 || stats.blocked > 0 || stats.pending === 0) && (
        <div className="fixed bottom-0 left-0 right-0 z-40 border-t shadow-lg" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
          <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center gap-4 flex-wrap">
            {/* Status summary pills */}
            <div className="flex items-center gap-2">
              {stats.fail > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold" style={{ background: "#FEE2E2", color: "#DC2626" }}>
                  <XCircle size={12} /> {stats.fail} Failed
                </span>
              )}
              {stats.blocked > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold" style={{ background: "#FEF3C7", color: "#D97706" }}>
                  <AlertTriangle size={12} /> {stats.blocked} Blocked
                </span>
              )}
              {stats.pending === 0 && stats.fail === 0 && stats.blocked === 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold" style={{ background: "#D1FAE5", color: "#059669" }}>
                  <CheckCircle2 size={12} /> All Clear
                </span>
              )}
            </div>

            {/* Mini progress */}
            <div className="flex items-center gap-2 flex-1">
              <div className="flex-1 max-w-xs h-2 rounded-full overflow-hidden flex" style={{ background: "var(--surface-2)" }}>
                {stats.pass > 0 && <div style={{ width: `${(stats.pass / stats.total) * 100}%`, background: "#22C55E" }} />}
                {stats.fail > 0 && <div style={{ width: `${(stats.fail / stats.total) * 100}%`, background: "#EF4444" }} />}
                {stats.blocked > 0 && <div style={{ width: `${(stats.blocked / stats.total) * 100}%`, background: "#F59E0B" }} />}
                {stats.na > 0 && <div style={{ width: `${(stats.na / stats.total) * 100}%`, background: "#D1D5DB" }} />}
              </div>
              <span className="text-[11px] font-mono font-medium" style={{ color: "var(--ink-2)" }}>
                {stats.pass + stats.fail + stats.blocked + stats.na}/{stats.total}
              </span>
            </div>

            {/* Quick actions */}
            <div className="flex items-center gap-2">
              {(stats.fail > 0 || stats.blocked > 0) && (
                <button onClick={copyFailedSummary}
                  className="px-3 py-1.5 rounded-lg text-[11px] font-medium border inline-flex items-center gap-1.5 hover:bg-[var(--surface-2)] transition-colors"
                  style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>
                  <Copy size={11} /> Copy Issues
                </button>
              )}
              <button onClick={generateReport}
                className="px-3 py-1.5 rounded-lg text-[11px] font-medium text-white inline-flex items-center gap-1.5"
                style={{ background: "var(--accent)" }}>
                <FileText size={11} /> Report
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report modal */}
      {showReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.4)" }}>
          <div className="rounded-xl border max-w-2xl w-full max-h-[80vh] flex flex-col" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
            <div className="flex items-center justify-between px-5 py-3 border-b" style={{ borderColor: "var(--line)" }}>
              <h3 className="font-display text-lg" style={{ color: "var(--ink)" }}>Stakeholder Report</h3>
              <button onClick={() => setShowReport(false)} className="p-1 rounded hover:bg-[var(--surface-2)]"><X size={18} style={{ color: "var(--muted)" }} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <textarea
                value={reportText}
                onChange={(e) => setReportText(e.target.value)}
                className="w-full h-[400px] text-[13px] leading-relaxed bg-[var(--surface-2)] border rounded-lg px-4 py-3 resize-none outline-none focus:ring-1 font-mono"
                style={{ borderColor: "var(--line-2)", color: "var(--ink)" }}
              />
            </div>
            <div className="flex items-center justify-end gap-2 px-5 py-3 border-t" style={{ borderColor: "var(--line)" }}>
              <button onClick={() => setShowReport(false)} className="px-3 py-1.5 rounded-lg text-xs font-medium border" style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>Close</button>
              <button onClick={() => { navigator.clipboard.writeText(reportText); }}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-white" style={{ background: "var(--accent)" }}>
                Copy to Clipboard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ------------------------------ APP ---------------------------------------- */

export default function App() {
  // --- core state -----------------------------------------------------------
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("qa_user");
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });
  const [view, setView] = useState("tasks");
  const [dbReady, setDbReady] = useState(false);

  const [leads, setLeads]            = useState([]);
  const [members, setMembers]        = useState([]);
  const [pods, setPods]              = useState([]);
  const [statuses, setStatuses]      = useState([]);
  const [sprints, setSprints]        = useState([]);
  const [tasks, setTasks]            = useState([]);
  const [merchants, setMerchants]    = useState([]);
  const [notifications, setNotifications] = useState([]);

  const [currentSprintId, setCurrentSprintId] = useState(null);

  const [openTask, setOpenTask] = useState(null);
  const [creating, setCreating] = useState(false);

  const [query, setQuery]       = useState("");
  const [filters, setFilters]   = useState({ pods: [], statuses: [], priorities: [], owners: [] });
  const [myOnly, setMyOnly]     = useState(false);

  const isAdmin = user?.role === "admin";

  // --- load all data from Supabase on login ---------------------------------
  const loadData = useCallback(async () => {
    try {
      const [usersData, podsData, statusesData, sprintsData, tasksData, merchantsData] = await Promise.all([
        fetchUsers(), fetchPods(), fetchStatuses(), fetchSprints(), fetchTasks(), fetchMerchants(),
      ]);

      // Validate cached session — if the user was deleted or role changed, sync it
      const cached = localStorage.getItem("qa_user");
      if (cached) {
        const parsed = JSON.parse(cached);
        const fresh = usersData.find((u) => u.email === parsed.email);
        if (!fresh) {
          // user was deleted from the DB — force logout
          localStorage.removeItem("qa_user");
          setUser(null);
          return;
        }
        if (fresh.role !== parsed.role || fresh.name !== parsed.name) {
          // role or name changed by admin — update cached session
          localStorage.setItem("qa_user", JSON.stringify(fresh));
          setUser(fresh);
        }
      }

      const l = usersData.filter((u) => u.role === "admin");
      const m = usersData.filter((u) => u.role === "member");
      setLeads(l);
      setMembers(m);
      setPods(podsData.map((p) => p.name));
      setStatuses(statusesData);
      setSprints(sprintsData);
      setTasks(tasksData);
      setMerchants(merchantsData);
      const activeSprint = sprintsData.find((s) => s.active);
      setCurrentSprintId((prev) => prev || activeSprint?.id || sprintsData[0]?.id || null);
      setDbReady(true);
    } catch (err) {
      console.error("Failed to load data from Supabase:", err);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  // --- presence indicator ---------------------------------------------------
  const activeMembers = useMemo(() => {
    if (!user) return [];
    const others = [...leads, ...members].filter((p) => p.email !== user.email);
    return others.slice(0, 2);
  }, [user, leads, members]);

  // --- handlers (optimistic UI + Supabase persist) --------------------------
  const diffAndLog = (taskId, oldTask, newTask, changedBy) => {
    const tracked = ["statusId", "pod", "owners", "jira", "priority", "eta", "efforts", "developer", "clarity", "remarks"];
    const entries = [];
    for (const f of tracked) {
      const o = Array.isArray(oldTask[f]) ? oldTask[f].join(", ") : (oldTask[f] ?? "");
      const n = Array.isArray(newTask[f]) ? newTask[f].join(", ") : (newTask[f] ?? "");
      if (o !== n) entries.push({ task_id: taskId, changed_by: changedBy, field: f, old_value: o, new_value: n });
    }
    if (entries.length) addTaskHistory(entries).catch(console.error);
  };

  const onChangeStatus = async (task, statusId) => {
    const patch = { ...task, statusId, updatedBy: user.email, updatedAt: new Date().toISOString() };
    setTasks((ts) => ts.map((t) => t.id === task.id ? patch : t));
    await updateTaskDb(task.id, patch).catch(console.error);
    diffAndLog(task.id, task, patch, user.email);
  };

  const onSave = async (next) => {
    const prev = tasks.find((t) => t.id === next.id);
    const patched = { ...next, updatedBy: user.email };
    setTasks((ts) => ts.map((t) => t.id === patched.id ? patched : t));
    await updateTaskDb(patched.id, patched).catch(console.error);
    if (prev) {
      diffAndLog(patched.id, prev, patched, user.email);
      // notify newly added owners
      const newOwners = (patched.owners || []).filter((e) => !(prev.owners || []).includes(e) && e !== user.email);
      if (newOwners.length) {
        const jiraLabel = (patched.jira || []).join(", ") || "No JIRA";
        createNotifications(newOwners.map((email) => ({
          userEmail: email,
          type: "task_assigned",
          title: "Task assigned to you",
          message: `${jiraLabel} — ${patched.pod || "No pod"}`,
          metadata: { taskId: patched.id, jira: patched.jira, pod: patched.pod, assignedBy: user.name },
          createdBy: user.email,
        }))).catch(console.error);
      }
    }
  };

  const onDelete = async (id) => {
    setTasks((ts) => ts.filter((t) => t.id !== id));
    await deleteTaskDb(id).catch(console.error);
  };

  const onCreate = async (t) => {
    try {
      const saved = await addTaskDb(t);
      setTasks((ts) => [saved, ...ts]);
      // notify assigned owners
      const assignees = (saved.owners || []).filter((e) => e !== user.email);
      if (assignees.length) {
        const jiraLabel = (saved.jira || []).join(", ") || "No JIRA";
        createNotifications(assignees.map((email) => ({
          userEmail: email,
          type: "task_assigned",
          title: "New task assigned to you",
          message: `${jiraLabel} — ${saved.pod || "No pod"}`,
          metadata: { taskId: saved.id, jira: saved.jira, pod: saved.pod, assignedBy: user.name },
          createdBy: user.email,
        }))).catch(console.error);
      }
    } catch (err) {
      console.error("Failed to create task:", err);
    }
  };

  // --- helper: reload all data from Supabase after settings mutations --------
  const reloadUsers = useCallback(async () => {
    const usersData = await fetchUsers().catch(() => []);
    setLeads(usersData.filter((u) => u.role === "admin"));
    setMembers(usersData.filter((u) => u.role === "member"));
  }, []);

  const reloadPods = useCallback(async () => {
    const podsData = await fetchPods().catch(() => []);
    setPods(podsData.map((p) => p.name));
  }, []);

  const reloadStatuses = useCallback(async () => {
    const data = await fetchStatuses().catch(() => []);
    setStatuses(data);
  }, []);

  const reloadSprints = useCallback(async () => {
    const data = await fetchSprints().catch(() => []);
    setSprints(data);
  }, []);

  const reloadMerchants = useCallback(async () => {
    const data = await fetchMerchants().catch(() => []);
    setMerchants(data);
  }, []);

  const reloadNotifications = useCallback(async () => {
    if (!user) return;
    const data = await fetchNotifications(user.email).catch(() => []);
    setNotifications(data);
  }, [user]);

  // load notifications when user is available
  useEffect(() => { reloadNotifications(); }, [reloadNotifications]);

  // default view for members = my tasks
  useEffect(() => {
    if (user && user.role === "member") setMyOnly(true);
  }, [user]);

  // count of visible tasks for sidenav badge
  const visibleCount = useMemo(() => {
    if (!user) return 0;
    return tasks.filter((t) => {
      if (t.sprintId !== currentSprintId) return false;
      if (myOnly && !t.owners.includes(user.email)) return false;
      return true;
    }).length;
  }, [tasks, currentSprintId, myOnly, user]);

  const unreadCount = useMemo(() => notifications.filter((n) => !n.isRead).length, [notifications]);

  if (!user) return (
    <>
      <Theme />
      <LoginScreen leads={leads} members={members} onLogin={(u) => { localStorage.setItem("qa_user", JSON.stringify(u)); setUser(u); }} />
    </>
  );

  if (!dbReady) return (
    <>
      <Theme />
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }}>
        <div className="text-center">
          <div className="w-8 h-8 rounded-md flex items-center justify-center mx-auto mb-3" style={{ background: "var(--ink)" }}>
            <CircleDot size={16} color="#F7F4EE" />
          </div>
          <div className="text-sm font-medium" style={{ color: "var(--ink-2)" }}>Loading...</div>
        </div>
      </div>
    </>
  );

  return (
    <>
      <Theme />
      <div className="min-h-screen pb-20 lg:pb-0" style={{ background: "var(--bg)" }}>
        <TopBar
          user={user}
          sprints={sprints}
          currentSprintId={currentSprintId}
          onSprintChange={setCurrentSprintId}
          activeMembers={activeMembers}
          onLogout={() => { localStorage.removeItem("qa_user"); setUser(null); }}
          onOpenMobileNav={() => {}}
        />

        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-5 flex gap-6">
          <SideNav view={view} onViewChange={setView} isAdmin={isAdmin} counts={{ tasks: visibleCount, unread: unreadCount }} />

          <main className="flex-1 min-w-0">
            {view === "tasks" && (
              <TasksView
                tasks={tasks} statuses={statuses} members={members} leads={leads}
                pods={pods} sprints={sprints} currentSprintId={currentSprintId}
                currentUser={user} isAdmin={isAdmin}
                query={query} setQuery={setQuery}
                filters={filters} setFilters={setFilters}
                myOnly={myOnly} setMyOnly={setMyOnly}
                onOpen={setOpenTask}
                onChangeStatus={onChangeStatus}
                onAdd={() => setCreating(true)}
              />
            )}

            {view === "inbox" && (
              <InboxView
                notifications={notifications}
                currentUser={user}
                allUsers={[...leads, ...members]}
                onMarkRead={async (id) => {
                  setNotifications((ns) => ns.map((n) => n.id === id ? { ...n, isRead: true } : n));
                  await markNotificationRead(id).catch(console.error);
                }}
                onMarkAllRead={async () => {
                  setNotifications((ns) => ns.map((n) => ({ ...n, isRead: true })));
                  await markAllNotificationsRead(user.email).catch(console.error);
                }}
                onOpenTask={(taskId) => {
                  const task = tasks.find((t) => t.id === taskId);
                  if (task) setOpenTask(task);
                }}
              />
            )}

            {view === "dsm" && (
              <DSMView
                merchants={merchants} members={members} leads={leads}
                currentUser={user} reloadMerchants={reloadMerchants}
                isAdmin={isAdmin} onMentionNotify={async (notifs) => {
                  await createNotifications(notifs).catch(console.error);
                }}
              />
            )}

            {view === "analytics" && (
              <AnalyticsView
                tasks={tasks} statuses={statuses} members={members} leads={leads}
                pods={pods} sprints={sprints} currentSprintId={currentSprintId}
              />
            )}

            {view === "sanity" && (
              <SanityView
                merchants={merchants} currentUser={user} isAdmin={isAdmin}
              />
            )}

            {view === "settings" && isAdmin && (
              <SettingsView
                members={members} leads={leads} reloadUsers={reloadUsers}
                pods={pods} reloadPods={reloadPods}
                statuses={statuses} reloadStatuses={reloadStatuses}
                sprints={sprints} reloadSprints={reloadSprints}
                merchants={merchants} reloadMerchants={reloadMerchants}
                currentUser={user}
              />
            )}
          </main>
        </div>

        <BottomNav view={view} onViewChange={setView} isAdmin={isAdmin} unreadCount={unreadCount} />

        <TaskDetailPanel
          task={openTask}
          open={!!openTask}
          onClose={() => setOpenTask(null)}
          statuses={statuses} members={members} leads={leads} pods={pods} sprints={sprints}
          isAdmin={isAdmin} currentUser={user}
          onSave={onSave} onDelete={onDelete}
        />

        <NewTaskModal
          open={creating}
          onClose={() => setCreating(false)}
          onCreate={onCreate}
          members={members} leads={leads} pods={pods} statuses={statuses} sprints={sprints}
          currentUser={user}
        />
      </div>
    </>
  );
}

/* ------------------------------ THEME / FONTS ------------------------------ */

const Theme = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400;1,9..144,500&family=Geist:wght@300;400;500;600;700&family=Geist+Mono:wght@400;500&display=swap');
    :root {
      --bg:         #F4F0E8;
      --surface:    #FFFFFF;
      --surface-2:  #F8F5EE;
      --ink:        #1A1A1A;
      --ink-2:      #4A4A47;
      --muted:      #8A857F;
      --line:       #ECE5D6;
      --line-2:     #D9D2C0;
      --accent:     #B53D14;
      --accent-soft:#FCEDE3;
      --danger:     #B91C1C;
      --warning:    #B45309;
      --success:    #15803D;
    }
    body, html, #root { background: var(--bg); }
    .font-display { font-family: 'Fraunces', 'Times New Roman', serif; font-feature-settings: "ss01", "ss02"; letter-spacing: -0.01em; }
    .font-body    { font-family: 'Geist', system-ui, sans-serif; }
    .font-mono    { font-family: 'Geist Mono', ui-monospace, monospace; }
    *, html, body { font-family: 'Geist', system-ui, sans-serif; }
    h1, h2, h3, .font-display { font-family: 'Fraunces', 'Times New Roman', serif; }
    input[type="color"] { padding: 0; border: 1px solid var(--line-2); cursor: pointer; }
    input::placeholder { color: var(--muted); }
    .line-clamp-2 {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    /* hide number input spinners */
    input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
  `}</style>
);

*/

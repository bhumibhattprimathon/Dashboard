// ═══════════════════════════════════════════════════════════════════════════
//  STORE — localStorage-based persistence layer
//  Designed for easy swap to Supabase/Firebase later
// ═══════════════════════════════════════════════════════════════════════════

const PREFIX = "qadash_";
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

function get(key, fallback = null) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}
function set(key, value) { localStorage.setItem(PREFIX + key, JSON.stringify(value)); }
function remove(key) { localStorage.removeItem(PREFIX + key); }

// Wipe all qadash_ data from localStorage and sessionStorage
export function clearAll() {
  const lsKeys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith(PREFIX)) lsKeys.push(k);
  }
  lsKeys.forEach((k) => localStorage.removeItem(k));

  const ssKeys = [];
  for (let i = 0; i < sessionStorage.length; i++) {
    const k = sessionStorage.key(i);
    if (k && k.startsWith(PREFIX)) ssKeys.push(k);
  }
  ssKeys.forEach((k) => sessionStorage.removeItem(k));
}

// Session-scoped storage (per-tab) — used for current user identity
function sessionGet(key, fallback = null) {
  try {
    const raw = sessionStorage.getItem(PREFIX + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}
function sessionSet(key, value) { sessionStorage.setItem(PREFIX + key, JSON.stringify(value)); }
function sessionRemove(key) { sessionStorage.removeItem(PREFIX + key); }
// ═══════════════════════════════════════════════════════════════════════════
//  TASK STATE MACHINE
// ═══════════════════════════════════════════════════════════════════════════

// Default built-in states
const DEFAULT_STATES = {
  not_received:  { label: "Not Received In QA", bg: "#F3F4F6", fg: "#374151", next: ["not_started", "blocked"], meta: "expectedDate" },
  not_started:   { label: "Not Started",         bg: "#DBEAFE", fg: "#1E40AF", next: ["in_progress", "blocked"] },
  in_progress:   { label: "In Progress",         bg: "#EDE9FE", fg: "#5B21B6", next: ["qa_signoff", "blocked", "done"] },
  blocked:       { label: "Blocked",             bg: "#FEE2E2", fg: "#991B1B", next: ["in_progress", "not_started"] },
  qa_signoff:    { label: "QA Sign Off",         bg: "#F5D0FE", fg: "#86198F", next: ["done", "reopened"], meta: "environment" },
  done:          { label: "Done",                bg: "#ECFDF5", fg: "#065F46", next: ["reopened"], meta: "liveInfo" },
  reopened:      { label: "Reopened",            bg: "#FEF3C7", fg: "#92400E", next: ["in_progress", "not_started"] },
};

// Custom states stored in localStorage
export function getCustomStates() { return get("custom_states", {}); }
export function setCustomStates(s) { set("custom_states", s); }

export function addCustomState(key, state) {
  const cs = getCustomStates();
  cs[key] = state;
  setCustomStates(cs);
}

export function removeCustomState(key) {
  const cs = getCustomStates();
  delete cs[key];
  setCustomStates(cs);
}

// Merged states (built-in + custom)
export function getTaskStates() {
  return { ...DEFAULT_STATES, ...getCustomStates() };
}

// For backward compat — components import this
export const TASK_STATES = DEFAULT_STATES;

export const SLA_HOURS = {
  not_received_to_not_started: 8,
  not_started_to_in_progress: 8,
  blocked_max: 24,
  qa_signoff_to_done: 12,
  total: 72,
};

export const MODULES = [
  "Backend (Admin)", "Frontend (Storefront & Core Features)",
  "App Ecosystem", "Merchant Onboarding", "Merchant Service",
  "Payments", "Logistics", "Integrations", "Other",
];

export const PRIORITIES = {
  p1_critical: { label: "P1 - Critical", bg: "#FEE2E2", fg: "#991B1B", dot: "#EF4444", slaMultiplier: 0.5 },
  p2_high:     { label: "P2 - High",     bg: "#FED7AA", fg: "#9A3412", dot: "#F97316", slaMultiplier: 0.75 },
  p3_medium:   { label: "P3 - Medium",   bg: "#FEF3C7", fg: "#92400E", dot: "#F59E0B", slaMultiplier: 1 },
  p4_low:      { label: "P4 - Low",      bg: "#ECFDF5", fg: "#065F46", dot: "#10B981", slaMultiplier: 1.5 },
};

export const TASK_TYPES = ["Planned", "P1 - High", "P1 - Blocker", "Hotfix", "Regression", "Ad-hoc"];

// ═══════════════════════════════════════════════════════════════════════════
//  USERS
// ═══════════════════════════════════════════════════════════════════════════

export const ROLES = { pm: "PM", qa: "QA", lead: "Lead", dev: "Dev", product: "Product", admin: "Admin" };

export function getUsers() { return get("users", []); }
export function setUsers(u) { set("users", u); }
export function getUser() { return sessionGet("currentUser", null); }

export function setCurrentUser(u) {
  sessionSet("currentUser", u);
  const users = getUsers();
  if (!users.find((x) => x.id === u.id)) {
    users.push(u);
    setUsers(users);
  }
}

export function clearCurrentUser() { sessionRemove("currentUser"); }

// ── Password hashing (SHA-256 via SubtleCrypto) ──────────────────────────
export async function _hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + "qadash_salt_2024");
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, "0")).join("");
}

// Default password: Firstname@prima
function defaultPassword(name) {
  const first = (name || "").trim().split(/\s+/)[0];
  return first ? first + "@prima" : "user@prima";
}

// Register a new user — password from CSV or default Firstname@prima
export async function registerUser({ name, email, role, password }) {
  const users = getUsers();
  const existing = users.find((u) => u.email === email.toLowerCase().trim());
  if (existing) {
    existing.name = name;
    existing.role = role;
    // Always re-hash password from CSV to ensure login works
    const plainPassword = password || defaultPassword(name);
    existing.passwordHash = await _hashPassword(plainPassword);
    setUsers(users);
    return { user: existing, plainPassword };
  }
  const plainPassword = password || defaultPassword(name);
  const passwordHash = await _hashPassword(plainPassword);
  const user = {
    id: uid(), name, email: email.toLowerCase().trim(), role,
    passwordHash, createdAt: new Date().toISOString(),
  };
  users.push(user);
  setUsers(users);
  return { user, plainPassword };
}

// Authenticate user by email + password
export async function authenticateUser(email, password) {
  const user = getUsers().find((u) => u.email === email.toLowerCase().trim());
  if (!user) return null;
  const hash = await _hashPassword(password);
  if (hash !== user.passwordHash) return null;
  return user;
}

// Reset a user's password — resets to Firstname@prima
export async function resetUserPassword(userId) {
  const users = getUsers();
  const user = users.find((u) => u.id === userId);
  if (!user) return null;
  const plainPassword = defaultPassword(user.name);
  user.passwordHash = await _hashPassword(plainPassword);
  setUsers(users);
  return plainPassword;
}

// Get all users with plain info (no hash exposed)
export function getUsersSafe() {
  return getUsers().map(({ passwordHash, ...u }) => u);
}

export function getUsersByRole(role) {
  return getUsers().filter((u) => u.role === role);
}

export function getUserByEmail(email) {
  return getUsers().find((u) => u.email === email?.toLowerCase().trim()) || null;
}

export function getUserById(id) {
  return getUsers().find((u) => u.id === id) || null;
}

export function removeUser(id) {
  setUsers(getUsers().filter((u) => u.id !== id));
}

// Generate CSV content for user credentials
export function generateCredentialsCSV(credentialsList) {
  const header = "Name,Email,Role,Password";
  const rows = credentialsList.map((c) => `"${c.name}","${c.email}","${c.role}","${c.password}"`);
  return header + "\n" + rows.join("\n");
}

// Export current tasks as CSV string
export function exportTasksCSV() {
  const tasks = getTasks();
  const header = "Timestamp,PM Email,PM Name,Module,Jira Ticket Key,Ticket Title,Task Type,Priority,Expected Ready-for-QA Date,Notes / Dependencies,Assignee Name,Ticket Status,QA Assignee,QA Status,QA Lead Notes";
  const rows = tasks.map((t) => {
    const qaUser = getUserById(t.assignee);
    const pmUser = getUserById(t.createdBy);
    const esc = (s) => `"${(s || "").replace(/"/g, '""')}"`;
    return [
      esc(t.createdAt),
      esc(pmUser?.email || ""),
      esc(pmUser?.name || ""),
      esc(t.module),
      esc((t.jiraKeys || []).join(", ")),
      esc(t.title),
      esc(t.taskType),
      esc(t.priority),
      esc(t.expectedQaDate || ""),
      esc(t.notes),
      esc(t.devAssignee || ""),
      esc(t.ticketStatus || ""),
      esc(qaUser?.name || ""),
      esc(t.state),
      esc(t.leadNotes || ""),
    ].join(",");
  });
  return header + "\n" + rows.join("\n");
}

// Bulk import users from parsed CSV rows — returns array of { user, plainPassword }
export async function importUsersFromCSV(rows) {
  // rows: [{ Name, Email, Role, Password (optional) }]
  const results = [];
  for (const row of rows) {
    const name = (row["Name"] || "").trim();
    const email = (row["Email"] || "").trim();
    const role = (row["Role"] || "qa").trim().toLowerCase();
    const password = (row["Password"] || "").trim() || undefined; // use CSV password or default
    if (!name || !email) continue;
    const { user, plainPassword } = await registerUser({ name, email, role, password });
    results.push({ user, plainPassword });
  }
  return results;
}

// Map user-friendly priority labels to internal keys
const PRIORITY_ALIASES = {
  "p0 - blocker": "p1_critical",
  "p0": "p1_critical",
  "p1 - critical": "p1_critical",
  "p1": "p1_critical",
  "p2 - high": "p2_high",
  "p2": "p2_high",
  "p3 - medium": "p3_medium",
  "p3": "p3_medium",
  "p4 - low": "p4_low",
  "p4": "p4_low",
};

function normalizePriority(raw) {
  const lower = (raw || "").trim().toLowerCase();
  return PRIORITY_ALIASES[lower] || PRIORITIES[lower] ? lower : (PRIORITIES[raw] ? raw : "p3_medium");
}

// Bulk import tasks from parsed CSV rows (supports both old and new column names)
export function importTasksFromCSV(rows, defaultCreatedBy, source) {
  const imported = [];
  const allUsers = getUsers();
  for (const row of rows) {
    // Support both old "Title" and new "Ticket Title"
    const title = (row["Ticket Title"] || row["Title"] || "").trim();
    if (!title) continue;

    // QA Assignee by name, partial name, last name, or email
    const qaField = (row["QA Assignee"] || "").trim().toLowerCase();
    const qaUser = qaField ? allUsers.find((u) => {
      const n = u.name.toLowerCase();
      const parts = n.split(/\s+/);
      const qParts = qaField.split(/\s+/);
      return n === qaField || u.email.toLowerCase() === qaField ||
        parts[0] === qaField || parts[parts.length - 1] === qParts[qParts.length - 1] ||
        n.includes(qaField) || qaField.includes(parts[0]);
    }) : null;

    // PM by name or email
    const pmName = (row["PM Name"] || "").trim();
    const pmEmail = (row["PM Email"] || "").trim();
    const pmUser = pmEmail ? getUserByEmail(pmEmail) : (pmName ? allUsers.find((u) => u.name.toLowerCase() === pmName.toLowerCase()) : null);

    // Fallback to old column names
    const assigneeEmail = (row["Assignee Email"] || "").trim();
    const fallbackAssignee = assigneeEmail ? getUserByEmail(assigneeEmail) : null;

    const jiraRaw = (row["Jira Ticket Key"] || row["Jira Keys"] || "").trim();
    const jiraKeys = jiraRaw ? jiraRaw.split(/[,;|]/).map((s) => s.trim()).filter(Boolean) : [];

    const stateRaw = (row["QA Status"] || row["State"] || "not_received").trim().toLowerCase().replace(/\s+/g, "_");
    const validStates = getTaskStates();
    const finalState = validStates[stateRaw] ? stateRaw : "not_received";
    const timestamp = row["Timestamp"] || new Date().toISOString();

    const task = {
      id: uid(),
      title,
      module: (row["Module"] || "Other").trim(),
      jiraKeys,
      taskType: (row["Task Type"] || "Planned").trim(),
      priority: normalizePriority(row["Priority"]),
      expectedQaDate: (row["Expected Ready-for-QA Date"] || row["Expected QA Date"] || "").trim() || null,
      notes: (row["Notes / Dependencies"] || row["Notes"] || "").trim(),
      devAssignee: (row["Assignee Name"] || "").trim(),
      ticketStatus: (row["Ticket Status"] || "").trim(),
      leadNotes: (row["QA Lead Notes"] || "").trim(),
      state: finalState,
      createdBy: pmUser?.id || defaultCreatedBy,
      assignee: qaUser?.id || fallbackAssignee?.id || null,
      source: source || "manual",
      createdAt: timestamp,
      updatedAt: timestamp,
      stateHistory: [{ state: finalState, at: timestamp, by: pmUser?.id || defaultCreatedBy }],
      slaStart: Date.now(),
      blockerReason: "",
      signoffNotes: "",
      pmVerifyNotes: "",
    };
    imported.push(task);
  }
  const tasks = getTasks();
  tasks.unshift(...imported);
  setTasks(tasks);
  return imported;
}

// ═══════════════════════════════════════════════════════════════════════════
//  TASKS
// ═══════════════════════════════════════════════════════════════════════════

export function getTasks() { return get("tasks", []); }
export function setTasks(t) { set("tasks", t); }

// Get lead users — tasks from PMs auto-assign to the first lead
export function getLeads() {
  return getUsers().filter((u) => u.role === "lead");
}

export function createTask({
  title, module, jiraKeys, taskType, priority, expectedQaDate,
  notes, createdBy, assignee, devAssignee, ticketStatus, leadNotes,
}) {
  // Auto-assign to lead if no assignee specified and creator is PM
  const creator = getUserById(createdBy);
  let finalAssignee = assignee || null;
  if (!finalAssignee && (creator?.role === "pm" || creator?.role === "product")) {
    const leads = getLeads();
    if (leads.length > 0) finalAssignee = leads[0].id;
  }

  const task = {
    id: uid(),
    title: title || "",
    module,
    jiraKeys: jiraKeys || [],
    taskType: taskType || "Planned",
    priority: priority || "p3_medium",
    expectedQaDate: expectedQaDate || null,
    notes: notes || "",
    devAssignee: devAssignee || "",
    ticketStatus: ticketStatus || "",
    leadNotes: leadNotes || "",
    state: "not_received",
    createdBy,
    assignee: finalAssignee,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    stateHistory: [{ state: "not_received", at: new Date().toISOString(), by: createdBy }],
    slaStart: Date.now(),
    blockerReason: "",
    signoffNotes: "",
    pmVerifyNotes: "",
  };
  const tasks = getTasks();
  tasks.unshift(task);
  setTasks(tasks);
  return task;
}

export function updateTask(id, patch) {
  const tasks = getTasks().map((t) => {
    if (t.id !== id) return t;
    return { ...t, ...patch, updatedAt: new Date().toISOString() };
  });
  setTasks(tasks);
  return tasks.find((t) => t.id === id);
}

export function transitionTask(id, newState, userId, extra = {}) {
  const tasks = getTasks();
  const task = tasks.find((t) => t.id === id);
  if (!task) return null;

  const allStates = getTaskStates();
  const allowed = allStates[task.state]?.next || [];
  if (!allowed.includes(newState)) return null;

  // Blocker reason is mandatory
  if (newState === "blocked" && !(extra.blockerReason || "").trim()) return null;

  task.state = newState;
  task.updatedAt = new Date().toISOString();
  task.stateHistory.push({ state: newState, at: task.updatedAt, by: userId, ...extra });

  if (extra.assignee) task.assignee = extra.assignee;
  if (extra.blockerReason !== undefined) task.blockerReason = extra.blockerReason;
  if (extra.signoffNotes !== undefined) task.signoffNotes = extra.signoffNotes;
  if (extra.pmVerifyNotes !== undefined) task.pmVerifyNotes = extra.pmVerifyNotes;

  setTasks(tasks);
  return task;
}

export function deleteTask(id) {
  setTasks(getTasks().filter((t) => t.id !== id));
}

export function getTaskById(id) {
  return getTasks().find((t) => t.id === id) || null;
}

export function getTasksForUser(userId) {
  return getTasks().filter((t) => t.assignee === userId || t.createdBy === userId);
}

export function getTasksByState(state) {
  return getTasks().filter((t) => t.state === state);
}

// ═══════════════════════════════════════════════════════════════════════════
//  SLA ENGINE
// ═══════════════════════════════════════════════════════════════════════════

export function getTaskSLA(task) {
  const priority = PRIORITIES[task.priority] || PRIORITIES.p3_medium;
  const multiplier = priority.slaMultiplier;
  const totalSlaMs = SLA_HOURS.total * multiplier * 60 * 60 * 1000;
  const elapsed = Date.now() - new Date(task.slaStart || task.createdAt).getTime();
  const remaining = totalSlaMs - elapsed;
  const pct = Math.max(0, Math.min(100, (elapsed / totalSlaMs) * 100));

  // Check per-state SLA
  const lastTransition = task.stateHistory[task.stateHistory.length - 1];
  const stateElapsed = Date.now() - new Date(lastTransition.at).getTime();
  const stateKey = `${task.state === "not_received" ? "not_received_to_not_started" :
    task.state === "not_started" ? "not_started_to_in_progress" :
    task.state === "blocked" ? "blocked_max" :
    task.state === "qa_signoff" ? "qa_signoff_to_done" : null}`;
  const stateSlaHours = SLA_HOURS[stateKey];
  const stateSlaMs = stateSlaHours ? stateSlaHours * multiplier * 60 * 60 * 1000 : null;
  const stateBreached = stateSlaMs ? stateElapsed > stateSlaMs : false;

  return {
    total: totalSlaMs,
    elapsed,
    remaining,
    pct,
    breached: remaining <= 0,
    stateBreached,
    stateSlaMs,
    stateElapsed,
    urgency: pct > 90 ? "critical" : pct > 70 ? "warning" : "ok",
  };
}

// ═══════════════════════════════════════════════════════════════════════════
//  QUERIES / CONFIRMATIONS
// ═══════════════════════════════════════════════════════════════════════════

export function getQueries() { return get("queries", []); }
export function setQueries(q) { set("queries", q); }

export function createQuery({ title, message, fromUserId, toUserId, taskId }) {
  const query = {
    id: uid(),
    title,
    message,
    fromUserId,
    toUserId,
    taskId: taskId || null,
    status: "open", // open | answered | closed
    answer: "",
    createdAt: new Date().toISOString(),
    answeredAt: null,
    closedAt: null,
  };
  const queries = getQueries();
  queries.unshift(query);
  setQueries(queries);
  return query;
}

export function answerQuery(id, answer, answeredBy) {
  const queries = getQueries().map((q) => {
    if (q.id !== id) return q;
    return { ...q, answer, status: "answered", answeredAt: new Date().toISOString(), answeredBy };
  });
  setQueries(queries);
  return queries.find((q) => q.id === id);
}

export function closeQuery(id) {
  const queries = getQueries().map((q) => {
    if (q.id !== id) return q;
    return { ...q, status: "closed", closedAt: new Date().toISOString() };
  });
  setQueries(queries);
}

export function getQueriesForUser(userId) {
  return getQueries().filter((q) => q.toUserId === userId || q.fromUserId === userId);
}

// ═══════════════════════════════════════════════════════════════════════════
//  QA AVAILABILITY
// ═══════════════════════════════════════════════════════════════════════════

export function getAvailability() { return get("availability", []); }
export function setAvailability(a) { set("availability", a); }

export function updateMyAvailability(userId, entries) {
  // entries: [{ taskLabel, priority, estimatedHours }]
  const all = getAvailability().filter((a) => a.userId !== userId);
  all.push({ userId, entries, updatedAt: new Date().toISOString() });
  setAvailability(all);
}

export function getAvailabilityForUser(userId) {
  return getAvailability().find((a) => a.userId === userId) || { userId, entries: [], updatedAt: null };
}

// ═══════════════════════════════════════════════════════════════════════════
//  NOTIFICATIONS
// ═══════════════════════════════════════════════════════════════════════════

export function getNotifications(userId) {
  return get("notifications", []).filter((n) => n.toUserId === userId);
}

export function getAllNotifications() { return get("notifications", []); }
export function setAllNotifications(n) { set("notifications", n); }

export function addNotification({ toUserId, type, title, message, metadata }) {
  const notif = {
    id: uid(),
    toUserId,
    type,
    title,
    message: message || "",
    metadata: metadata || {},
    isRead: false,
    createdAt: new Date().toISOString(),
  };
  const all = get("notifications", []);
  all.unshift(notif);
  // keep last 500
  if (all.length > 500) all.length = 500;
  set("notifications", all);
  return notif;
}

export function markNotifRead(id) {
  const all = get("notifications", []).map((n) => (n.id === id ? { ...n, isRead: true } : n));
  set("notifications", all);
}

export function markAllNotifsRead(userId) {
  const all = get("notifications", []).map((n) =>
    n.toUserId === userId ? { ...n, isRead: true } : n
  );
  set("notifications", all);
}

// ═══════════════════════════════════════════════════════════════════════════
//  GOOGLE SHEETS CONFIG (retained from previous version)
// ═══════════════════════════════════════════════════════════════════════════

export function getSheets() { return get("sheets", []); }
export function setSheetsConfig(s) { set("sheets", s); }
export function addSheetConfig(sheet) {
  const sheets = getSheets();
  sheets.push(sheet);
  setSheetsConfig(sheets);
  return sheets;
}
export function removeSheetConfig(id) {
  const sheets = getSheets().filter((s) => s.id !== id);
  setSheetsConfig(sheets);
  return sheets;
}
export function getActiveSheetId() { return get("activeSheetId", null); }
export function setActiveSheetId(id) { set("activeSheetId", id); }

// ═══════════════════════════════════════════════════════════════════════════
//  SEED TEST DATA (legacy — kept for reference, not called)
// ═══════════════════════════════════════════════════════════════════════════

const _now = Date.now();
const hrsAgo = (h) => new Date(_now - h * 60 * 60 * 1000).toISOString();
const daysAgo = (d) => new Date(_now - d * 24 * 60 * 60 * 1000).toISOString();

export function seedTestData() {
  return false; // Disabled — tasks are created manually now
  // Skip if already seeded
  if (get("seeded")) return false;

  // ── Register team members ──────────────────────────────────────────
  const team = [
    { name: "Priya",    email: "priya@company.com",    role: "lead" },
    { name: "Naman",    email: "naman@company.com",     role: "lead" },
    { name: "Shahik",   email: "shahik@company.com",    role: "qa" },
    { name: "Umang",    email: "umang@company.com",     role: "qa" },
    { name: "Ujjwal",   email: "ujjwal@company.com",    role: "qa" },
    { name: "Bhumi",    email: "bhumi@company.com",     role: "qa" },
    { name: "Vaibhav",  email: "vaibhav@company.com",   role: "qa" },
    { name: "Nikhil",   email: "nikhil@company.com",    role: "qa" },
  ];

  const users = team.map((t) => ({
    id: uid(),
    name: t.name,
    email: t.email,
    role: t.role,
    createdAt: daysAgo(30),
  }));
  setUsers(users);

  const byName = (n) => users.find((u) => u.name === n).id;

  // ── Developers (referenced in tasks, not dashboard users) ──────────
  const devs = ["Sandeep Yadav", "Anuj Gautam", "Rohit Kumar", "Karan Mehra", "Manish Tiwari", "Lakshya Wadhwa", "Deepak Sharma"];

  // ── Create tasks across all states ─────────────────────────────────
  const taskDefs = [
    // ── SUBMITTED ──
    {
      title: "Visual Editor — Drag & Drop reorder breaks on mobile Safari",
      module: "Frontend (Storefront & Core Features)", jiraKeys: ["NSJ-1401"], taskType: "P1 - Blocker",
      priority: "p1_critical", state: "submitted", assignee: null, developer: devs[0],
      notes: "Drag handle doesn't register touch events on iOS 17.4+. Reproducible on iPhone 15. Need to test across Safari versions.",
      createdBy: byName("Priya"), createdAt: hrsAgo(3), updatedAt: hrsAgo(3),
    },
    {
      title: "Merchant KYC — Document upload fails for PDFs > 5MB",
      module: "Merchant Onboarding", jiraKeys: ["NSJ-1405"], taskType: "Planned",
      priority: "p2_high", state: "submitted", assignee: null, developer: devs[1],
      notes: "Users report timeout on large PDFs. Backend returns 413 but FE shows generic error. Need to verify size limits and error handling.",
      createdBy: byName("Naman"), createdAt: hrsAgo(6), updatedAt: hrsAgo(6),
    },

    // ── ASSIGNED ──
    {
      title: "Checkout flow — Apply coupon validation on cart page",
      module: "Frontend (Storefront & Core Features)", jiraKeys: ["NSJ-1380", "NSJ-1381"], taskType: "Planned",
      priority: "p3_medium", state: "assigned", assignee: byName("Shahik"), developer: devs[0],
      notes: "Test coupon edge cases: expired, max-use-reached, min-order-value, product-specific. 18 test cases received from Lakshya.",
      createdBy: byName("Priya"), createdAt: daysAgo(1), updatedAt: hrsAgo(4),
    },
    {
      title: "Payment gateway — Razorpay refund webhook handling",
      module: "Payments", jiraKeys: ["INFN-1650"], taskType: "Planned",
      priority: "p2_high", state: "assigned", assignee: byName("Ujjwal"), developer: devs[2],
      notes: "Verify webhook signature validation, idempotency, partial refund status sync. Coordinate with Rohit for sandbox credentials.",
      createdBy: byName("Naman"), createdAt: daysAgo(1.5), updatedAt: hrsAgo(8),
    },

    // ── IN PROGRESS ──
    {
      title: "App Ecosystem — FBT (Frequently Bought Together) widget",
      module: "App Ecosystem", jiraKeys: ["NSJ-529"], taskType: "Planned",
      priority: "p2_high", state: "in_progress", assignee: byName("Bhumi"), developer: devs[3],
      notes: "Total — 21 cases\nCompleted — 12\nReopened — 5\nRemaining — 4 (blocked on Karan's fix for recommendation algo)\n\nFBT shows wrong products on collection pages.",
      createdBy: byName("Priya"), createdAt: daysAgo(3), updatedAt: hrsAgo(2),
    },
    {
      title: "Storefront Editor — Theme switching persistence",
      module: "Frontend (Storefront & Core Features)", jiraKeys: ["NSJ-1170", "NSJ-1172"], taskType: "Planned",
      priority: "p3_medium", state: "in_progress", assignee: byName("Vaibhav"), developer: devs[0],
      notes: "Theme changes not persisting after page refresh in preview mode. Signed off basic flow, testing edge cases now.\n\nPlixkids new UI sign-off pending.",
      createdBy: byName("Naman"), createdAt: daysAgo(2), updatedAt: hrsAgo(1),
    },
    {
      title: "Logistics — Shipping rate calculator discrepancy",
      module: "Logistics", jiraKeys: ["INFN-1680"], taskType: "Hotfix",
      priority: "p1_critical", state: "in_progress", assignee: byName("Nikhil"), developer: devs[4],
      notes: "Rates differ between cart page and checkout for pincode 400001. Manish confirmed it's a weight rounding issue in the API.\nR1 — 8 cases done, 3 remaining.",
      createdBy: byName("Priya"), createdAt: daysAgo(1), updatedAt: hrsAgo(0.5),
    },
    {
      title: "Admin Panel — Bulk product CSV import validation",
      module: "Backend (Admin)", jiraKeys: ["INFN-1593"], taskType: "Planned",
      priority: "p3_medium", state: "in_progress", assignee: byName("Ujjwal"), developer: devs[1],
      notes: "Not picked, shared the testcase sheet with developer first to execute before QA cycle.\nReceived in QA — starting R1.",
      createdBy: byName("Naman"), createdAt: daysAgo(4), updatedAt: hrsAgo(6),
    },
    {
      title: "Meta Pixel — OS App event tracking (Add to Cart, Purchase)",
      module: "Integrations", jiraKeys: ["NSJ-1420"], taskType: "Planned",
      priority: "p2_high", state: "in_progress", assignee: byName("Umang"), developer: devs[1],
      notes: "Except initiate checkout and purchase — blocked by checkout issue on Momsco store.\nAdd to cart working. Page view and view content verified.\n\nTesting on sandbox.",
      createdBy: byName("Priya"), createdAt: daysAgo(3), updatedAt: hrsAgo(3),
    },

    // ── BLOCKED ──
    {
      title: "Merchant Service — Custom domain SSL provisioning",
      module: "Merchant Service", jiraKeys: ["NSJ-1308", "NSJ-1309"], taskType: "Planned",
      priority: "p2_high", state: "blocked", assignee: byName("Nikhil"), developer: devs[4],
      notes: "Blocked on DevOps — SSL cert auto-renewal failing for custom domains. Manish escalated to infra team.",
      createdBy: byName("Naman"), createdAt: daysAgo(4), updatedAt: daysAgo(1),
      blockerReason: "Waiting on DevOps team for SSL cert infra fix. ETA unknown.",
    },
    {
      title: "App Ecosystem — Push notification deep linking",
      module: "App Ecosystem", jiraKeys: ["NSJ-602"], taskType: "Planned",
      priority: "p3_medium", state: "blocked", assignee: byName("Bhumi"), developer: devs[3],
      notes: "Waiting for new build from dev. Karan working on deep link URL scheme changes.",
      createdBy: byName("Naman"), createdAt: daysAgo(3), updatedAt: daysAgo(2),
      blockerReason: "Waiting for dev build with updated deep link URL scheme.",
    },

    // ── QA SIGNOFF ──
    {
      title: "Checkout — Address autofill with Google Places API",
      module: "Frontend (Storefront & Core Features)", jiraKeys: ["NSJ-1180"], taskType: "Planned",
      priority: "p3_medium", state: "qa_signoff", assignee: byName("Vaibhav"), developer: devs[0],
      notes: "All 15 test cases passed. Verified on Chrome, Firefox, Edge. Mobile responsive OK.\nSplitting between Vaibhav (checkout flow) and Shahik (UI states).",
      createdBy: byName("Priya"), createdAt: daysAgo(2), updatedAt: hrsAgo(5),
      signoffNotes: "All cases passed on QA env. Recommend push to staging.",
    },
    {
      title: "Merchant Onboarding — GST verification flow",
      module: "Merchant Onboarding", jiraKeys: ["NSJ-1350"], taskType: "Planned",
      priority: "p2_high", state: "qa_signoff", assignee: byName("Shahik"), developer: devs[1],
      notes: "GST validation API integration verified. Edge cases: invalid GSTIN, inactive GSTIN, rate limit handling all pass.",
      createdBy: byName("Priya"), createdAt: daysAgo(3), updatedAt: hrsAgo(8),
      signoffNotes: "Signed off. 22/22 test cases passed including negative scenarios.",
    },
    {
      title: "Backend — Order export CSV encoding fix",
      module: "Backend (Admin)", jiraKeys: ["INFN-1062"], taskType: "Hotfix",
      priority: "p1_critical", state: "qa_signoff", assignee: byName("Umang"), developer: devs[2],
      notes: "Unicode characters in product names were breaking CSV exports. Rohit fixed encoding to UTF-8 BOM. Verified with Hindi, Tamil, Bengali product names.",
      createdBy: byName("Naman"), createdAt: daysAgo(2), updatedAt: hrsAgo(2),
      signoffNotes: "Hotfix verified. Unicode handling correct. Safe to deploy.",
    },

    // ── PM VERIFIED ──
    {
      title: "Storefront — Lazy loading for product images",
      module: "Frontend (Storefront & Core Features)", jiraKeys: ["NSJ-1390"], taskType: "Planned",
      priority: "p3_medium", state: "pm_verified", assignee: byName("Vaibhav"), developer: devs[0],
      notes: "Intersection Observer implementation. Lighthouse score improved from 62 to 89 on mobile.",
      createdBy: byName("Priya"), createdAt: daysAgo(5), updatedAt: daysAgo(1),
      pmVerifyNotes: "Verified on staging. Performance numbers look good. Ship it.",
    },
    {
      title: "Merchant Service — Automated payout schedule",
      module: "Merchant Service", jiraKeys: ["NSJ-1320"], taskType: "Planned",
      priority: "p2_high", state: "pm_verified", assignee: byName("Nikhil"), developer: devs[4],
      notes: "R2 complete. 3 bugs filed during R1, all resolved. Payout scheduling and T+2 settlement verified.",
      createdBy: byName("Naman"), createdAt: daysAgo(4), updatedAt: daysAgo(0.5),
      pmVerifyNotes: "Approved. Payout logic correct. Ready for production.",
    },

    // ── DONE ──
    {
      title: "Backend — Inventory sync with warehouse API",
      module: "Backend (Admin)", jiraKeys: ["INFN-1610"], taskType: "Planned",
      priority: "p3_medium", state: "done", assignee: byName("Ujjwal"), developer: devs[2],
      notes: "Closed. Monitoring for 48h — no discrepancies detected. Stock counts matching between systems.",
      createdBy: byName("Priya"), createdAt: daysAgo(9), updatedAt: daysAgo(2),
    },
    {
      title: "Backend — Cart merge on login (guest → registered)",
      module: "Backend (Admin)", jiraKeys: ["INFN-1620"], taskType: "Planned",
      priority: "p4_low", state: "done", assignee: byName("Umang"), developer: devs[2],
      notes: "Live since last week. No issues reported.",
      createdBy: byName("Priya"), createdAt: daysAgo(10), updatedAt: daysAgo(5),
    },
    {
      title: "App Ecosystem — Wishlist sync across devices",
      module: "App Ecosystem", jiraKeys: ["NSJ-540"], taskType: "Planned",
      priority: "p3_medium", state: "done", assignee: byName("Bhumi"), developer: devs[3],
      notes: "Sign-off done. Wishlist persists across app reinstall and web login.",
      createdBy: byName("Naman"), createdAt: daysAgo(8), updatedAt: daysAgo(3),
    },
    {
      title: "Payments — UPI intent flow on Android",
      module: "Payments", jiraKeys: ["INFN-1700"], taskType: "Planned",
      priority: "p2_high", state: "done", assignee: byName("Shahik"), developer: devs[6],
      notes: "UPI intent tested with GPay, PhonePe, Paytm, BHIM. All pass. Transaction callbacks verified.",
      createdBy: byName("Priya"), createdAt: daysAgo(6), updatedAt: daysAgo(2),
    },

    // ── REJECTED ──
    {
      title: "Storefront — Dark mode toggle",
      module: "Frontend (Storefront & Core Features)", jiraKeys: ["NSJ-1500"], taskType: "Ad-hoc",
      priority: "p4_low", state: "rejected", assignee: byName("Vaibhav"), developer: devs[0],
      notes: "Deprioritized — design team hasn't finalized dark mode palette. Will revisit next quarter.",
      createdBy: byName("Priya"), createdAt: daysAgo(5), updatedAt: daysAgo(3),
    },

    // ── More IN PROGRESS for a realistic board ──
    {
      title: "Integrations — Google Analytics 4 e-commerce events",
      module: "Integrations", jiraKeys: ["NSJ-1430"], taskType: "Planned",
      priority: "p3_medium", state: "in_progress", assignee: byName("Shahik"), developer: devs[5],
      notes: "Verifying: view_item, add_to_cart, begin_checkout, purchase events.\n8/12 events validated. Remaining: refund, view_cart, remove_from_cart, select_promotion.",
      createdBy: byName("Priya"), createdAt: daysAgo(2), updatedAt: hrsAgo(4),
    },
    {
      title: "Merchant Onboarding — Store setup wizard step validation",
      module: "Merchant Onboarding", jiraKeys: ["NSJ-1410"], taskType: "Planned",
      priority: "p3_medium", state: "assigned", assignee: byName("Umang"), developer: devs[1],
      notes: "New wizard flow — 5 steps. Need to validate required fields, back navigation, progress persistence.",
      createdBy: byName("Naman"), createdAt: daysAgo(1), updatedAt: hrsAgo(10),
    },
  ];

  // Build task objects with proper state histories
  const tasks = taskDefs.map((def) => {
    const id = uid();
    const stateHistory = buildStateHistory(def);
    return {
      id,
      title: def.title,
      module: def.module,
      jiraKeys: def.jiraKeys || [],
      taskType: def.taskType || "Planned",
      priority: def.priority || "p3_medium",
      expectedQaDate: def.eta || null,
      notes: def.notes || "",
      state: def.state,
      createdBy: def.createdBy,
      assignee: def.assignee || null,
      developer: def.developer || "",
      createdAt: def.createdAt,
      updatedAt: def.updatedAt,
      stateHistory,
      slaStart: new Date(def.createdAt).getTime(),
      blockerReason: def.blockerReason || "",
      signoffNotes: def.signoffNotes || "",
      pmVerifyNotes: def.pmVerifyNotes || "",
    };
  });

  setTasks(tasks);
  set("seeded", true);
  return true;
}

function buildStateHistory(def) {
  const history = [{ state: "submitted", at: def.createdAt, by: def.createdBy }];
  const flow = ["submitted", "assigned", "in_progress", "blocked", "qa_signoff", "pm_verified", "done", "rejected"];
  const idx = flow.indexOf(def.state);

  // Walk through states up to current
  if (idx >= 1 && def.state !== "rejected") {
    history.push({ state: "assigned", at: hrsAgo(48), by: def.createdBy });
  }
  if (idx >= 2) {
    history.push({ state: "in_progress", at: hrsAgo(36), by: def.assignee });
  }
  if (def.state === "blocked") {
    history.push({ state: "blocked", at: def.updatedAt, by: def.assignee });
  }
  if (idx >= 4 && def.state !== "blocked") {
    history.push({ state: "qa_signoff", at: hrsAgo(12), by: def.assignee });
  }
  if (idx >= 5) {
    history.push({ state: "pm_verified", at: hrsAgo(6), by: def.createdBy });
  }
  if (def.state === "done") {
    history.push({ state: "done", at: def.updatedAt, by: def.createdBy });
  }
  if (def.state === "rejected") {
    history.push({ state: "rejected", at: def.updatedAt, by: def.createdBy });
  }

  return history;
}

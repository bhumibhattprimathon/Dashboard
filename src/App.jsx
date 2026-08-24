import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import * as store from "./store";
import { notify, updateTabBadge } from "./notifications";
import { parseGoogleSheetUrl, fetchSheet } from "./sheets";
import { parseCSVRow } from "./utils/parseCSVRow";
import * as api from "./api";

import SetupScreen from "./features/sheets/SetupScreen";
import TopBar from "./components/layout/TopBar";
import SideNav from "./components/layout/SideNav";

import HomeView from "./features/home/HomeView";
import TasksView from "./features/tasks/TasksView";
import TaskDetailPanel from "./features/tasks/TaskDetailPanel";
import NewTaskModal from "./features/tasks/NewTaskModal";
import ConnectSheetModal from "./features/tasks/ImportSheetModal";
import InboxView from "./features/inbox/InboxView";
import QueriesView from "./features/queries/QueriesView";
import AvailabilityView from "./features/availability/AvailabilityView";
import AnalyticsView from "./features/analytics/AnalyticsView";
import PMDashboardView from "./features/pm/PMDashboardView";
import UserManagement from "./features/admin/UserManagement";
import CSVImportModal from "./features/admin/CSVImportModal";

const VIEW_TITLES = {
  home: "Dashboard",
  tasks: "Tasks",
  inbox: "Inbox",
  queries: "Queries",
  availability: "QA Board",
  analytics: "Intelligence",
  pm_dashboard: "My Submissions",
  users: "User Management",
};

export default function App() {
  // ── Session (persisted) ──────────────────────────────────────────────
  const [user, setUser] = useState(() => store.getUser());
  const [view, setView] = useState(() => {
    try { return sessionStorage.getItem("qadash_view") || "home"; } catch { return "home"; }
  });
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try { return localStorage.getItem("qadash_sidebar") === "collapsed"; } catch { return false; }
  });

  const changeView = useCallback((v) => {
    setView(v);
    try { sessionStorage.setItem("qadash_view", v); } catch {}
  }, []);

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try { localStorage.setItem("qadash_sidebar", next ? "collapsed" : "expanded"); } catch {}
      return next;
    });
  }, []);

  // One-time data wipe: clear all legacy seed data
  useMemo(() => {
    if (!localStorage.getItem("qadash_data_wiped_v1")) {
      store.clearAll();
      localStorage.setItem("qadash_data_wiped_v1", "1");
    }
  }, []);

  // ── Sync from API on load ──────────────────────────────────────────────
  // Users: load from API → rebuild localStorage with hashed passwords
  // Tasks: load from API → convert to internal task objects
  const [apiReady, setApiReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function syncFromAPI() {
      try {
        // Sync users
        const csvUsers = await api.fetchUsers();
        if (cancelled) return;
        const oldUsers = store.getUsers();
        const newUsers = [];
        for (const row of csvUsers) {
          const email = (row.Email || "").toLowerCase().trim();
          const name = (row.Name || "").trim();
          if (!name || !email) continue;
          const role = (row.Role || "qa").toLowerCase();
          const password = row.Password || (name.split(/\s+/)[0] + "@prima");
          const existing = oldUsers.find((u) => u.email === email);
          const passwordHash = await store._hashPassword(password);
          newUsers.push({
            id: row.id || existing?.id || (Date.now().toString(36) + Math.random().toString(36).slice(2, 7)),
            name, email, role, passwordHash,
            createdAt: existing?.createdAt || new Date().toISOString(),
          });
        }
        store.setUsers(newUsers);
        // Refresh session user
        const sessionUser = store.getUser();
        if (sessionUser) {
          const updated = newUsers.find((u) => u.id === sessionUser.id || u.email === sessionUser.email);
          if (updated) { store.setCurrentUser(updated); setUser(updated); }
        }

        // Sync tasks
        const csvTasks = await api.fetchTasks();
        if (cancelled) return;
        const existingTasks = store.getTasks();
        const existingIds = new Set(existingTasks.map((t) => t.id));
        // Build task objects from API rows
        const apiTasks = csvTasks.map((row) => {
          // Match QA Assignee by name, partial name, last name, or email
          const qaField = (row["QA Assignee"] || row["Assignee Email"] || "").trim().toLowerCase();
          const qaUser = qaField ? newUsers.find((u) => {
            const n = u.name.toLowerCase();
            const parts = n.split(/\s+/);
            const qParts = qaField.split(/\s+/);
            return n === qaField || // exact match
              u.email.toLowerCase() === qaField || // email match
              parts[0] === qaField || // first name match
              parts[parts.length - 1] === qParts[qParts.length - 1] || // last name match
              n.includes(qaField) || qaField.includes(parts[0]); // partial match
          }) : null;
          // Match PM by name or email
          const pmName = (row["PM Name"] || "").trim();
          const pmEmail = (row["PM Email"] || row["Created By"] || "").trim();
          const pmUser = pmEmail ? newUsers.find((u) => u.email === pmEmail.toLowerCase() || u.name.toLowerCase() === pmEmail.toLowerCase()) : (pmName ? newUsers.find((u) => u.name.toLowerCase() === pmName.toLowerCase()) : null);
          const jiraRaw = (row["Jira Ticket Key"] || row["Jira Keys"] || "").trim();
          const stateRaw = (row["QA Status"] || row["State"] || "not_received").toLowerCase().replace(/\s+/g, "_");
          const validStates = store.getTaskStates();
          let stateHistory;
          try {
            stateHistory = row["State History"] ? JSON.parse(row["State History"]) : null;
          } catch { stateHistory = null; }
          const finalState = validStates[stateRaw] ? stateRaw : "not_received";
          const timestamp = row.Timestamp || row["Created At"] || new Date().toISOString();
          return {
            id: row.id || (Date.now().toString(36) + Math.random().toString(36).slice(2, 7)),
            title: (row["Ticket Title"] || row["Title"] || "").trim(),
            module: (row.Module || "Other").trim(),
            jiraKeys: jiraRaw ? jiraRaw.split(/[,;|]/).map((s) => s.trim()).filter(Boolean) : [],
            taskType: (row["Task Type"] || "Planned").trim(),
            priority: row.Priority || "p3_medium",
            expectedQaDate: (row["Expected Ready-for-QA Date"] || row["Expected QA Date"] || "").trim() || null,
            notes: (row["Notes / Dependencies"] || row["Notes"] || "").trim(),
            devAssignee: (row["Assignee Name"] || "").trim(),
            ticketStatus: (row["Ticket Status"] || "").trim(),
            leadNotes: (row["QA Lead Notes"] || "").trim(),
            state: finalState,
            createdBy: pmUser?.id || null,
            assignee: qaUser?.id || null,
            source: "api",
            createdAt: timestamp,
            updatedAt: timestamp,
            stateHistory: stateHistory || [{ state: finalState, at: timestamp, by: pmUser?.id || null }],
            slaStart: row["SLA Start"] ? Number(row["SLA Start"]) : Date.now(),
            blockerReason: row["Blocker Reason"] || "",
            signoffNotes: "",
            pmVerifyNotes: "",
          };
        });
        // Replace all tasks with API data
        store.setTasks(apiTasks);

        // Sync queries from API
        try {
          const apiQueries = await api.fetchQueries();
          if (!cancelled) store.setQueries(apiQueries);
        } catch {}

        // Sync notifications from API
        try {
          const apiNotifs = await api.fetchNotifications();
          if (!cancelled) store.setAllNotifications(apiNotifs);
        } catch {}

        setApiReady(true);
        reload();
      } catch {
        // API not available — fall back to localStorage
        setApiReady(false);
        // Try loading from static CSV as fallback
        try {
          const usersRes = await fetch("/users.csv?" + Date.now());
          if (usersRes.ok) {
            const text = await usersRes.text();
            const lines = text.split(/\r?\n/).filter((l) => l.trim());
            if (lines.length >= 2) {
              const headers = parseCSVRow(lines[0]).map((h) => h.trim());
              const oldUsers = store.getUsers();
              const newUsers = [];
              for (let i = 1; i < lines.length; i++) {
                const cells = parseCSVRow(lines[i]);
                if (cells.every((c) => !c.trim())) continue;
                const row = {};
                headers.forEach((h, idx) => { row[h] = (cells[idx] || "").trim(); });
                if (!row["Name"] || !row["Email"]) continue;
                const email = row["Email"].toLowerCase().trim();
                const existing = oldUsers.find((u) => u.email === email);
                const pw = row["Password"] || (row["Name"].split(/\s+/)[0] + "@prima");
                const passwordHash = await store._hashPassword(pw);
                newUsers.push({
                  id: row["id"] || existing?.id || (Date.now().toString(36) + Math.random().toString(36).slice(2, 7)),
                  name: row["Name"], email, role: (row["Role"] || "qa").toLowerCase(), passwordHash,
                  createdAt: existing?.createdAt || new Date().toISOString(),
                });
              }
              store.setUsers(newUsers);
              const sessionUser = store.getUser();
              if (sessionUser) {
                const updated = newUsers.find((u) => u.id === sessionUser.id || u.email === sessionUser.email);
                if (updated) { store.setCurrentUser(updated); setUser(updated); }
              }
            }
          }
        } catch {}
        reload();
      }
    }
    syncFromAPI();
    return () => { cancelled = true; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Data ──────────────────────────────────────────────────────────────
  const [tasks, setTasks] = useState(() => store.getTasks());
  const [users, setUsers] = useState(() => store.getUsers());
  const [queries, setQueries] = useState(() => store.getQueries());
  const [availability, setAvailability] = useState(() => store.getAvailability());
  const [notifications, setNotifications] = useState([]);
  const [csvImportMode, setCsvImportMode] = useState(null); // "tasks" | "users" | null
  const [creating, setCreating] = useState(false);
  const [importing, setImporting] = useState(false);
  const [openTask, setOpenTask] = useState(null);

  const userRef = useRef(user);
  userRef.current = user;

  const reload = useCallback(() => {
    setTasks(store.getTasks());
    setUsers(store.getUsers());
    setQueries(store.getQueries());
    setAvailability(store.getAvailability());
    const u = userRef.current;
    if (u) setNotifications(store.getNotifications(u.id));
  }, []);

  useEffect(() => {
    if (user) setNotifications(store.getNotifications(user.id));
  }, [user]);

  // ── Poll API for fresh data every 15s (keeps remote devices in sync) ──
  useEffect(() => {
    if (!apiReady || !user) return;
    const poll = async () => {
      try {
        const [csvTasks, apiQueries, apiNotifs] = await Promise.all([
          api.fetchTasks(),
          api.fetchQueries(),
          api.fetchNotifications(),
        ]);
        const currentUsers = store.getUsers();
        const apiTasks = csvTasks.map((row) => {
          const qaField = (row["QA Assignee"] || row["Assignee Email"] || "").trim().toLowerCase();
          const qaUser = qaField ? currentUsers.find((u) => {
            const n = u.name.toLowerCase();
            const parts = n.split(/\s+/);
            return n === qaField || u.email.toLowerCase() === qaField || parts[0] === qaField || n.includes(qaField) || qaField.includes(parts[0]);
          }) : null;
          const pmEmail = (row["PM Email"] || row["Created By"] || "").trim();
          const pmUser = pmEmail ? currentUsers.find((u) => u.email === pmEmail.toLowerCase() || u.name.toLowerCase() === pmEmail.toLowerCase()) : null;
          const jiraRaw = (row["Jira Ticket Key"] || row["Jira Keys"] || "").trim();
          const stateRaw = (row["QA Status"] || row["State"] || "not_received").toLowerCase().replace(/\s+/g, "_");
          const validStates = store.getTaskStates();
          let stateHistory;
          try { stateHistory = row["State History"] ? JSON.parse(row["State History"]) : null; } catch { stateHistory = null; }
          const finalState = validStates[stateRaw] ? stateRaw : "not_received";
          const timestamp = row.Timestamp || row["Created At"] || new Date().toISOString();
          return {
            id: row.id || (Date.now().toString(36) + Math.random().toString(36).slice(2, 7)),
            title: (row["Ticket Title"] || row["Title"] || "").trim(),
            module: (row.Module || "Other").trim(),
            jiraKeys: jiraRaw ? jiraRaw.split(/[,;|]/).map((s) => s.trim()).filter(Boolean) : [],
            taskType: (row["Task Type"] || "Planned").trim(),
            priority: row.Priority || "p3_medium",
            expectedQaDate: (row["Expected Ready-for-QA Date"] || row["Expected QA Date"] || "").trim() || null,
            notes: (row["Notes / Dependencies"] || row["Notes"] || "").trim(),
            devAssignee: (row["Assignee Name"] || "").trim(),
            ticketStatus: (row["Ticket Status"] || "").trim(),
            leadNotes: (row["QA Lead Notes"] || "").trim(),
            state: finalState,
            createdBy: pmUser?.id || null,
            assignee: qaUser?.id || null,
            source: "api",
            createdAt: timestamp,
            updatedAt: timestamp,
            stateHistory: stateHistory || [{ state: finalState, at: timestamp, by: pmUser?.id || null }],
            slaStart: row["SLA Start"] ? Number(row["SLA Start"]) : Date.now(),
            blockerReason: row["Blocker Reason"] || "",
            signoffNotes: "",
            pmVerifyNotes: "",
          };
        });
        store.setTasks(apiTasks);
        store.setQueries(apiQueries);
        store.setAllNotifications(apiNotifs);
        reload();
      } catch {}
    };
    const id = setInterval(poll, 15000);
    return () => clearInterval(id);
  }, [apiReady, user, reload]);

  // ── SLA breach notification (every 30s) ──────────────────────────────
  useEffect(() => {
    if (!user) return;
    const check = () => {
      store.getTasks().forEach((task) => {
        if (task.state === "done") return;
        const sla = store.getTaskSLA(task);
        if (sla.breached && task.state === "blocked") {
          addNotif({
            toUserId: task.createdBy,
            type: "sla_breach",
            title: "SLA breached — blocked task",
            message: `"${task.title || task.jiraKeys?.join(", ")}" blocked too long`,
            metadata: { taskId: task.id },
          });
          reload();
        }
      });
    };
    check();
    const id = setInterval(check, 30000);
    return () => clearInterval(id);
  }, [user, reload]);

  // ── Auth ──────────────────────────────────────────────────────────────
  const handleSetup = (authedUser) => {
    store.setCurrentUser(authedUser);
    setUser(authedUser);
    reload();
  };

  const handleLogout = () => {
    store.clearCurrentUser();
    setUser(null);
    changeView("home");
  };

  // ── Sync helper: convert task to CSV row and push to API ───────────────
  const taskToCSVRow = (task) => {
    const qaUser = store.getUserById(task.assignee);
    const creatorUser = store.getUserById(task.createdBy);
    return {
      id: task.id,
      Timestamp: task.createdAt || "",
      "PM Email": creatorUser?.email || "",
      "PM Name": creatorUser?.name || "",
      Module: task.module,
      "Jira Ticket Key": (task.jiraKeys || []).join(", "),
      "Ticket Title": task.title,
      "Task Type": task.taskType,
      Priority: task.priority,
      "Expected Ready-for-QA Date": task.expectedQaDate || "",
      "Notes / Dependencies": task.notes || "",
      "Assignee Name": task.devAssignee || "",
      "Ticket Status": task.ticketStatus || "",
      "QA Assignee": qaUser?.name || "",
      "QA Status": task.state,
      "QA Lead Notes": task.leadNotes || "",
      "State History": JSON.stringify(task.stateHistory || []),
      "SLA Start": task.slaStart || "",
      "Blocker Reason": task.blockerReason || "",
    };
  };

  const syncTaskToAPI = (task) => {
    if (!task) return;
    api.updateTaskAPI(task.id, taskToCSVRow(task)).catch(() => {});
  };

  // Helper: add notification to both localStorage and API
  const addNotif = (data) => {
    const notif = store.addNotification(data);
    api.createNotificationAPI(notif).catch(() => {});
    return notif;
  };

  // ── Task actions ──────────────────────────────────────────────────────
  const handleCreateTask = (taskData) => {
    const task = store.createTask(taskData);
    api.createTaskAPI(taskToCSVRow(task)).catch(() => {});
    if (task.assignee) {
      addNotif({
        toUserId: task.assignee, type: "task_assigned",
        title: "New task assigned", message: `"${task.title}" from ${user.name}`,
        metadata: { taskId: task.id },
      });
      notify("Task Assigned", task.title, 0);
    }
    reload();
    setCreating(false);
  };

  const handleDeleteTask = (taskId) => {
    store.deleteTask(taskId);
    api.deleteTaskAPI(taskId).catch(() => {});
    if (openTask?.id === taskId) setOpenTask(null);
    reload();
  };

  const handleUpdateTask = (taskId, patch) => {
    store.updateTask(taskId, patch);
    const updated = store.getTaskById(taskId);
    syncTaskToAPI(updated);
    if (openTask?.id === taskId) setOpenTask(updated);
    reload();
  };

  const handleTransition = (taskId, newState, extra = {}) => {
    const task = store.getTaskById(taskId);
    if (!task) return;
    const updated = store.transitionTask(taskId, newState, user.id, extra);
    if (!updated) return;
    const label = updated.title || updated.jiraKeys?.join(", ") || "Task";

    const notifs = {
      not_started: () => extra.assignee && addNotif({ toUserId: extra.assignee, type: "task_assigned", title: "Task assigned", message: `"${label}" — ${updated.module}`, metadata: { taskId } }),
      blocked:     () => { addNotif({ toUserId: updated.createdBy, type: "blocker", title: "Task blocked", message: `"${label}" — ${extra.blockerReason || ""}`, metadata: { taskId } }); notify("Blocked", label, 0); },
      qa_signoff:  () => { addNotif({ toUserId: updated.createdBy, type: "qa_signoff", title: "QA Sign Off", message: `"${label}" — ${extra.environment || ""}`, metadata: { taskId } }); notify("QA Sign Off", label, 0); },
      done:        () => [updated.createdBy, updated.assignee].filter(Boolean).forEach((uid) => addNotif({ toUserId: uid, type: "task_done", title: "Done (Live)", message: `"${label}"`, metadata: { taskId } })),
      reopened:    () => updated.assignee && addNotif({ toUserId: updated.assignee, type: "reopened", title: "Task reopened", message: `"${label}"`, metadata: { taskId } }),
    };
    notifs[newState]?.();

    const final = store.getTaskById(taskId);
    syncTaskToAPI(final);
    if (openTask?.id === taskId) setOpenTask(final);
    reload();
  };

  // ── Query actions ─────────────────────────────────────────────────────
  const handleCreateQuery = (data) => {
    const q = store.createQuery(data);
    api.createQueryAPI(q).catch(() => {});
    addNotif({ toUserId: q.toUserId, type: "query", title: "New query", message: `"${q.title}" from ${user.name}`, metadata: { queryId: q.id } });
    notify("New Query", q.title, 0);
    reload();
  };
  const handleAnswerQuery = (id, answer) => {
    const q = store.answerQuery(id, answer, user.id);
    if (q) {
      api.updateQueryAPI(id, { answer, status: "answered", answeredAt: q.answeredAt, answeredBy: user.id }).catch(() => {});
      addNotif({ toUserId: q.fromUserId, type: "query_answered", title: "Query answered", message: `"${q.title}"`, metadata: { queryId: q.id } });
    }
    reload();
  };
  const handleCloseQuery = (id) => {
    store.closeQuery(id);
    api.updateQueryAPI(id, { status: "closed", closedAt: new Date().toISOString() }).catch(() => {});
    reload();
  };

  // ── Other actions ─────────────────────────────────────────────────────
  const handleUpdateAvailability = (userId, entries) => { store.updateMyAvailability(userId, entries); reload(); };
  const handleMarkRead = (id) => { store.markNotifRead(id); api.markNotifReadAPI(id).catch(() => {}); reload(); };
  const handleMarkAllRead = () => { if (user) { store.markAllNotifsRead(user.id); api.markAllNotifsReadAPI(user.id).catch(() => {}); reload(); } };

  // ── Derived ───────────────────────────────────────────────────────────
  const qaMembers = useMemo(() => users.filter((u) => u.role === "qa"), [users]);
  const unreadCount = useMemo(() => notifications.filter((n) => !n.isRead).length, [notifications]);
  const activeTaskCount = useMemo(() =>
    tasks.filter((t) => t.assignee === user?.id && t.state !== "done").length,
    [tasks, user]
  );
  useEffect(() => { updateTabBadge(unreadCount); }, [unreadCount]);

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // ── Render ────────────────────────────────────────────────────────────
  if (!user) return <SetupScreen onSave={handleSetup} />;

  return (
    <div className="flex min-h-screen" style={{ background: "var(--bg)" }}>
      {/* Sidebar — desktop + mobile drawer */}
      <SideNav
        view={view}
        onViewChange={changeView}
        user={user}
        onLogout={handleLogout}
        unreadCount={unreadCount}
        taskCount={activeTaskCount}
        collapsed={sidebarCollapsed}
        onToggleCollapse={toggleSidebar}
        mobileOpen={mobileSidebarOpen}
        onMobileClose={() => setMobileSidebarOpen(false)}
      />

      {/* Main area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          user={user}
          view={view}
          onViewChange={changeView}
          unreadCount={unreadCount}
          pageTitle={VIEW_TITLES[view] || "Dashboard"}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
        />

        <main className="flex-1 max-w-[1100px] w-full mx-auto px-4 sm:px-6 py-4">
          {view === "home" && (
            <HomeView
              currentUser={user} tasks={tasks} users={users} queries={queries}
              notifications={notifications}
              onNav={changeView}
              onOpenTask={(t) => { setOpenTask(t); changeView("tasks"); }}
              onUpdateTask={handleUpdateTask}
            />
          )}

          {view === "tasks" && (
            <TasksView
              tasks={tasks} currentUser={user} users={users}
              onTransition={handleTransition}
              onOpenTask={setOpenTask}
              onCreateTask={() => setCreating(true)}
              onImportSheet={() => setImporting(true)}
              onDeleteTask={handleDeleteTask}
              onImportCSV={() => setCsvImportMode("tasks")}
            />
          )}

          {view === "inbox" && (
            <InboxView
              notifications={notifications}
              onMarkRead={handleMarkRead}
              onMarkAllRead={handleMarkAllRead}
              onOpenTask={(taskId) => {
                const t = store.getTaskById(taskId);
                if (t) { setOpenTask(t); changeView("tasks"); }
              }}
            />
          )}

          {view === "queries" && (
            <QueriesView
              currentUser={user} users={users} queries={queries}
              onCreateQuery={handleCreateQuery}
              onAnswerQuery={handleAnswerQuery}
              onCloseQuery={handleCloseQuery}
            />
          )}

          {view === "availability" && (
            <AvailabilityView
              currentUser={user} users={users} tasks={tasks}
              availability={availability}
              onUpdateAvailability={handleUpdateAvailability}
            />
          )}

          {view === "analytics" && (
            <AnalyticsView tasks={tasks} users={users} queries={queries} />
          )}

          {view === "pm_dashboard" && (
            <PMDashboardView currentUser={user} tasks={tasks} users={users} queries={queries} />
          )}

          {view === "users" && (
            <UserManagement onReload={reload} onImportCSV={() => setCsvImportMode("users")} />
          )}
        </main>
      </div>

      {/* Overlays */}
      <TaskDetailPanel
        task={openTask} open={!!openTask} onClose={() => setOpenTask(null)}
        onTransition={handleTransition} onUpdateTask={handleUpdateTask}
        onDeleteTask={handleDeleteTask} users={users} currentUser={user}
      />

      <NewTaskModal
        open={creating} onClose={() => setCreating(false)}
        onCreate={handleCreateTask} qaMembers={qaMembers} currentUser={user}
      />

      <ConnectSheetModal
        open={importing}
        onClose={() => setImporting(false)}
        onConnect={async (url) => {
          if (!url) return;
          const parsed = parseGoogleSheetUrl(url);
          if (!parsed) throw new Error("Invalid Google Sheets URL.");
          await fetchSheet(parsed.spreadsheetId, parsed.gid);
        }}
        currentUrl={(() => { try { return localStorage.getItem("qadash_connected_sheet_url") || ""; } catch { return ""; } })()}
      />

      <CSVImportModal
        open={!!csvImportMode}
        onClose={() => setCsvImportMode(null)}
        mode={csvImportMode}
        currentUser={user}
        onReload={reload}
      />
    </div>
  );
}

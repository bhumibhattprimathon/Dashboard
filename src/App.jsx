import React, { useState, useEffect, useCallback, useRef } from "react";
import * as api from "./api";

import LoginScreen from "./features/login/LoginScreen";
import TopBar from "./components/layout/TopBar";
import SideNav from "./components/layout/SideNav";
import TasksView from "./features/tasks/TasksView";
import AnalyticsView from "./features/analytics/AnalyticsView";
import AvailabilityView from "./features/availability/AvailabilityView";
import QueriesView from "./features/queries/QueriesView";
import InboxView from "./features/inbox/InboxView";
import SettingsView from "./features/settings/SettingsView";
import CommandView from "./features/command/CommandView";
import NewTaskModal from "./features/tasks/NewTaskModal";
import ChangePasswordModal from "./components/ui/ChangePasswordModal";

const VIEW_TITLES = {
  tasks: "Tasks",
  analytics: "Analytics",
  availability: "Availability",
  command: "Ask Me",
  queries: "Queries",
  inbox: "Inbox",
  settings: "Settings",
};

const VALID_VIEWS = ["tasks", "analytics", "availability", "command", "queries", "inbox", "settings"];

function getViewFromHash() {
  const hash = window.location.hash.replace("#/", "").replace("#", "");
  return VALID_VIEWS.includes(hash) ? hash : "tasks";
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [view, setView] = useState(getViewFromHash);
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem("qadash_sidebar") === "collapsed"; } catch { return false; }
  });

  // Data
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [settings, setSettings] = useState({ categories: [], statuses: [] });
  const [queries, setQueries] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [availability, setAvailability] = useState([]);

  const userRef = useRef(user);
  userRef.current = user;

  // Show create task modal from TopBar
  const [showQuickCreate, setShowQuickCreate] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);

  // ── Hash-based URL routing ──────────────────────────────────────────
  const navigate = useCallback((v) => {
    setView(v);
    window.location.hash = `#/${v}`;
  }, []);

  // Listen for browser back/forward
  useEffect(() => {
    const handler = () => setView(getViewFromHash());
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);

  // Sync hash on initial view
  useEffect(() => {
    if (!window.location.hash) window.location.hash = `#/${view}`;
  }, []);

  // Auth check
  useEffect(() => {
    api.validateSession().then((u) => {
      if (u) setUser(u);
      setAuthChecked(true);
    });
  }, []);

  useEffect(() => {
    const handler = () => { setUser(null); };
    window.addEventListener("auth:logout", handler);
    return () => window.removeEventListener("auth:logout", handler);
  }, []);

  // Track last manual edit time — poll skips if recent edit happened
  const lastEditRef = useRef(0);
  const markEdited = () => { lastEditRef.current = Date.now(); };

  // Initial data load (runs once on login)
  const loadData = useCallback(async () => {
    if (!userRef.current) return;
    try {
      const [t, u, s, q, n, a] = await Promise.all([
        api.fetchTasks(),
        api.fetchUsers(),
        api.fetchSettings(),
        api.fetchQueries().catch(() => []),
        api.fetchNotifications().catch(() => []),
        api.fetchAvailability().catch(() => []),
      ]);
      setTasks(t);
      setUsers(u);
      setSettings(s);
      setQueries(q);
      setNotifications(n);
      setAvailability(a);
    } catch (err) {
      console.error("Failed to load data:", err);
    }
  }, []);

  // Silent background sync — only syncs if no recent edits, doesn't touch tasks if unchanged
  const silentSync = useCallback(async () => {
    if (!userRef.current) return;
    // Skip if user edited something in the last 10 seconds
    if (Date.now() - lastEditRef.current < 10000) return;
    try {
      const [n, q] = await Promise.all([
        api.fetchNotifications().catch(() => null),
        api.fetchQueries().catch(() => null),
      ]);
      // Only update notifications and queries (lightweight, won't cause table re-render)
      if (n) setNotifications(n);
      if (q) setQueries(q);
    } catch {}
  }, []);

  useEffect(() => { if (user) loadData(); }, [user, loadData]);

  // Background poll — only syncs notifications/queries, every 30s, skips if recent edit
  useEffect(() => {
    if (!user) return;
    const id = setInterval(silentSync, 30000);
    return () => clearInterval(id);
  }, [user, silentSync]);

  // Handlers
  const handleLogin = (u) => setUser(u);

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
    navigate("tasks");
  };

  const toggleSidebar = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try { localStorage.setItem("qadash_sidebar", next ? "collapsed" : "expanded"); } catch {}
      return next;
    });
  };

  // ── Task CRUD (optimistic updates — no full reload) ──────────────────
  const handleCreateTask = async (data) => {
    const created = await api.createTask(data);
    setTasks((prev) => [created, ...prev]);
  };

  const handleUpdateTask = async (id, patch) => {
    markEdited();
    setTasks((prev) => prev.map((t) => t.id === id ? { ...t, ...patch } : t));
    api.updateTask(id, patch).catch((err) => {
      console.error("Failed to save task:", err);
      loadData();
    });
  };

  const handleDeleteTask = async (id) => {
    markEdited();
    setTasks((prev) => prev.filter((t) => t.id !== id));
    api.deleteTask(id).catch((err) => {
      console.error("Failed to delete task:", err);
      loadData();
    });
  };

  // Settings
  const handleUpdateSettings = async (patch) => {
    const updated = await api.updateSettings(patch);
    setSettings(updated);
  };

  // Users
  const handleCreateUser = async (data) => { const result = await api.createUser(data); await loadData(); return result; };
  const handleUpdateUser = async (id, patch) => { await api.updateUser(id, patch); await loadData(); };
  const handleDeleteUser = async (id) => { await api.deleteUser(id); await loadData(); };

  // ── Queries (optimistic) ────────────────────────────────────────────
  const handleCreateQuery = async (data) => {
    markEdited();
    const created = await api.createQuery(data);
    setQueries((prev) => [created, ...prev]);
  };

  const handleAnswerQuery = async (id, answer) => {
    markEdited();
    setQueries((prev) => prev.map((q) => q.id === id ? { ...q, answer, status: "answered", answeredAt: new Date().toISOString() } : q));
    api.answerQuery(id, answer).catch(() => loadData());
  };

  const handleCloseQuery = async (id) => {
    markEdited();
    setQueries((prev) => prev.map((q) => q.id === id ? { ...q, status: "closed", closedAt: new Date().toISOString() } : q));
    api.closeQuery(id).catch(() => loadData());
  };

  // ── Notifications (optimistic) ──────────────────────────────────────
  const handleMarkRead = async (id) => {
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, isRead: true } : n));
    api.markNotificationRead(id).catch(() => loadData());
  };

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    api.markAllNotificationsRead().catch(() => loadData());
  };

  // Availability
  const handleUpdateAvailability = async (data) => { await api.updateAvailability(data); await loadData(); };

  // Computed
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const canCreate = user && ["pm", "lead", "admin", "product"].includes(user.role);

  // View subtitle
  const getSubtitle = () => {
    switch (view) {
      case "tasks": return `${tasks.length} total tasks`;
      case "analytics": return `Insights across ${tasks.length} tasks`;
      case "availability": return `${users.filter((u) => u.role === "qa" || u.role === "lead").length} QA members`;
      case "queries": return `${queries.filter((q) => q.status === "open").length} open queries`;
      case "command": return "QA Copilot · AI-powered assistant";
      case "inbox": return unreadCount > 0 ? `${unreadCount} unread` : "All caught up";
      default: return "";
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT") return;
      if (e.key === "Escape") { setShowQuickCreate(false); setShowChangePassword(false); return; }
      if (e.key === "/") { e.preventDefault(); /* focus search handled by view */ return; }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // Render
  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }}>
        <div className="text-sm" style={{ color: "var(--muted)" }}>Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="flex min-h-screen" style={{ background: "var(--bg)" }}>
      <SideNav
        view={view}
        onViewChange={navigate}
        user={user}
        onLogout={handleLogout}
        onChangePassword={() => setShowChangePassword(true)}
        collapsed={collapsed}
        onToggleCollapse={toggleSidebar}
        unreadCount={unreadCount}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          user={user}
          pageTitle={VIEW_TITLES[view] || "Dashboard"}
          subtitle={getSubtitle()}
          unreadCount={unreadCount}
          onInbox={() => navigate("inbox")}
          canCreate={canCreate}
          onQuickCreate={() => setShowQuickCreate(true)}
        />

        <main className="flex-1 p-6">
          {view === "tasks" && (
            <TasksView
              tasks={tasks}
              users={users}
              settings={settings}
              currentUser={user}
              onCreateTask={handleCreateTask}
              onUpdateTask={handleUpdateTask}
              onDeleteTask={handleDeleteTask}
              onReload={loadData}
            />
          )}

          {view === "analytics" && (
            <AnalyticsView
              tasks={tasks}
              users={users}
              settings={settings}
              currentUser={user}
            />
          )}

          {view === "availability" && (
            <AvailabilityView
              tasks={tasks}
              users={users}
              currentUser={user}
              availability={availability}
              onUpdateAvailability={handleUpdateAvailability}
            />
          )}

          {view === "command" && (
            <CommandView
              geminiKey={settings.geminiKey || ""}
              tasks={tasks}
              users={users}
              settings={settings}
              currentUser={user}
            />
          )}

          {view === "queries" && (
            <QueriesView
              currentUser={user}
              users={users}
              queries={queries}
              onCreateQuery={handleCreateQuery}
              onAnswerQuery={handleAnswerQuery}
              onCloseQuery={handleCloseQuery}
            />
          )}

          {view === "inbox" && (
            <InboxView
              currentUser={user}
              notifications={notifications}
              onMarkRead={handleMarkRead}
              onMarkAllRead={handleMarkAllRead}
              onNavigate={navigate}
            />
          )}

          {view === "settings" && (
            <SettingsView
              settings={settings}
              users={users}
              currentUser={user}
              onUpdateSettings={handleUpdateSettings}
              onCreateUser={handleCreateUser}
              onUpdateUser={handleUpdateUser}
              onDeleteUser={handleDeleteUser}
            />
          )}
        </main>
      </div>

      {/* Quick Create Modal (from TopBar) */}
      {showQuickCreate && (
        <NewTaskModal
          settings={settings}
          users={users}
          currentUser={user}
          onClose={() => setShowQuickCreate(false)}
          onCreate={async (data) => {
            await handleCreateTask(data);
            setShowQuickCreate(false);
          }}
        />
      )}

      {/* Change Password Modal */}
      {showChangePassword && (
        <ChangePasswordModal
          onClose={() => setShowChangePassword(false)}
          onChangePassword={async (current, newPw) => {
            return await api.changePassword(current, newPw);
          }}
        />
      )}
    </div>
  );
}

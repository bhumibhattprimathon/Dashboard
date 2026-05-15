import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  fetchUsers, fetchPods, fetchStatuses, fetchSprints, fetchTasks, fetchMerchants,
  addTaskDb, updateTaskDb, deleteTaskDb,
  addTaskHistory,
  fetchNotifications, createNotifications,
  markNotificationRead, markAllNotificationsRead,
} from "./db";
import { CircleDot } from "lucide-react";

import LoginScreen from "./components/login/LoginScreen";
import TopBar from "./components/layout/TopBar";
import SideNav from "./components/layout/SideNav";
import BottomNav from "./components/layout/BottomNav";
import TasksView from "./features/tasks/TasksView";
import TaskDetailPanel from "./features/tasks/TaskDetailPanel";
import NewTaskModal from "./features/tasks/NewTaskModal";
import AnalyticsView from "./features/analytics/AnalyticsView";
import SettingsView from "./features/settings/SettingsView";
import InboxView from "./features/inbox/InboxView";
import DSMView from "./features/dsm/DSMView";
import SanityView from "./features/sanity/SanityView";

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
    <LoginScreen leads={leads} members={members} onLogin={(u) => { localStorage.setItem("qa_user", JSON.stringify(u)); setUser(u); }} />
  );

  if (!dbReady) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }}>
      <div className="text-center">
        <div className="w-8 h-8 rounded-md flex items-center justify-center mx-auto mb-3" style={{ background: "var(--ink)" }}>
          <CircleDot size={16} color="#F7F4EE" />
        </div>
        <div className="text-sm font-medium" style={{ color: "var(--ink-2)" }}>Loading...</div>
      </div>
    </div>
  );

  return (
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
  );
}

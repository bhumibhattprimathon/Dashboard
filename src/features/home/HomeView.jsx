import React, { useMemo, useState } from "react";
import {
  AlertTriangle, Clock, CheckCircle2, Inbox, ArrowRight,
  Zap, ShieldAlert, ListTodo, ChevronDown, ChevronRight,
  BarChart3, Users as UsersIcon, FileText, AlertCircle,
} from "lucide-react";
import { getTaskStates, PRIORITIES, MODULES, getTaskSLA, getUserById } from "../../store";
import Avatar from "../../components/ui/Avatar";

const ago = (iso) => {
  if (!iso) return "";
  const ms = Date.now() - new Date(iso).getTime();
  const m = Math.floor(ms / 60000);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
};

const fmtDate = (iso) => {
  if (!iso) return "—";
  try { return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" }); } catch { return "—"; }
};

const StateBadge = ({ state }) => {
  const s = getTaskStates()[state];
  if (!s) return null;
  return <span className="px-1.5 py-0.5 rounded text-[10px] font-medium whitespace-nowrap" style={{ background: s.bg, color: s.fg }}>{s.label}</span>;
};

const PriBadge = ({ pri }) => {
  const p = PRIORITIES[pri];
  if (!p) return null;
  return <span className="px-1.5 py-0.5 rounded text-[10px] font-medium whitespace-nowrap" style={{ background: p.bg, color: p.fg }}>{p.label}</span>;
};

const HomeView = ({ currentUser, tasks, users, queries, notifications, onNav, onOpenTask, onUpdateTask }) => {
  const role = currentUser?.role;

  if (role === "lead") return <LeadDashboard currentUser={currentUser} tasks={tasks} users={users} notifications={notifications} onNav={onNav} onOpenTask={onOpenTask} onUpdateTask={onUpdateTask} />;
  if (role === "pm" || role === "product") return <PMDashboard currentUser={currentUser} tasks={tasks} users={users} notifications={notifications} onNav={onNav} onOpenTask={onOpenTask} />;
  return <QADashboard currentUser={currentUser} tasks={tasks} users={users} notifications={notifications} onNav={onNav} onOpenTask={onOpenTask} />;
};

// ═══════════════════════════════════════════════════════════════════════
//  LEAD DASHBOARD
// ═══════════════════════════════════════════════════════════════════════

const LeadDashboard = ({ currentUser, tasks, users, notifications, onNav, onOpenTask, onUpdateTask }) => {
  const [expandedQA, setExpandedQA] = useState(null);
  const unread = notifications.filter((n) => !n.isRead).length;
  const qaMembers = users.filter((u) => u.role === "qa" || u.role === "lead");

  const unassignedTasks = useMemo(() =>
    tasks.filter((t) => !t.assignee || t.state === "not_received"),
    [tasks]
  );

  const blockedTasks = useMemo(() =>
    tasks.filter((t) => t.state === "blocked"),
    [tasks]
  );

  const activeTasks = useMemo(() =>
    tasks.filter((t) => t.state !== "done"),
    [tasks]
  );

  const etaBreached = useMemo(() =>
    tasks.filter((t) => {
      if (t.state === "done" || !t.expectedQaDate) return false;
      return new Date(t.expectedQaDate) < new Date();
    }),
    [tasks]
  );

  // Weekly stats by module
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const weeklyByModule = useMemo(() => {
    const map = {};
    MODULES.forEach((m) => { map[m] = { done: 0, active: 0, blocked: 0 }; });
    tasks.forEach((t) => {
      const m = t.module || "Other";
      if (!map[m]) map[m] = { done: 0, active: 0, blocked: 0 };
      if (t.state === "done" && new Date(t.updatedAt) > new Date(weekAgo)) map[m].done++;
      else if (t.state === "blocked") map[m].blocked++;
      else if (t.state !== "done") map[m].active++;
    });
    return Object.entries(map).filter(([, v]) => v.done + v.active + v.blocked > 0);
  }, [tasks]);

  const maxBar = Math.max(1, ...weeklyByModule.map(([, v]) => v.done + v.active + v.blocked));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl tracking-tight" style={{ color: "var(--ink)" }}>
          Hey, <em className="italic font-normal">{currentUser.name.split(" ")[0]}</em>
        </h1>
        <p className="text-[13px] mt-1" style={{ color: "var(--muted)" }}>
          {unassignedTasks.length > 0 ? `${unassignedTasks.length} task${unassignedTasks.length > 1 ? "s" : ""} need assignment` : "All tasks assigned"}
          {unread > 0 && ` · ${unread} unread`}
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <QuickStat icon={Inbox} label="Incoming" value={unassignedTasks.length} color="#1E40AF" bg="#DBEAFE" alert={unassignedTasks.length > 0} />
        <QuickStat icon={ShieldAlert} label="Blocked" value={blockedTasks.length} color="#991B1B" bg="#FEE2E2" alert={blockedTasks.length > 0} />
        <QuickStat icon={ListTodo} label="Active" value={activeTasks.length} color="#5B21B6" bg="#EDE9FE" />
        <QuickStat icon={AlertTriangle} label="ETA Breached" value={etaBreached.length} color="#92400E" bg="#FEF3C7" alert={etaBreached.length > 0} />
      </div>

      {/* ETA Alerts */}
      {etaBreached.length > 0 && (
        <div className="rounded-2xl border overflow-hidden" style={{ background: "#FFFBEB", borderColor: "#FCD34D" }}>
          <div className="px-4 py-3 border-b flex items-center gap-2" style={{ borderColor: "#FCD34D" }}>
            <AlertCircle size={14} style={{ color: "#92400E" }} />
            <span className="text-[12px] font-semibold tracking-wide uppercase" style={{ color: "#92400E" }}>ETA Breached</span>
          </div>
          <div className="divide-y" style={{ borderColor: "#FDE68A" }}>
            {etaBreached.map((t) => {
              const assignee = getUserById(t.assignee);
              return (
                <button key={t.id} onClick={() => onOpenTask(t)}
                  className="w-full text-left px-4 py-2.5 flex items-center gap-3 hover:bg-[#FEF9C3] transition">
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-medium truncate" style={{ color: "#78350F" }}>{t.title}</div>
                    <div className="text-[11px] flex items-center gap-2 mt-0.5" style={{ color: "#92400E" }}>
                      <StateBadge state={t.state} />
                      <span>ETA: {fmtDate(t.expectedQaDate)}</span>
                      {assignee && <span>→ {assignee.name}</span>}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Incoming — Unassigned tasks */}
      {unassignedTasks.length > 0 && (
        <div className="rounded-2xl border overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
          <div className="px-4 py-3 border-b flex items-center gap-2" style={{ borderColor: "var(--line)" }}>
            <Zap size={14} style={{ color: "var(--accent)" }} />
            <span className="text-[12px] font-semibold tracking-wide uppercase" style={{ color: "var(--accent)" }}>
              Incoming — Assign QA
            </span>
          </div>
          <div className="divide-y" style={{ borderColor: "var(--line)" }}>
            {unassignedTasks.map((t) => (
              <div key={t.id} className="px-4 py-3 flex items-center gap-3">
                <button onClick={() => onOpenTask(t)} className="flex-1 min-w-0 text-left">
                  <div className="text-[13px] font-medium truncate" style={{ color: "var(--ink)" }}>{t.title}</div>
                  <div className="text-[11px] flex items-center gap-2 mt-0.5" style={{ color: "var(--muted)" }}>
                    <PriBadge pri={t.priority} />
                    <span>{t.module}</span>
                    {t.expectedQaDate && <span>ETA: {fmtDate(t.expectedQaDate)}</span>}
                  </div>
                </button>
                <select
                  className="px-2 py-1.5 rounded-lg border text-[12px] outline-none"
                  style={{ borderColor: "var(--line-2)", color: "var(--ink)", background: "var(--surface-2)", minWidth: 130 }}
                  value=""
                  onChange={(e) => {
                    if (e.target.value) {
                      onUpdateTask(t.id, { assignee: e.target.value, state: "not_started" });
                    }
                  }}>
                  <option value="">Assign QA…</option>
                  {qaMembers.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Team Workload — expandable per QA */}
      <div>
        <h2 className="text-[12px] font-semibold tracking-wider uppercase mb-3 flex items-center gap-2" style={{ color: "var(--muted)" }}>
          <UsersIcon size={13} /> Team Workload
        </h2>
        <div className="space-y-2">
          {qaMembers.map((qa) => {
            const qaTasks = tasks.filter((t) => t.assignee === qa.id && t.state !== "done");
            const blocked = qaTasks.filter((t) => t.state === "blocked").length;
            const isOpen = expandedQA === qa.id;
            return (
              <div key={qa.id} className="rounded-xl border overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
                <button onClick={() => setExpandedQA(isOpen ? null : qa.id)}
                  className="w-full px-4 py-3 flex items-center gap-3 hover:bg-[var(--surface-2)] transition">
                  <Avatar name={qa.name} size={28} />
                  <div className="flex-1 min-w-0 text-left">
                    <div className="text-[13px] font-medium" style={{ color: "var(--ink)" }}>{qa.name}</div>
                    <div className="text-[11px]" style={{ color: "var(--muted)" }}>
                      {qaTasks.length} active
                      {blocked > 0 && <span style={{ color: "#DC2626" }}> · {blocked} blocked</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{
                      background: qaTasks.length === 0 ? "#10B981" : blocked > 0 ? "#EF4444" : qaTasks.length <= 3 ? "#10B981" : "#F59E0B"
                    }} />
                    {isOpen ? <ChevronDown size={14} style={{ color: "var(--muted)" }} /> : <ChevronRight size={14} style={{ color: "var(--muted)" }} />}
                  </div>
                </button>
                {isOpen && (
                  <div className="border-t px-4 py-2 space-y-1" style={{ borderColor: "var(--line)", background: "var(--surface-2)" }}>
                    {qaTasks.length === 0 && <p className="text-[12px] py-2" style={{ color: "var(--muted)" }}>No active tasks</p>}
                    {qaTasks.map((t) => (
                      <button key={t.id} onClick={() => onOpenTask(t)}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--surface)] transition flex items-center gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="text-[12px] font-medium truncate" style={{ color: "var(--ink)" }}>{t.title}</div>
                          <div className="text-[10px] flex items-center gap-2 mt-0.5" style={{ color: "var(--muted)" }}>
                            <StateBadge state={t.state} />
                            <PriBadge pri={t.priority} />
                            {t.expectedQaDate && <span>ETA: {fmtDate(t.expectedQaDate)}</span>}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Blocked Tasks */}
      {blockedTasks.length > 0 && (
        <div className="rounded-2xl border overflow-hidden" style={{ background: "var(--surface)", borderColor: "#FCA5A5" }}>
          <div className="px-4 py-3 border-b flex items-center gap-2" style={{ borderColor: "#FCA5A5", background: "#FEF2F2" }}>
            <ShieldAlert size={14} style={{ color: "#DC2626" }} />
            <span className="text-[12px] font-semibold tracking-wide uppercase" style={{ color: "#991B1B" }}>Blocked Tasks</span>
          </div>
          <div className="divide-y" style={{ borderColor: "var(--line)" }}>
            {blockedTasks.map((t) => {
              const assignee = getUserById(t.assignee);
              return (
                <button key={t.id} onClick={() => onOpenTask(t)}
                  className="w-full text-left px-4 py-3 hover:bg-[var(--surface-2)] transition">
                  <div className="text-[13px] font-medium truncate" style={{ color: "var(--ink)" }}>{t.title}</div>
                  <div className="text-[11px] flex items-center gap-2 mt-1" style={{ color: "var(--muted)" }}>
                    {assignee && <span className="inline-flex items-center gap-1"><Avatar name={assignee.name} size={16} />{assignee.name}</span>}
                    <span>{t.module}</span>
                  </div>
                  {t.blockerReason && (
                    <div className="mt-1.5 text-[12px] px-2 py-1 rounded" style={{ background: "#FEF2F2", color: "#991B1B" }}>
                      ⚠ {t.blockerReason}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Weekly Stats by Module */}
      {weeklyByModule.length > 0 && (
        <div>
          <h2 className="text-[12px] font-semibold tracking-wider uppercase mb-3 flex items-center gap-2" style={{ color: "var(--muted)" }}>
            <BarChart3 size={13} /> Weekly Stats by Module
          </h2>
          <div className="rounded-xl border p-4 space-y-3" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
            {weeklyByModule.map(([module, counts]) => {
              const total = counts.done + counts.active + counts.blocked;
              return (
                <div key={module}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[12px] font-medium truncate" style={{ color: "var(--ink)" }}>{module}</span>
                    <span className="text-[10px] shrink-0" style={{ color: "var(--muted)" }}>{total} task{total !== 1 ? "s" : ""}</span>
                  </div>
                  <div className="flex h-5 rounded-md overflow-hidden gap-px" style={{ background: "var(--surface-2)" }}>
                    {counts.done > 0 && <div style={{ width: `${(counts.done / maxBar) * 100}%`, background: "#10B981" }} title={`Done: ${counts.done}`} />}
                    {counts.active > 0 && <div style={{ width: `${(counts.active / maxBar) * 100}%`, background: "#3B82F6" }} title={`Active: ${counts.active}`} />}
                    {counts.blocked > 0 && <div style={{ width: `${(counts.blocked / maxBar) * 100}%`, background: "#EF4444" }} title={`Blocked: ${counts.blocked}`} />}
                  </div>
                </div>
              );
            })}
            <div className="flex gap-4 pt-1">
              <span className="text-[10px] flex items-center gap-1" style={{ color: "var(--muted)" }}><span className="w-2 h-2 rounded-sm" style={{ background: "#10B981" }} /> Done</span>
              <span className="text-[10px] flex items-center gap-1" style={{ color: "var(--muted)" }}><span className="w-2 h-2 rounded-sm" style={{ background: "#3B82F6" }} /> Active</span>
              <span className="text-[10px] flex items-center gap-1" style={{ color: "var(--muted)" }}><span className="w-2 h-2 rounded-sm" style={{ background: "#EF4444" }} /> Blocked</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════
//  QA DASHBOARD
// ═══════════════════════════════════════════════════════════════════════

const QADashboard = ({ currentUser, tasks, notifications, onNav, onOpenTask }) => {
  const unread = notifications.filter((n) => !n.isRead).length;

  const myTasks = useMemo(() =>
    tasks.filter((t) => t.assignee === currentUser.id && t.state !== "done"),
    [tasks, currentUser.id]
  );

  const myDone = useMemo(() =>
    tasks.filter((t) => t.assignee === currentUser.id && t.state === "done"),
    [tasks, currentUser.id]
  );

  const myBlocked = myTasks.filter((t) => t.state === "blocked").length;

  const etaBreached = myTasks.filter((t) => {
    if (!t.expectedQaDate) return false;
    return new Date(t.expectedQaDate) < new Date();
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl tracking-tight" style={{ color: "var(--ink)" }}>
          Hey, <em className="italic font-normal">{currentUser.name.split(" ")[0]}</em>
        </h1>
        <p className="text-[13px] mt-1" style={{ color: "var(--muted)" }}>
          {myTasks.length > 0 ? `You have ${myTasks.length} active task${myTasks.length > 1 ? "s" : ""}` : "No active tasks right now"}
          {unread > 0 && ` · ${unread} unread`}
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <QuickStat icon={ListTodo} label="My Active" value={myTasks.length} color="#1E40AF" bg="#DBEAFE" onClick={() => onNav("tasks")} />
        <QuickStat icon={ShieldAlert} label="Blocked" value={myBlocked} color="#991B1B" bg="#FEE2E2" alert={myBlocked > 0} />
        <QuickStat icon={CheckCircle2} label="Done" value={myDone.length} color="#065F46" bg="#D1FAE5" />
        <QuickStat icon={AlertTriangle} label="ETA Breached" value={etaBreached.length} color="#92400E" bg="#FEF3C7" alert={etaBreached.length > 0} />
      </div>

      {/* My Tasks */}
      {myTasks.length > 0 && (
        <div>
          <h2 className="text-[12px] font-semibold tracking-wider uppercase mb-3" style={{ color: "var(--muted)" }}>My Tasks</h2>
          <div className="rounded-xl border overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
            <table className="w-full">
              <thead>
                <tr className="text-left text-[10.5px] uppercase tracking-widest border-b" style={{ color: "var(--muted)", borderColor: "var(--line)" }}>
                  <th className="px-3 py-2.5 font-medium">Task</th>
                  <th className="px-3 py-2.5 font-medium">Priority</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="px-3 py-2.5 font-medium">ETA</th>
                  <th className="px-3 py-2.5 font-medium">Notes</th>
                </tr>
              </thead>
              <tbody>
                {myTasks.map((t) => {
                  const etaDate = t.expectedQaDate ? new Date(t.expectedQaDate) : null;
                  const isOverdue = etaDate && etaDate < new Date();
                  return (
                    <tr key={t.id} onClick={() => onOpenTask(t)}
                      className="border-t cursor-pointer hover:bg-[var(--surface-2)] transition"
                      style={{ borderColor: "var(--line)" }}>
                      <td className="px-3 py-2.5 text-[12.5px] font-medium max-w-[250px] truncate" style={{ color: "var(--ink)" }}>
                        {t.title}
                        {t.jiraKeys?.length > 0 && <span className="text-[10px] font-mono ml-1" style={{ color: "var(--muted)" }}>{t.jiraKeys[0]}</span>}
                      </td>
                      <td className="px-3 py-2.5"><PriBadge pri={t.priority} /></td>
                      <td className="px-3 py-2.5"><StateBadge state={t.state} /></td>
                      <td className="px-3 py-2.5 text-[12px]" style={{ color: isOverdue ? "#DC2626" : "var(--ink-2)" }}>
                        {isOverdue && <AlertTriangle size={10} className="inline mr-1" />}
                        {fmtDate(t.expectedQaDate)}
                      </td>
                      <td className="px-3 py-2.5 text-[11px] max-w-[150px] truncate" style={{ color: "var(--muted)" }}>
                        {t.notes || "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {myTasks.length === 0 && (
        <div className="rounded-2xl border p-8 text-center" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
          <CheckCircle2 size={32} className="mx-auto mb-3" style={{ color: "#10B981" }} />
          <p className="text-[14px] font-medium" style={{ color: "var(--ink)" }}>All clear!</p>
          <p className="text-[12px] mt-1" style={{ color: "var(--muted)" }}>No tasks assigned to you right now.</p>
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════
//  PM DASHBOARD
// ═══════════════════════════════════════════════════════════════════════

const PMDashboard = ({ currentUser, tasks, users, notifications, onNav, onOpenTask }) => {
  const unread = notifications.filter((n) => !n.isRead).length;

  const mySubmissions = useMemo(() =>
    tasks.filter((t) => t.createdBy === currentUser.id),
    [tasks, currentUser.id]
  );

  const awaitingSignoff = useMemo(() =>
    mySubmissions.filter((t) => t.state === "qa_signoff").sort((a, b) => {
      const priOrder = { p1_critical: 0, p2_high: 1, p3_medium: 2, p4_low: 3 };
      return (priOrder[a.priority] ?? 9) - (priOrder[b.priority] ?? 9);
    }),
    [mySubmissions]
  );

  const blockers = useMemo(() =>
    mySubmissions.filter((t) => t.state === "blocked"),
    [mySubmissions]
  );

  const doneCount = mySubmissions.filter((t) => t.state === "done").length;
  const activeCount = mySubmissions.filter((t) => t.state !== "done").length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl tracking-tight" style={{ color: "var(--ink)" }}>
          Hey, <em className="italic font-normal">{currentUser.name.split(" ")[0]}</em>
        </h1>
        <p className="text-[13px] mt-1" style={{ color: "var(--muted)" }}>
          {mySubmissions.length} submission{mySubmissions.length !== 1 ? "s" : ""} total
          {unread > 0 && ` · ${unread} unread`}
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <QuickStat icon={FileText} label="Submitted" value={mySubmissions.length} color="#1E40AF" bg="#DBEAFE" />
        <QuickStat icon={ListTodo} label="Active" value={activeCount} color="#5B21B6" bg="#EDE9FE" />
        <QuickStat icon={ShieldAlert} label="Blocked" value={blockers.length} color="#991B1B" bg="#FEE2E2" alert={blockers.length > 0} />
        <QuickStat icon={CheckCircle2} label="Done" value={doneCount} color="#065F46" bg="#D1FAE5" />
      </div>

      {/* Blockers — URGENT */}
      {blockers.length > 0 && (
        <div className="rounded-2xl border overflow-hidden" style={{ background: "#FEF2F2", borderColor: "#FCA5A5" }}>
          <div className="px-4 py-3 border-b flex items-center gap-2" style={{ borderColor: "#FCA5A5" }}>
            <AlertTriangle size={14} style={{ color: "#DC2626" }} />
            <span className="text-[12px] font-semibold tracking-wide uppercase" style={{ color: "#991B1B" }}>
              Blockers — Escalate in Slack
            </span>
          </div>
          <div className="divide-y" style={{ borderColor: "#FECACA" }}>
            {blockers.map((t) => {
              const assignee = getUserById(t.assignee);
              return (
                <button key={t.id} onClick={() => onOpenTask(t)}
                  className="w-full text-left px-4 py-3 hover:bg-[#FEE2E2] transition">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-medium truncate" style={{ color: "#991B1B" }}>{t.title}</div>
                      <div className="text-[11px] flex items-center gap-2 mt-0.5" style={{ color: "#B91C1C" }}>
                        <PriBadge pri={t.priority} />
                        {assignee && <span>QA: {assignee.name}</span>}
                      </div>
                    </div>
                  </div>
                  {t.blockerReason && (
                    <div className="mt-1.5 text-[12px] px-2 py-1 rounded" style={{ background: "#FEE2E2", color: "#991B1B" }}>
                      Reason: {t.blockerReason}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Awaiting QA Sign Off — by priority */}
      {awaitingSignoff.length > 0 && (
        <div className="rounded-2xl border overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
          <div className="px-4 py-3 border-b flex items-center gap-2" style={{ borderColor: "var(--line)" }}>
            <Zap size={14} style={{ color: "#86198F" }} />
            <span className="text-[12px] font-semibold tracking-wide uppercase" style={{ color: "#86198F" }}>Awaiting QA Sign Off</span>
          </div>
          <div className="divide-y" style={{ borderColor: "var(--line)" }}>
            {awaitingSignoff.map((t) => {
              const assignee = getUserById(t.assignee);
              return (
                <button key={t.id} onClick={() => onOpenTask(t)}
                  className="w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-[var(--surface-2)] transition">
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-medium truncate" style={{ color: "var(--ink)" }}>{t.title}</div>
                    <div className="text-[11px] flex items-center gap-2 mt-0.5" style={{ color: "var(--muted)" }}>
                      <PriBadge pri={t.priority} />
                      {assignee && <span>QA: {assignee.name}</span>}
                    </div>
                  </div>
                  <ArrowRight size={14} style={{ color: "var(--muted)" }} />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* My Submissions */}
      {mySubmissions.length > 0 && (
        <div>
          <h2 className="text-[12px] font-semibold tracking-wider uppercase mb-3" style={{ color: "var(--muted)" }}>My Submissions</h2>
          <div className="rounded-xl border overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
            <table className="w-full">
              <thead>
                <tr className="text-left text-[10.5px] uppercase tracking-widest border-b" style={{ color: "var(--muted)", borderColor: "var(--line)" }}>
                  <th className="px-3 py-2.5 font-medium">Task</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="px-3 py-2.5 font-medium">QA Assigned</th>
                </tr>
              </thead>
              <tbody>
                {mySubmissions.map((t) => {
                  const assignee = getUserById(t.assignee);
                  return (
                    <tr key={t.id} onClick={() => onOpenTask(t)}
                      className="border-t cursor-pointer hover:bg-[var(--surface-2)] transition"
                      style={{ borderColor: "var(--line)" }}>
                      <td className="px-3 py-2.5 text-[12.5px] font-medium max-w-[280px] truncate" style={{ color: "var(--ink)" }}>{t.title}</td>
                      <td className="px-3 py-2.5"><StateBadge state={t.state} /></td>
                      <td className="px-3 py-2.5">
                        {assignee ? (
                          <span className="inline-flex items-center gap-1.5">
                            <Avatar name={assignee.name} size={18} />
                            <span className="text-[12px]">{assignee.name}</span>
                          </span>
                        ) : <span className="text-[11px]" style={{ color: "var(--muted)" }}>Unassigned</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════
//  SHARED COMPONENTS
// ═══════════════════════════════════════════════════════════════════════

const QuickStat = ({ icon: Icon, label, value, color, bg, alert, onClick }) => (
  <button onClick={onClick}
    className="rounded-xl border p-3 flex items-center gap-3 hover:shadow-sm transition text-left"
    style={{ background: "var(--surface)", borderColor: alert ? color : "var(--line)" }}>
    <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: bg }}>
      <Icon size={17} style={{ color }} />
    </div>
    <div>
      <div className="text-xl font-semibold font-mono" style={{ color: "var(--ink)" }}>{value}</div>
      <div className="text-[10px] font-medium" style={{ color: "var(--muted)" }}>{label}</div>
    </div>
  </button>
);

export default HomeView;

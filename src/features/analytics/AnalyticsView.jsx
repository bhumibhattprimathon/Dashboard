import React, { useMemo } from "react";
import { BarChart3, AlertTriangle, Clock, ShieldAlert, Layers, Users, MessageSquare } from "lucide-react";
import { getTaskStates, getUserById } from "../../store";
import Avatar from "../../components/ui/Avatar";

function calcTurnaround(task) {
  if (!task.stateHistory) return null;
  const start = task.stateHistory.find(h => h.state === "in_progress");
  const end = task.stateHistory.find(h => h.state === "done");
  if (!start || !end) return null;
  return (new Date(end.at) - new Date(start.at)) / (1000 * 60 * 60);
}

function calcCreatedToDone(task) {
  if (!task.stateHistory || !task.createdAt) return null;
  const end = task.stateHistory.find(h => h.state === "done");
  if (!end) return null;
  return (new Date(end.at) - new Date(task.createdAt)) / (1000 * 60 * 60);
}

function avg(nums) {
  const valid = nums.filter(n => n !== null && n !== undefined);
  return valid.length ? valid.reduce((a, b) => a + b, 0) / valid.length : 0;
}

function fmtHrs(h) {
  if (!h || !isFinite(h)) return "--";
  return h < 1 ? `${Math.round(h * 60)}m` : `${h.toFixed(1)}h`;
}

const StatCard = ({ label, value, icon: Icon, color }) => (
  <div className="rounded-xl border px-4 py-3 flex items-center gap-3" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
    <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: color?.bg || "var(--surface-2)" }}>
      <Icon size={17} style={{ color: color?.fg || "var(--muted)" }} />
    </div>
    <div>
      <div className="text-2xl font-semibold font-mono" style={{ color: "var(--ink)" }}>{value}</div>
      <div className="text-[11px] font-medium" style={{ color: "var(--muted)" }}>{label}</div>
    </div>
  </div>
);

const SectionTitle = ({ children }) => (
  <h3 className="text-[11px] tracking-widest uppercase font-semibold mb-3" style={{ color: "var(--muted)" }}>{children}</h3>
);

const AnalyticsView = ({ tasks = [], users = [], queries = [] }) => {
  const stats = useMemo(() => {
    const total = tasks.length;
    const blockedStates = ["blocked"];
    const blocked = tasks.filter(t => blockedStates.includes(t.state));
    const breachRate = total ? ((blocked.length / total) * 100).toFixed(1) : "0";
    const avgTurn = avg(tasks.map(calcCreatedToDone));

    // Module breakdown
    const moduleMap = {};
    tasks.forEach(t => {
      const mod = t.module || "Unassigned";
      if (!moduleMap[mod]) moduleMap[mod] = { total: 0, blocked: 0 };
      moduleMap[mod].total++;
      if (blockedStates.includes(t.state)) moduleMap[mod].blocked++;
    });
    const modules = Object.entries(moduleMap)
      .map(([name, d]) => ({ name, ...d }))
      .sort((a, b) => b.total - a.total);
    const maxModuleCount = modules[0]?.total || 1;

    // QA performance
    const qaUsers = users.filter(u => u.role === "qa");
    const qaStats = qaUsers.map(u => {
      const mine = tasks.filter(t => t.assignee === u.id);
      const inProg = mine.filter(t => t.state === "in_progress").length;
      const done = mine.filter(t => t.state === "done").length;
      const blk = mine.filter(t => blockedStates.includes(t.state)).length;
      const turnArr = mine.map(calcTurnaround);
      return { user: u, assigned: mine.length, inProg, done, blocked: blk, avgTurn: avg(turnArr) };
    });

    // PM submission quality
    const pmUsers = users.filter(u => u.role === "pm");
    const pmStats = pmUsers.map(u => {
      const created = tasks.filter(t => t.createdBy === u.id);
      const reopened = created.filter(t => t.state === "reopened").length;
      const blk = created.filter(t => blockedStates.includes(t.state)).length;
      const done = created.filter(t => t.state === "done").length;
      const rate = created.length ? ((done / created.length) * 100).toFixed(0) : "0";
      return { user: u, total: created.length, reopened, blocked: blk, completionRate: rate };
    });

    // Blocker frequency by module
    const blockerMods = modules.filter(m => m.blocked > 0).sort((a, b) => b.blocked - a.blocked);
    const maxBlocker = blockerMods[0]?.blocked || 1;

    // Query stats
    const answeredQueries = queries.filter(q => q.answeredAt);
    const avgResponse = avg(answeredQueries.map(q =>
      (new Date(q.answeredAt) - new Date(q.createdAt)) / (1000 * 60 * 60)
    ));
    const targetCounts = {};
    queries.forEach(q => {
      const t = q.assignedTo || q.targetUser;
      if (t) targetCounts[t] = (targetCounts[t] || 0) + 1;
    });
    const topQueried = Object.entries(targetCounts).sort((a, b) => b[1] - a[1])[0];
    const topQueriedUser = topQueried ? getUserById(topQueried[0]) : null;

    return { total, breachRate, avgTurn, blockedCount: blocked.length, modules, maxModuleCount, qaStats, pmStats, blockerMods, maxBlocker, avgResponse, topQueriedUser, topQueriedCount: topQueried?.[1] || 0 };
  }, [tasks, users, queries]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl sm:text-4xl tracking-tight" style={{ color: "var(--ink)" }}>
          Quality <em className="italic font-normal">Intelligence</em>
        </h1>
        <p className="text-[12.5px] mt-1" style={{ color: "var(--muted)" }}>
          Analytics across tasks, team performance, and blockers
        </p>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="Total Tasks" value={stats.total} icon={Layers} color={{ bg: "#DBEAFE", fg: "#1E40AF" }} />
        <StatCard label="SLA Breach Rate" value={`${stats.breachRate}%`} icon={AlertTriangle} color={{ bg: "#FEE2E2", fg: "#991B1B" }} />
        <StatCard label="Avg Turnaround" value={fmtHrs(stats.avgTurn)} icon={Clock} color={{ bg: "#FEF3C7", fg: "#92400E" }} />
        <StatCard label="Active Blockers" value={stats.blockedCount} icon={ShieldAlert} color={{ bg: "#FEE2E2", fg: "#DC2626" }} />
      </div>

      {/* Module Breakdown */}
      <div className="rounded-xl border p-4" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
        <SectionTitle>Module Breakdown</SectionTitle>
        {stats.modules.length === 0 ? (
          <p className="text-sm" style={{ color: "var(--muted)" }}>No data</p>
        ) : (
          <div className="space-y-2.5">
            {stats.modules.map(m => (
              <div key={m.name}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[12px] font-medium truncate pr-2" style={{ color: "var(--ink)" }}>{m.name}</span>
                  <span className="text-[11px] font-mono shrink-0" style={{ color: "var(--ink-2)" }}>{m.total}{m.blocked > 0 && <span style={{ color: "var(--danger)" }}> ({m.blocked} blocked)</span>}</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden flex" style={{ background: "var(--surface-2)" }}>
                  <div className="h-full rounded-l-full" style={{ width: `${((m.total - m.blocked) / stats.maxModuleCount) * 100}%`, background: "var(--accent)" }} />
                  {m.blocked > 0 && <div className="h-full rounded-r-full" style={{ width: `${(m.blocked / stats.maxModuleCount) * 100}%`, background: "var(--danger)" }} />}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* QA Performance Table */}
      <div className="rounded-xl border p-4 overflow-x-auto" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
        <SectionTitle>QA Performance</SectionTitle>
        {stats.qaStats.length === 0 ? (
          <p className="text-sm" style={{ color: "var(--muted)" }}>No QA members found</p>
        ) : (
          <table className="w-full text-[12.5px]">
            <thead>
              <tr style={{ color: "var(--muted)" }}>
                <th className="text-left pb-2 font-medium">QA Name</th>
                <th className="text-right pb-2 font-medium">Assigned</th>
                <th className="text-right pb-2 font-medium">In Progress</th>
                <th className="text-right pb-2 font-medium">Completed</th>
                <th className="text-right pb-2 font-medium">Blocked</th>
                <th className="text-right pb-2 font-medium">Avg Turn.</th>
              </tr>
            </thead>
            <tbody>
              {stats.qaStats.map(q => (
                <tr key={q.user.id} className="border-t" style={{ borderColor: "var(--line)" }}>
                  <td className="py-2 flex items-center gap-2" style={{ color: "var(--ink)" }}>
                    <Avatar name={q.user.name} size={22} />
                    <span className="font-medium">{q.user.name}</span>
                  </td>
                  <td className="text-right py-2 font-mono" style={{ color: "var(--ink-2)" }}>{q.assigned}</td>
                  <td className="text-right py-2 font-mono" style={{ color: "var(--ink-2)" }}>{q.inProg}</td>
                  <td className="text-right py-2 font-mono" style={{ color: "var(--success)" }}>{q.done}</td>
                  <td className="text-right py-2 font-mono" style={{ color: q.blocked > 2 ? "var(--danger)" : "var(--ink-2)" }}>{q.blocked}</td>
                  <td className="text-right py-2 font-mono" style={{ color: "var(--ink-2)" }}>{fmtHrs(q.avgTurn)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* PM Submission Quality */}
      <div className="rounded-xl border p-4 overflow-x-auto" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
        <SectionTitle>PM Submission Quality</SectionTitle>
        {stats.pmStats.length === 0 ? (
          <p className="text-sm" style={{ color: "var(--muted)" }}>No PM members found</p>
        ) : (
          <table className="w-full text-[12.5px]">
            <thead>
              <tr style={{ color: "var(--muted)" }}>
                <th className="text-left pb-2 font-medium">PM Name</th>
                <th className="text-right pb-2 font-medium">Submitted</th>
                <th className="text-right pb-2 font-medium">Reopened</th>
                <th className="text-right pb-2 font-medium">Blocked</th>
                <th className="text-right pb-2 font-medium">Completion</th>
              </tr>
            </thead>
            <tbody>
              {stats.pmStats.map(p => (
                <tr key={p.user.id} className="border-t" style={{ borderColor: "var(--line)" }}>
                  <td className="py-2 flex items-center gap-2" style={{ color: "var(--ink)" }}>
                    <Avatar name={p.user.name} size={22} />
                    <span className="font-medium">{p.user.name}</span>
                  </td>
                  <td className="text-right py-2 font-mono" style={{ color: "var(--ink-2)" }}>{p.total}</td>
                  <td className="text-right py-2 font-mono" style={{ color: p.reopened > 0 ? "var(--danger)" : "var(--ink-2)" }}>{p.reopened}</td>
                  <td className="text-right py-2 font-mono" style={{ color: p.blocked > 0 ? "var(--warning)" : "var(--ink-2)" }}>{p.blocked}</td>
                  <td className="text-right py-2 font-mono" style={{ color: "var(--success)" }}>{p.completionRate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Blocker Frequency */}
      <div className="rounded-xl border p-4" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
        <SectionTitle>Blocker Frequency by Module</SectionTitle>
        {stats.blockerMods.length === 0 ? (
          <p className="text-sm" style={{ color: "var(--muted)" }}>No blockers recorded</p>
        ) : (
          <div className="space-y-2.5">
            {stats.blockerMods.map(m => (
              <div key={m.name} className="flex items-center gap-3">
                <span className="text-[12px] font-medium w-40 truncate shrink-0" style={{ color: "var(--ink)" }}>{m.name}</span>
                <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: "var(--surface-2)" }}>
                  <div className="h-full rounded-full" style={{ width: `${(m.blocked / stats.maxBlocker) * 100}%`, background: "var(--danger)" }} />
                </div>
                <span className="text-[11px] font-mono shrink-0 w-8 text-right" style={{ color: "var(--danger)" }}>{m.blocked}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Query Stats */}
      <div className="rounded-xl border p-4" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
        <SectionTitle>Query Stats</SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: "var(--accent-soft)" }}>
              <MessageSquare size={17} style={{ color: "var(--accent)" }} />
            </div>
            <div>
              <div className="text-xl font-semibold font-mono" style={{ color: "var(--ink)" }}>{queries.length}</div>
              <div className="text-[11px] font-medium" style={{ color: "var(--muted)" }}>Total Queries</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: "#FEF3C7" }}>
              <Clock size={17} style={{ color: "#92400E" }} />
            </div>
            <div>
              <div className="text-xl font-semibold font-mono" style={{ color: "var(--ink)" }}>{fmtHrs(stats.avgResponse)}</div>
              <div className="text-[11px] font-medium" style={{ color: "var(--muted)" }}>Avg Response Time</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {stats.topQueriedUser ? (
              <>
                <Avatar name={stats.topQueriedUser.name} size={36} />
                <div>
                  <div className="text-sm font-semibold" style={{ color: "var(--ink)" }}>{stats.topQueriedUser.name}</div>
                  <div className="text-[11px] font-medium" style={{ color: "var(--muted)" }}>Top Queried ({stats.topQueriedCount})</div>
                </div>
              </>
            ) : (
              <div>
                <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: "var(--surface-2)" }}>
                  <Users size={17} style={{ color: "var(--muted)" }} />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsView;

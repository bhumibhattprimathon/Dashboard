import React, { useState, useMemo } from "react";
import { Layers, CheckCircle2, ShieldAlert, Users } from "lucide-react";
import KPICard from "../../components/ui/KPICard";
import StatusPill from "../../components/ui/StatusPill";
import { isTerminal, isBlocked, isActive, getStatusColor } from "../../constants/statusColors";

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function filterByPeriod(tasks, period) {
  if (period === "all") return tasks;
  const now = new Date();
  return tasks.filter((t) => {
    const updated = t["Updated At"] ? new Date(t["Updated At"]) : null;
    if (!updated) return false;
    if (period === "week") {
      return now - updated <= 7 * 24 * 60 * 60 * 1000;
    }
    if (period === "month") {
      return updated.getMonth() === now.getMonth() && updated.getFullYear() === now.getFullYear();
    }
    if (period === "30days") {
      return now - updated <= 30 * 24 * 60 * 60 * 1000;
    }
    return true;
  });
}

const PERIOD_OPTIONS = [
  { key: "all", label: "All Time" },
  { key: "week", label: "Last 7 Days" },
  { key: "month", label: "This Month" },
  { key: "30days", label: "Last 30 Days" },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

const AnalyticsView = ({ tasks = [], users = [], settings, currentUser }) => {
  const [period, setPeriod] = useState("all");

  const filtered = useMemo(() => filterByPeriod(tasks, period), [tasks, period]);

  /* ---- KPI metrics ---- */
  const kpis = useMemo(() => {
    const total = filtered.length;
    const terminalCount = filtered.filter((t) => isTerminal(t.Status)).length;
    const completionRate = total ? ((terminalCount / total) * 100).toFixed(1) : "0";
    const blockerCount = filtered.filter((t) => isBlocked(t.Status)).length;
    const qaMembers = users.filter((u) => u.role === "qa" || u.role === "lead");
    const avgPerQA = qaMembers.length ? (total / qaMembers.length).toFixed(1) : "0";
    return { total, completionRate, blockerCount, avgPerQA };
  }, [filtered, users]);

  /* ---- Status distribution ---- */
  const statusDist = useMemo(() => {
    const map = {};
    filtered.forEach((t) => {
      const s = t.Status || "Unknown";
      map[s] = (map[s] || 0) + 1;
    });
    return Object.entries(map)
      .map(([status, count]) => ({ status, count }))
      .sort((a, b) => b.count - a.count);
  }, [filtered]);

  const statusTotal = filtered.length || 1;

  /* ---- Category breakdown ---- */
  const categoryStats = useMemo(() => {
    const map = {};
    filtered.forEach((t) => {
      const cat = t.Category || "Uncategorized";
      if (!map[cat]) map[cat] = { done: 0, active: 0, blocked: 0, total: 0 };
      map[cat].total++;
      if (isTerminal(t.Status)) map[cat].done++;
      else if (isBlocked(t.Status)) map[cat].blocked++;
      else map[cat].active++;
    });
    return Object.entries(map)
      .map(([category, d]) => ({ category, ...d }))
      .sort((a, b) => b.total - a.total);
  }, [filtered]);

  const maxCategoryTotal = categoryStats[0]?.total || 1;

  /* ---- QA Performance ---- */
  const qaPerf = useMemo(() => {
    const qaUsers = users.filter((u) => u.role === "qa" || u.role === "lead");
    return qaUsers
      .map((u) => {
        const mine = filtered.filter(
          (t) => t["QA Assignee"] && t["QA Assignee"].toLowerCase().includes(u.name.toLowerCase())
        );
        const assigned = mine.length;
        const inProgress = mine.filter((t) => isActive(t.Status)).length;
        const done = mine.filter((t) => isTerminal(t.Status)).length;
        const blocked = mine.filter((t) => isBlocked(t.Status)).length;
        const completion = assigned ? ((done / assigned) * 100).toFixed(0) : "0";
        return { user: u, assigned, inProgress, done, blocked, completion };
      })
      .sort((a, b) => b.assigned - a.assigned);
  }, [filtered, users]);

  /* ---- PM Submission ---- */
  const pmPerf = useMemo(() => {
    const pmUsers = users.filter((u) => u.role === "pm" || u.role === "product");
    return pmUsers
      .map((u) => {
        const mine = filtered.filter(
          (t) =>
            (t["PM Name"] && t["PM Name"].toLowerCase() === u.name.toLowerCase()) ||
            (t["Created By"] && t["Created By"].toLowerCase() === u.email.toLowerCase())
        );
        const submitted = mine.length;
        const active = mine.filter((t) => isActive(t.Status)).length;
        const blocked = mine.filter((t) => isBlocked(t.Status)).length;
        const done = mine.filter((t) => isTerminal(t.Status)).length;
        const completion = submitted ? ((done / submitted) * 100).toFixed(0) : "0";
        return { user: u, submitted, active, blocked, done, completion };
      })
      .sort((a, b) => b.submitted - a.submitted);
  }, [filtered, users]);

  /* ---------------------------------------------------------------- */
  /*  Render                                                           */
  /* ---------------------------------------------------------------- */

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1
          className="font-display text-3xl sm:text-4xl tracking-tight"
          style={{ color: "var(--ink)" }}
        >
          Quality <em className="italic font-normal">Intelligence</em>
        </h1>
        <p className="text-[12.5px] mt-1" style={{ color: "var(--muted)" }}>
          Analytics across {filtered.length} tasks
        </p>
      </div>

      {/* Time period toggle */}
      <div className="flex flex-wrap gap-2">
        {PERIOD_OPTIONS.map((opt) => (
          <button
            key={opt.key}
            onClick={() => setPeriod(opt.key)}
            className="rounded-lg px-3 py-1.5 text-xs font-medium transition-colors"
            style={{
              background: period === opt.key ? "var(--accent)" : "var(--surface)",
              color: period === opt.key ? "#fff" : "var(--ink-2)",
              border: `1px solid ${period === opt.key ? "var(--accent)" : "var(--line)"}`,
            }}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <KPICard
          icon={Layers}
          label="Total Tasks"
          value={kpis.total}
          color="#2563EB"
          bgColor="#DBEAFE"
        />
        <KPICard
          icon={CheckCircle2}
          label="Completion Rate"
          value={`${kpis.completionRate}%`}
          color="#059669"
          bgColor="#D1FAE5"
        />
        <KPICard
          icon={ShieldAlert}
          label="Active Blockers"
          value={kpis.blockerCount}
          color="#DC2626"
          bgColor="#FEE2E2"
          alert={kpis.blockerCount > 0}
        />
        <KPICard
          icon={Users}
          label="Avg Tasks / QA"
          value={kpis.avgPerQA}
          color="#7C3AED"
          bgColor="#EDE9FE"
        />
      </div>

      {/* Status Distribution */}
      <div
        className="rounded-xl border p-4"
        style={{ background: "var(--surface)", borderColor: "var(--line)" }}
      >
        <h3 className="section-title">Status Distribution</h3>

        {/* Stacked bar */}
        <div
          className="h-6 rounded-full overflow-hidden flex"
          style={{ background: "var(--surface-2)" }}
        >
          {statusDist.map((s) => {
            const c = getStatusColor(s.status);
            const widthPct = (s.count / statusTotal) * 100;
            return (
              <div
                key={s.status}
                title={`${s.status}: ${s.count}`}
                style={{ width: `${widthPct}%`, background: c.dot, minWidth: widthPct > 0 ? 4 : 0 }}
                className="h-full transition-all"
              />
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-3">
          {statusDist.map((s) => {
            const c = getStatusColor(s.status);
            return (
              <div key={s.status} className="flex items-center gap-1.5 text-[11px]">
                <span
                  className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ background: c.dot }}
                />
                <span style={{ color: "var(--ink-2)" }}>
                  {s.status}{" "}
                  <span className="font-mono" style={{ color: "var(--muted)" }}>
                    ({s.count})
                  </span>
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Category Breakdown */}
      <div
        className="rounded-xl border p-4"
        style={{ background: "var(--surface)", borderColor: "var(--line)" }}
      >
        <h3 className="section-title">Category Breakdown</h3>
        {categoryStats.length === 0 ? (
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            No data
          </p>
        ) : (
          <div className="space-y-3">
            {categoryStats.map((cat) => (
              <div key={cat.category}>
                <div className="flex items-center justify-between mb-1">
                  <span
                    className="text-[12px] font-medium truncate pr-2"
                    style={{ color: "var(--ink)" }}
                  >
                    {cat.category}
                  </span>
                  <span className="text-[11px] font-mono shrink-0" style={{ color: "var(--ink-2)" }}>
                    {cat.total}
                  </span>
                </div>
                <div
                  className="h-2.5 rounded-full overflow-hidden flex"
                  style={{ background: "var(--surface-2)" }}
                >
                  {cat.done > 0 && (
                    <div
                      className="h-full"
                      style={{
                        width: `${(cat.done / maxCategoryTotal) * 100}%`,
                        background: "#10B981",
                      }}
                      title={`Done: ${cat.done}`}
                    />
                  )}
                  {cat.active > 0 && (
                    <div
                      className="h-full"
                      style={{
                        width: `${(cat.active / maxCategoryTotal) * 100}%`,
                        background: "#3B82F6",
                      }}
                      title={`Active: ${cat.active}`}
                    />
                  )}
                  {cat.blocked > 0 && (
                    <div
                      className="h-full"
                      style={{
                        width: `${(cat.blocked / maxCategoryTotal) * 100}%`,
                        background: "#EF4444",
                      }}
                      title={`Blocked: ${cat.blocked}`}
                    />
                  )}
                </div>
                <div className="flex gap-3 mt-1 text-[10px]" style={{ color: "var(--muted)" }}>
                  <span>
                    <span style={{ color: "#10B981" }}>Done</span> {cat.done}
                  </span>
                  <span>
                    <span style={{ color: "#3B82F6" }}>Active</span> {cat.active}
                  </span>
                  <span>
                    <span style={{ color: "#EF4444" }}>Blocked</span> {cat.blocked}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* QA Performance Table */}
      <div
        className="rounded-xl border p-4 overflow-x-auto"
        style={{ background: "var(--surface)", borderColor: "var(--line)" }}
      >
        <h3 className="section-title">QA Performance</h3>
        {qaPerf.length === 0 ? (
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            No QA members found
          </p>
        ) : (
          <table className="w-full text-[12.5px]">
            <thead>
              <tr style={{ color: "var(--muted)" }}>
                <th className="text-left pb-2 font-medium">QA Name</th>
                <th className="text-right pb-2 font-medium">Assigned</th>
                <th className="text-right pb-2 font-medium">In Progress</th>
                <th className="text-right pb-2 font-medium">Done</th>
                <th className="text-right pb-2 font-medium">Blocked</th>
                <th className="text-right pb-2 font-medium">Completion%</th>
              </tr>
            </thead>
            <tbody>
              {qaPerf.map((q) => (
                <tr key={q.user.id} className="border-t" style={{ borderColor: "var(--line)" }}>
                  <td className="py-2" style={{ color: "var(--ink)" }}>
                    <span className="font-medium">{q.user.name}</span>
                  </td>
                  <td className="text-right py-2 font-mono" style={{ color: "var(--ink-2)" }}>
                    {q.assigned}
                  </td>
                  <td className="text-right py-2 font-mono" style={{ color: "var(--ink-2)" }}>
                    {q.inProgress}
                  </td>
                  <td className="text-right py-2 font-mono" style={{ color: "var(--success)" }}>
                    {q.done}
                  </td>
                  <td
                    className="text-right py-2 font-mono"
                    style={{ color: q.blocked > 2 ? "var(--danger)" : "var(--ink-2)" }}
                  >
                    {q.blocked}
                  </td>
                  <td className="text-right py-2 font-mono" style={{ color: "var(--success)" }}>
                    {q.completion}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* PM Submission Table */}
      <div
        className="rounded-xl border p-4 overflow-x-auto"
        style={{ background: "var(--surface)", borderColor: "var(--line)" }}
      >
        <h3 className="section-title">PM Submission</h3>
        {pmPerf.length === 0 ? (
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            No PM members found
          </p>
        ) : (
          <table className="w-full text-[12.5px]">
            <thead>
              <tr style={{ color: "var(--muted)" }}>
                <th className="text-left pb-2 font-medium">PM Name</th>
                <th className="text-right pb-2 font-medium">Submitted</th>
                <th className="text-right pb-2 font-medium">Active</th>
                <th className="text-right pb-2 font-medium">Blocked</th>
                <th className="text-right pb-2 font-medium">Done</th>
                <th className="text-right pb-2 font-medium">Completion%</th>
              </tr>
            </thead>
            <tbody>
              {pmPerf.map((p) => (
                <tr key={p.user.id} className="border-t" style={{ borderColor: "var(--line)" }}>
                  <td className="py-2" style={{ color: "var(--ink)" }}>
                    <span className="font-medium">{p.user.name}</span>
                  </td>
                  <td className="text-right py-2 font-mono" style={{ color: "var(--ink-2)" }}>
                    {p.submitted}
                  </td>
                  <td className="text-right py-2 font-mono" style={{ color: "var(--ink-2)" }}>
                    {p.active}
                  </td>
                  <td
                    className="text-right py-2 font-mono"
                    style={{ color: p.blocked > 0 ? "var(--danger)" : "var(--ink-2)" }}
                  >
                    {p.blocked}
                  </td>
                  <td className="text-right py-2 font-mono" style={{ color: "var(--success)" }}>
                    {p.done}
                  </td>
                  <td className="text-right py-2 font-mono" style={{ color: "var(--success)" }}>
                    {p.completion}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AnalyticsView;

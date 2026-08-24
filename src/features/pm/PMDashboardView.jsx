import React, { useMemo } from "react";
import { ClipboardList, Loader, ShieldCheck, CheckCircle2, MessageCircleQuestion, Clock } from "lucide-react";
import Avatar from "../../components/ui/Avatar";
import { getTaskStates, PRIORITIES, getUserById } from "../../store";

const ago = (iso) => {
  if (!iso) return "";
  const ms = Date.now() - new Date(iso).getTime();
  const m = Math.floor(ms / 60000);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
};

const StatCard = ({ label, value, icon: Icon, bg, fg }) => (
  <div className="rounded-xl border px-4 py-3 flex items-center gap-3" style={{ background: bg, borderColor: "var(--line)" }}>
    <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: fg + "22" }}>
      <Icon size={17} style={{ color: fg }} />
    </div>
    <div>
      <div className="text-2xl font-semibold font-mono" style={{ color: "var(--ink)" }}>{value}</div>
      <div className="text-[11px] font-medium" style={{ color: "var(--muted)" }}>{label}</div>
    </div>
  </div>
);

const StateBadge = ({ state }) => {
  const states = getTaskStates();
  const s = states[state] || { label: state, bg: "#eee", fg: "#333" };
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold" style={{ background: s.bg, color: s.fg }}>
      {s.label}
    </span>
  );
};

export default function PMDashboardView({ currentUser, tasks, users, queries }) {
  const myTasks = useMemo(() => tasks.filter((t) => t.createdBy === currentUser.id), [tasks, currentUser.id]);

  const counts = useMemo(() => {
    const c = { total: myTasks.length, inProgress: 0, awaiting: 0, done: 0 };
    myTasks.forEach((t) => {
      if (t.state === "not_started" || t.state === "in_progress") c.inProgress++;
      else if (t.state === "qa_signoff") c.awaiting++;
      else if (t.state === "done") c.done++;
    });
    return c;
  }, [myTasks]);

  const stateDistribution = useMemo(() => {
    const map = {};
    myTasks.forEach((t) => {
      map[t.state] = (map[t.state] || 0) + 1;
    });
    return Object.entries(map).map(([key, count]) => ({
      key,
      count,
      pct: myTasks.length > 0 ? (count / myTasks.length) * 100 : 0,
      ...(getTaskStates()[key] || { label: key, bg: "#ccc", fg: "#333" }),
    }));
  }, [myTasks]);

  const sorted = useMemo(
    () => [...myTasks].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [myTasks],
  );

  const queryStats = useMemo(() => {
    const mine = queries.filter((q) => q.toUserId === currentUser.id);
    return { total: mine.length, pending: mine.filter((q) => q.status === "open").length };
  }, [queries, currentUser.id]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <h1 className="font-display text-3xl sm:text-4xl tracking-tight" style={{ color: "var(--ink)" }}>
        <em>My Submissions</em>
      </h1>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Total Submitted" value={counts.total} icon={ClipboardList} bg="var(--surface)" fg="var(--accent)" />
        <StatCard label="In Progress" value={counts.inProgress} icon={Loader} bg="var(--accent-soft)" fg="#5B21B6" />
        <StatCard label="Awaiting Verification" value={counts.awaiting} icon={ShieldCheck} bg="#F5D0FE22" fg="#86198F" />
        <StatCard label="Completed" value={counts.done} icon={CheckCircle2} bg="var(--surface)" fg="var(--success)" />
      </div>

      {/* Status Distribution */}
      {myTasks.length > 0 && (
        <div className="rounded-xl border p-4" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
          <h3 className="text-[11px] tracking-widest uppercase font-semibold mb-3" style={{ color: "var(--muted)" }}>
            Status Distribution
          </h3>
          <div className="h-3 rounded-full overflow-hidden flex" style={{ background: "var(--surface-2)" }}>
            {stateDistribution.map((s) => (
              <div key={s.key} className="h-full transition-all" style={{ width: `${s.pct}%`, background: s.fg }} title={`${s.label}: ${s.count}`} />
            ))}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3">
            {stateDistribution.map((s) => (
              <div key={s.key} className="flex items-center gap-1.5 text-[11px]" style={{ color: "var(--ink-2)" }}>
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: s.fg }} />
                {s.label} <span className="font-mono font-semibold">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Task Timeline */}
      <div className="rounded-xl border" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
        <h3 className="text-[11px] tracking-widest uppercase font-semibold px-4 pt-4 pb-2" style={{ color: "var(--muted)" }}>
          Task Timeline
        </h3>
        {sorted.length === 0 ? (
          <p className="px-4 pb-4 text-sm" style={{ color: "var(--muted)" }}>No submissions yet.</p>
        ) : (
          <div className="divide-y" style={{ borderColor: "var(--line)" }}>
            {sorted.map((t) => {
              const assignee = t.assignee ? getUserById(t.assignee) : null;
              const highlight =
                t.state === "blocked" ? "var(--danger)" : t.state === "reopened" ? "var(--warning)" : null;
              return (
                <div
                  key={t.id}
                  className="px-4 py-3 flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity"
                  style={highlight ? { borderLeft: `3px solid ${highlight}` } : undefined}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium truncate" style={{ color: "var(--ink)" }}>{t.title}</span>
                      <StateBadge state={t.state} />
                      {t.state === "qa_signoff" && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded" style={{ background: "var(--accent-soft)", color: "var(--accent)" }}>
                          Needs your verification
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-[11px]" style={{ color: "var(--muted)" }}>
                      {t.module && <span>{t.module}</span>}
                      {assignee && (
                        <span className="flex items-center gap-1">
                          <Avatar name={assignee.name} size={14} />
                          {assignee.name}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] shrink-0" style={{ color: "var(--muted)" }}>
                    <Clock size={12} />
                    {ago(t.createdAt)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Query Stats */}
      <div className="rounded-xl border p-4 flex items-center gap-6" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
        <MessageCircleQuestion size={20} style={{ color: "var(--accent)" }} />
        <div className="flex gap-6 text-sm">
          <div>
            <span style={{ color: "var(--muted)" }}>Queries from QA team: </span>
            <span className="font-semibold font-mono" style={{ color: "var(--ink)" }}>{queryStats.total}</span>
          </div>
          <div>
            <span style={{ color: "var(--muted)" }}>Pending responses: </span>
            <span className="font-semibold font-mono" style={{ color: queryStats.pending > 0 ? "var(--danger)" : "var(--ink)" }}>
              {queryStats.pending}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

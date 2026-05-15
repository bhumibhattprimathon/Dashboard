import React, { useState, useMemo } from "react";
import {
  ListTodo, Activity, Check, AlertCircle, CalendarClock, PauseCircle, ShieldCheck,
} from "lucide-react";
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip,
} from "recharts";
import Avatar from "../../components/ui/Avatar";
import StatCard from "./StatCard";
import MiniStat from "./MiniStat";
import QaTaskList from "./QaTaskList";
import { isStale, isUpcoming } from "../../utils/helpers";
import { STALE_DAYS, UPCOMING_DAYS } from "../../constants";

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

export default AnalyticsView;

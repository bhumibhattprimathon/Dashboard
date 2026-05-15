import React from "react";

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

export default QaTaskList;

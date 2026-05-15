import React, { useState } from "react";
import { Plus, Trash2, Calendar } from "lucide-react";
import { addSprintDb, setActiveSprintDb, deleteSprintDb } from "../../db";
import { fmtDate } from "../../utils/helpers";

const SprintsTab = ({ sprints, reloadSprints }) => {
  const [label, setLabel] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const add = async () => {
    if (!label || !start || !end) return;
    await addSprintDb({ label, startDate: start, endDate: end });
    await reloadSprints();
    setLabel(""); setStart(""); setEnd("");
  };
  const setActive = async (id) => {
    await setActiveSprintDb(id);
    await reloadSprints();
  };
  const remove = async (id) => {
    await deleteSprintDb(id);
    await reloadSprints();
  };

  return (
    <div className="rounded-xl border" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
      <div className="p-4 border-b" style={{ borderColor: "var(--line)" }}>
        <h3 className="font-display text-lg mb-2" style={{ color: "var(--ink)" }}>New sprint</h3>
        <div className="flex gap-2 flex-wrap">
          <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder='Label e.g. "5 May – 9 May"' className="flex-[2] min-w-[180px] bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }} />
          <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className="bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }} />
          <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} className="bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }} />
          <button onClick={add} className="px-3 py-2 rounded-lg text-white text-xs font-medium inline-flex items-center gap-1.5" style={{ background: "var(--accent)" }}>
            <Plus size={13} /> Add
          </button>
        </div>
      </div>
      <ul className="p-3 space-y-1">
        {sprints.map((s) => (
          <li key={s.id} className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-[var(--surface-2)]">
            <Calendar size={14} style={{ color: "var(--muted)" }} />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate" style={{ color: "var(--ink)" }}>{s.label}</div>
              <div className="text-[11px]" style={{ color: "var(--muted)" }}>{fmtDate(s.startDate)} → {fmtDate(s.endDate)}</div>
            </div>
            <button onClick={() => setActive(s.id)} className="text-[11px] px-2 py-1 rounded font-medium"
              style={{ background: s.active ? "var(--accent-soft)" : "var(--surface-2)", color: s.active ? "var(--accent)" : "var(--ink-2)" }}>
              {s.active ? "Active" : "Make active"}
            </button>
            <button onClick={() => remove(s.id)} className="p-1.5 rounded hover:bg-white" style={{ color: "var(--danger)" }}>
              <Trash2 size={14} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default SprintsTab;

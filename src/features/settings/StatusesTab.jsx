import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { addStatusDb, updateStatusDb, deleteStatusDb } from "../../db";

const StatusesTab = ({ statuses, reloadStatuses }) => {
  const [n, setN] = useState("");
  const add = async () => {
    if (!n.trim()) return;
    await addStatusDb({ name: n.trim(), bg: "#F3F4F6", fg: "#374151", isDone: false, sortOrder: statuses.length });
    await reloadStatuses();
    setN("");
  };
  const update = async (id, patch) => {
    await updateStatusDb(id, patch);
    await reloadStatuses();
  };
  const remove = async (id) => {
    await deleteStatusDb(id);
    await reloadStatuses();
  };

  return (
    <div className="rounded-xl border" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
      <div className="p-4 border-b" style={{ borderColor: "var(--line)" }}>
        <h3 className="font-display text-lg mb-2" style={{ color: "var(--ink)" }}>Add status</h3>
        <div className="flex gap-2 flex-wrap">
          <input value={n} onChange={(e) => setN(e.target.value)} placeholder='e.g. "Blocked"' className="flex-1 min-w-[200px] bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }} />
          <button onClick={add} className="px-3 py-2 rounded-lg text-white text-xs font-medium inline-flex items-center gap-1.5" style={{ background: "var(--accent)" }}>
            <Plus size={13} /> Add
          </button>
        </div>
      </div>
      <ul className="p-3 space-y-2">
        {statuses.map((s) => (
          <li key={s.id} className="flex items-center gap-2 flex-wrap rounded-lg px-2 py-2 hover:bg-[var(--surface-2)]">
            <span className="px-2 py-0.5 rounded text-[11px] font-medium" style={{ background: s.bg, color: s.fg }}>{s.name}</span>
            <input type="text" value={s.name} onChange={(e) => update(s.id, { name: e.target.value })}
              className="bg-transparent border rounded px-2 py-1 text-sm" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }} />
            <label className="text-[11px] inline-flex items-center gap-1" style={{ color: "var(--ink-2)" }}>
              bg <input type="color" value={s.bg} onChange={(e) => update(s.id, { bg: e.target.value })} className="w-7 h-7 rounded border-0" />
            </label>
            <label className="text-[11px] inline-flex items-center gap-1" style={{ color: "var(--ink-2)" }}>
              text <input type="color" value={s.fg} onChange={(e) => update(s.id, { fg: e.target.value })} className="w-7 h-7 rounded border-0" />
            </label>
            <label className="text-[11px] inline-flex items-center gap-1.5 ml-auto" style={{ color: "var(--ink-2)" }}>
              <input type="checkbox" checked={s.isDone} onChange={(e) => update(s.id, { isDone: e.target.checked })} />
              counts as done
            </label>
            <button onClick={() => remove(s.id)} className="p-1.5 rounded hover:bg-white" style={{ color: "var(--danger)" }}>
              <Trash2 size={14} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default StatusesTab;

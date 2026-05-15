import React, { useState } from "react";
import { Plus, Trash2, Layers } from "lucide-react";
import { fetchPods, addPod, deletePod } from "../../db";

const PodsTab = ({ pods, reloadPods }) => {
  const [n, setN] = useState("");
  const add = async () => {
    if (n.trim() && !pods.includes(n.trim())) {
      await addPod(n.trim());
      await reloadPods();
      setN("");
    }
  };
  const remove = async (name) => {
    const allPods = await fetchPods().catch(() => []);
    const row = allPods.find((r) => r.name === name);
    if (row) { await deletePod(row.id); await reloadPods(); }
  };
  return (
    <div className="rounded-xl border" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
      <div className="p-4 border-b" style={{ borderColor: "var(--line)" }}>
        <h3 className="font-display text-lg mb-2" style={{ color: "var(--ink)" }}>Add pod</h3>
        <div className="flex gap-2 flex-wrap">
          <input value={n} onChange={(e) => setN(e.target.value)} placeholder="Pod name" className="flex-1 min-w-[200px] bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }} />
          <button onClick={add} className="px-3 py-2 rounded-lg text-white text-xs font-medium inline-flex items-center gap-1.5" style={{ background: "var(--accent)" }}>
            <Plus size={13} /> Add
          </button>
        </div>
      </div>
      <ul className="p-3 space-y-1">
        {pods.map((p) => (
          <li key={p} className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-[var(--surface-2)]">
            <Layers size={14} style={{ color: "var(--muted)" }} />
            <span className="flex-1 text-sm" style={{ color: "var(--ink)" }}>{p}</span>
            <button onClick={() => remove(p)} className="p-1.5 rounded hover:bg-white" style={{ color: "var(--danger)" }}>
              <Trash2 size={14} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default PodsTab;

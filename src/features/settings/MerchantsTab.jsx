import React, { useState } from "react";
import { Plus, Trash2, Store } from "lucide-react";
import { addMerchant, updateMerchantPhase, deleteMerchant } from "../../db";
import { MERCHANT_PHASES, PHASE_COLORS } from "../../constants";

const MerchantsTab = ({ merchants, reloadMerchants }) => {
  const [n, setN] = useState("");
  const add = async () => {
    if (n.trim() && !merchants.find((m) => m.name === n.trim())) {
      await addMerchant(n.trim());
      await reloadMerchants();
      setN("");
    }
  };
  const remove = async (id) => {
    await deleteMerchant(id);
    await reloadMerchants();
  };
  const changePhase = async (id, phase) => {
    await updateMerchantPhase(id, phase);
    await reloadMerchants();
  };

  return (
    <div className="rounded-xl border" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
      <div className="p-4 border-b" style={{ borderColor: "var(--line)" }}>
        <h3 className="font-display text-lg mb-2" style={{ color: "var(--ink)" }}>Add merchant</h3>
        <div className="flex gap-2 flex-wrap">
          <input value={n} onChange={(e) => setN(e.target.value)} placeholder="Merchant / client name"
            className="flex-1 min-w-[200px] bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm"
            style={{ borderColor: "var(--line-2)" }}
            onKeyDown={(e) => e.key === "Enter" && add()} />
          <button onClick={add} className="px-3 py-2 rounded-lg text-white text-xs font-medium inline-flex items-center gap-1.5" style={{ background: "var(--accent)" }}>
            <Plus size={13} /> Add
          </button>
        </div>
      </div>
      <ul className="p-3 space-y-1">
        {merchants.map((m) => {
          const pc = PHASE_COLORS[m.phase] || PHASE_COLORS.Development;
          return (
            <li key={m.id} className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-[var(--surface-2)]">
              <Store size={14} style={{ color: "var(--muted)" }} />
              <span className="flex-1 text-sm font-medium" style={{ color: "var(--ink)" }}>{m.name}</span>
              <select value={m.phase} onChange={(e) => changePhase(m.id, e.target.value)}
                className="text-[11px] font-medium px-2 py-1 rounded-md border-none cursor-pointer"
                style={{ background: pc.bg, color: pc.fg }}>
                {MERCHANT_PHASES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
              <button onClick={() => remove(m.id)} className="p-1.5 rounded hover:bg-white" style={{ color: "var(--danger)" }}>
                <Trash2 size={14} />
              </button>
            </li>
          );
        })}
        {merchants.length === 0 && (
          <li className="text-center py-6 text-sm" style={{ color: "var(--muted)" }}>No merchants yet. Add one above.</li>
        )}
      </ul>
    </div>
  );
};

export default MerchantsTab;

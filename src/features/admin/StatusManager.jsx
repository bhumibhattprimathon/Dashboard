import React, { useState } from "react";
import { Plus, Trash2, X, Palette } from "lucide-react";
import { getTaskStates, addCustomState, removeCustomState } from "../../store";

const PRESET_COLORS = [
  { bg: "#F3F4F6", fg: "#374151" },
  { bg: "#DBEAFE", fg: "#1E40AF" },
  { bg: "#D1FAE5", fg: "#065F46" },
  { bg: "#FEF3C7", fg: "#92400E" },
  { bg: "#EDE9FE", fg: "#5B21B6" },
  { bg: "#FCE7F3", fg: "#9D174D" },
  { bg: "#FED7AA", fg: "#9A3412" },
  { bg: "#FEE2E2", fg: "#991B1B" },
  { bg: "#E0F2FE", fg: "#0C4A6E" },
  { bg: "#ECFDF5", fg: "#065F46" },
];

const DEFAULT_KEYS = ["not_received", "not_started", "in_progress", "blocked", "qa_signoff", "done", "reopened"];

const StatusManager = ({ onClose }) => {
  const [states, setStates] = useState(() => getTaskStates());
  const [label, setLabel] = useState("");
  const [colorIdx, setColorIdx] = useState(0);
  const [nextStates, setNextStates] = useState([]);
  const [error, setError] = useState("");

  const stateEntries = Object.entries(states);
  const customKeys = stateEntries.filter(([k]) => !DEFAULT_KEYS.includes(k)).map(([k]) => k);

  const handleAdd = () => {
    if (!label.trim()) return;
    const key = label.trim().toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "");
    if (states[key]) {
      setError("A status with this key already exists.");
      return;
    }
    setError("");
    const color = PRESET_COLORS[colorIdx % PRESET_COLORS.length];
    addCustomState(key, { label: label.trim(), bg: color.bg, fg: color.fg, next: nextStates });
    setStates(getTaskStates());
    setLabel(""); setNextStates([]);
  };

  const handleRemove = (key) => {
    removeCustomState(key);
    setStates(getTaskStates());
  };

  const toggleNext = (key) => {
    setNextStates((prev) => prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-[15px] font-semibold" style={{ color: "var(--ink)" }}>Custom Statuses</h3>
          <p className="text-[11px] mt-0.5" style={{ color: "var(--muted)" }}>Add new workflow statuses beyond the defaults.</p>
        </div>
        {onClose && (
          <button onClick={onClose} className="p-1.5 rounded hover:bg-[var(--surface-2)]">
            <X size={14} style={{ color: "var(--muted)" }} />
          </button>
        )}
      </div>

      {/* Current statuses */}
      <div className="space-y-1.5">
        <span className="text-[10.5px] tracking-widest uppercase font-semibold" style={{ color: "var(--muted)" }}>
          All Statuses
        </span>
        <div className="flex flex-wrap gap-1.5">
          {stateEntries.map(([key, s]) => (
            <div key={key} className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium"
              style={{ background: s.bg, color: s.fg }}>
              {s.label}
              {!DEFAULT_KEYS.includes(key) && (
                <button onClick={() => handleRemove(key)} className="ml-0.5 hover:opacity-70">
                  <X size={10} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Add new */}
      <div className="rounded-lg border p-3 space-y-3" style={{ borderColor: "var(--line)", background: "var(--surface-2)" }}>
        <span className="text-[10.5px] tracking-widest uppercase font-semibold" style={{ color: "var(--muted)" }}>
          Add Status
        </span>
        {error && <p className="text-[11px] px-2 py-1 rounded" style={{ background: "#FEE2E2", color: "#991B1B" }}>{error}</p>}

        <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Status name (e.g. Code Review)"
          className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
          style={{ borderColor: "var(--line-2)", background: "var(--surface)", color: "var(--ink)" }} />

        <div>
          <span className="text-[10px] font-medium" style={{ color: "var(--muted)" }}>Color</span>
          <div className="flex gap-1.5 mt-1">
            {PRESET_COLORS.map((c, i) => (
              <button key={i} onClick={() => setColorIdx(i)}
                className="w-6 h-6 rounded-full border-2 transition"
                style={{ background: c.bg, borderColor: colorIdx === i ? c.fg : "transparent" }} />
            ))}
          </div>
        </div>

        <div>
          <span className="text-[10px] font-medium" style={{ color: "var(--muted)" }}>Can transition to</span>
          <div className="flex flex-wrap gap-1.5 mt-1">
            {stateEntries.map(([key, s]) => (
              <button key={key} onClick={() => toggleNext(key)}
                className="px-2 py-0.5 rounded text-[10.5px] font-medium border transition"
                style={{
                  background: nextStates.includes(key) ? s.bg : "transparent",
                  color: nextStates.includes(key) ? s.fg : "var(--muted)",
                  borderColor: nextStates.includes(key) ? s.fg : "var(--line-2)",
                }}>
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <button onClick={handleAdd} disabled={!label.trim()}
          className="px-3 py-1.5 rounded-lg text-xs font-medium text-white inline-flex items-center gap-1.5 hover:brightness-110 disabled:opacity-40"
          style={{ background: "var(--accent)" }}>
          <Plus size={13} /> Add Status
        </button>
      </div>
    </div>
  );
};

export default StatusManager;

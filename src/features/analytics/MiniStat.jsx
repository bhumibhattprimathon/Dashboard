import React from "react";

const MiniStat = ({ label, value, sub, accent }) => (
  <div className="rounded-lg border p-2.5" style={{ borderColor: "var(--line)", background: accent || "var(--surface-2)" }}>
    <div className="text-[10.5px] uppercase tracking-widest" style={{ color: "var(--muted)" }}>{label}</div>
    <div className="font-display text-xl mt-0.5" style={{ color: "var(--ink)" }}>{value}</div>
    {sub && <div className="text-[10.5px]" style={{ color: "var(--muted)" }}>{sub}</div>}
  </div>
);

export default MiniStat;

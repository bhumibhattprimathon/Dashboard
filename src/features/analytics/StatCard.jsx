import React from "react";

const StatCard = ({ icon: Icon, label, value, accent, sub }) => (
  <div className="rounded-xl border p-4" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
    <div className="flex items-center justify-between mb-3">
      <span className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--muted)" }}>{label}</span>
      <span className="w-7 h-7 rounded-md inline-flex items-center justify-center" style={{ background: accent || "var(--surface-2)" }}>
        <Icon size={14} style={{ color: "var(--ink)" }} />
      </span>
    </div>
    <div className="font-display text-3xl tracking-tight" style={{ color: "var(--ink)" }}>{value}</div>
    {sub && <div className="text-[11.5px] mt-1" style={{ color: "var(--muted)" }}>{sub}</div>}
  </div>
);

export default StatCard;

import React from "react";

export default function KPICard({ icon: Icon, label, value, color, bgColor, alert, onClick }) {
  return (
    <button
      onClick={onClick}
      className="kpi-card text-left w-full"
      style={alert ? { borderColor: color } : undefined}
    >
      <div className="kpi-icon" style={{ background: bgColor || "#F3F4F6" }}>
        {Icon && <Icon size={18} style={{ color: color || "var(--muted)" }} />}
      </div>
      <div>
        <div className="kpi-value">{value}</div>
        <div className="kpi-label">{label}</div>
      </div>
    </button>
  );
}

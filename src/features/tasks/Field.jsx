import React from "react";

const Field = ({ label, children }) => (
  <div className="grid grid-cols-[110px_1fr] gap-3 items-start py-2.5 border-b" style={{ borderColor: "var(--line)" }}>
    <div className="text-[11px] uppercase tracking-widest font-semibold pt-1" style={{ color: "var(--muted)" }}>{label}</div>
    <div className="text-sm" style={{ color: "var(--ink)" }}>{children}</div>
  </div>
);

export default Field;

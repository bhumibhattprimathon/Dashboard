import React from "react";
import { LayoutGrid, Table2, Columns3 } from "lucide-react";

const MODES = [
  { key: "cards", icon: LayoutGrid, label: "Cards" },
  { key: "table", icon: Table2, label: "Table" },
  { key: "board", icon: Columns3, label: "Board" },
];

export default function ViewToggle({ value, onChange }) {
  return (
    <div className="view-toggle">
      {MODES.map(({ key, icon: Icon, label }) => (
        <button
          key={key}
          className={`view-toggle-btn ${value === key ? "active" : ""}`}
          onClick={() => onChange(key)}
          title={label}
        >
          <Icon size={14} />
          <span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  );
}

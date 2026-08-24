import React from "react";
import { X, ExternalLink } from "lucide-react";
import ModalShell from "../../components/ui/ModalShell";
import { colorForValue } from "../../sheets";

const FieldValue = ({ value, type }) => {
  if (!value) return <span style={{ color: "var(--muted)" }}>—</span>;

  switch (type) {
    case "url":
      return (
        <a href={value} target="_blank" rel="noreferrer"
          className="inline-flex items-center gap-1 text-sm hover:underline break-all"
          style={{ color: "var(--accent)" }}>
          {value}
          <ExternalLink size={12} />
        </a>
      );
    case "email":
      return <span className="text-sm font-mono" style={{ color: "var(--ink)" }}>{value}</span>;
    case "date": {
      const d = new Date(value);
      const display = isNaN(d.getTime()) ? value : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
      return <span className="text-sm" style={{ color: "var(--ink)" }}>{display}</span>;
    }
    case "status":
    case "priority": {
      const { bg, fg } = colorForValue(value);
      return <span className="inline-flex px-2.5 py-1 rounded-md text-[12px] font-medium" style={{ background: bg, color: fg }}>{value}</span>;
    }
    default:
      return <span className="text-sm whitespace-pre-wrap" style={{ color: "var(--ink)" }}>{value}</span>;
  }
};

const RowDetailPanel = ({ open, onClose, row, headers, columnTypes }) => {
  return (
    <ModalShell open={open} onClose={onClose} side="right">
      <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: "var(--line)" }}>
        <h2 className="font-display text-lg" style={{ color: "var(--ink)" }}>
          <em className="italic font-normal">Row</em> Details
        </h2>
        <button onClick={onClose} className="p-1.5 rounded-md hover:bg-[var(--surface-2)] transition">
          <X size={18} style={{ color: "var(--ink-2)" }} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {row && headers.map((h, i) => (
          <div key={h + i}>
            <div className="text-[10.5px] tracking-widest uppercase font-semibold mb-1" style={{ color: "var(--muted)" }}>
              {h}
            </div>
            <FieldValue value={row[i]} type={columnTypes[h]} />
          </div>
        ))}
      </div>
    </ModalShell>
  );
};

export default RowDetailPanel;

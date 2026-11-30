import React, { useState } from "react";
import { X } from "lucide-react";

const selectStyle = {
  background: "white",
  color: "#111",
  border: "1px solid rgba(255,255,255,0.3)",
  borderRadius: 6,
  padding: "4px 8px",
  fontSize: "0.75rem",
  fontWeight: 500,
  cursor: "pointer",
  outline: "none",
};

export default function BulkActionsBar({
  count, settings, users, canDelete,
  onChangeStatus, onAssign, onDelete, onClear,
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const qaUsers = users.filter((u) => u.role === "qa" || u.role === "lead");

  if (count === 0) return null;

  return (
    <div className="bulk-bar">
      <span className="text-sm font-semibold whitespace-nowrap">
        {count} selected
      </span>

      <div className="h-4 w-px bg-white/20" />

      <select style={selectStyle} value=""
        onChange={(e) => { if (e.target.value) onChangeStatus(e.target.value); }}>
        <option value="">Change Status...</option>
        {settings.statuses.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>

      <select style={selectStyle} value=""
        onChange={(e) => { if (e.target.value) onAssign(e.target.value); }}>
        <option value="">Assign QA...</option>
        {qaUsers.map((u) => (
          <option key={u.id} value={u.name}>{u.name}</option>
        ))}
      </select>

      {canDelete && (
        confirmDelete ? (
          <div className="flex items-center gap-2">
            <span className="text-xs text-red-300">Delete {count}?</span>
            <button onClick={() => { onDelete(); setConfirmDelete(false); }}
              className="px-2 py-1 rounded bg-red-500 text-white text-xs font-medium hover:bg-red-600">Yes</button>
            <button onClick={() => setConfirmDelete(false)}
              className="px-2 py-1 rounded bg-white/10 text-white text-xs font-medium">No</button>
          </div>
        ) : (
          <button onClick={() => setConfirmDelete(true)}
            className="px-2 py-1.5 rounded-md text-red-300 bg-white/10 border border-white/20 hover:bg-red-500/20 transition text-xs font-medium">
            Delete
          </button>
        )
      )}

      <div className="h-4 w-px bg-white/20" />

      <button onClick={onClear}
        className="p-1.5 rounded-md text-white/60 hover:text-white hover:bg-white/10 transition"
        title="Clear selection">
        <X size={14} />
      </button>
    </div>
  );
}

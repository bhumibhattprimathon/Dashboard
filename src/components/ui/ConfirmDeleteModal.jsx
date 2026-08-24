import React from "react";
import { AlertTriangle, X } from "lucide-react";

const ConfirmDeleteModal = ({ open, onClose, onConfirm, title, message }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-2xl max-w-sm w-[92%] flex flex-col"
        style={{ background: "var(--surface)", border: "1px solid var(--line)" }}>
        <div className="px-5 pt-5 pb-3 flex items-start gap-3">
          <div className="p-2 rounded-full shrink-0" style={{ background: "#FEE2E2" }}>
            <AlertTriangle size={20} style={{ color: "#DC2626" }} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-[15px] font-semibold" style={{ color: "var(--ink)" }}>
              {title || "Delete Task"}
            </h3>
            <p className="text-[13px] mt-1 leading-relaxed" style={{ color: "var(--ink-2)" }}>
              {message || "This action is permanent and cannot be undone. Are you sure you want to delete this task?"}
            </p>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-[var(--surface-2)] shrink-0">
            <X size={14} style={{ color: "var(--muted)" }} />
          </button>
        </div>
        <div className="px-5 pb-5 pt-2 flex items-center justify-end gap-2">
          <button onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-medium border hover:bg-[var(--surface-2)] transition"
            style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>
            Cancel
          </button>
          <button onClick={onConfirm}
            className="px-4 py-2 rounded-lg text-xs font-medium text-white hover:brightness-110 transition"
            style={{ background: "#DC2626" }}>
            Delete Permanently
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDeleteModal;

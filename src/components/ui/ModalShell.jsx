import React from "react";

const ModalShell = ({ open, onClose, children, side = "right", maxWidth = "max-w-xl" }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" onClick={onClose} />
      <div
        className={`absolute bg-[var(--surface)] shadow-2xl flex flex-col
          ${side === "right" ? "right-0 top-0 h-full w-full sm:max-w-xl" : ""}
          ${side === "center" ? `left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-2xl ${maxWidth} w-[95%] max-h-[90vh]` : ""}
          ${side === "bottom" ? "left-0 right-0 bottom-0 rounded-t-2xl max-h-[90vh]" : ""}
        `}
        style={{ borderLeft: side === "right" ? "1px solid var(--line)" : "none" }}
      >
        {children}
      </div>
    </div>
  );
};

export default ModalShell;

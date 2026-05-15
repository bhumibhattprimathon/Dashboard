import React from "react";
import { ChevronDown } from "lucide-react";

const StatusBadge = ({ status, onClick, editable }) => {
  if (!status) return null;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!editable}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11.5px] font-medium transition ${
        editable ? "hover:brightness-95 cursor-pointer" : "cursor-default"
      }`}
      style={{ background: status.bg, color: status.fg }}
    >
      {status.name}
      {editable && <ChevronDown size={12} />}
    </button>
  );
};

export default StatusBadge;

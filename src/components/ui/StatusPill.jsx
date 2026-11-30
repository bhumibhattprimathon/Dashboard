import React from "react";
import { getStatusColor } from "../../constants/statusColors";

export default function StatusPill({ status, size = "default" }) {
  const c = getStatusColor(status);
  const isSmall = size === "small";

  return (
    <span
      className="status-pill"
      style={{
        background: c.bg,
        color: c.fg,
        fontSize: isSmall ? "0.6875rem" : "0.75rem",
        padding: isSmall ? "1px 8px" : "2px 10px",
      }}
    >
      <span className="status-dot" style={{ background: c.dot }} />
      {status || "\u2014"}
    </span>
  );
}

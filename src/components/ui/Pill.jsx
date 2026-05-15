import React from "react";

const Pill = ({ children, bg, fg, className = "", style = {} }) => (
  <span
    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${className}`}
    style={{ background: bg, color: fg, ...style }}
  >
    {children}
  </span>
);

export default Pill;

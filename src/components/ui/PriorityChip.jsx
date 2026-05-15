import React from "react";
import Pill from "./Pill";
import { PRIORITY } from "../../constants";

const PriorityChip = ({ value }) => {
  const p = PRIORITY[value] || PRIORITY.medium;
  return (
    <Pill bg={p.bg} fg={p.fg}>
      <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ background: p.dot }} />
      {p.label}
    </Pill>
  );
};

export default PriorityChip;

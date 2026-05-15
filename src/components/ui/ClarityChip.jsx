import React from "react";
import Pill from "./Pill";
import { CLARITY } from "../../constants";

const ClarityChip = ({ value }) => {
  const c = CLARITY[value] || CLARITY.medium;
  return <Pill bg={c.bg} fg={c.fg}>{c.label}</Pill>;
};

export default ClarityChip;

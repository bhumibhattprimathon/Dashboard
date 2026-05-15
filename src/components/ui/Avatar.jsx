import React from "react";
import { initialsOf, colorFromString } from "../../utils/helpers";

const Avatar = ({ name, size = 28, ring = false }) => {
  const [bg, fg] = colorFromString(name || "?");
  return (
    <div
      className={`inline-flex items-center justify-center rounded-full font-semibold ${ring ? "ring-2 ring-white" : ""}`}
      style={{
        width: size, height: size, background: bg, color: fg,
        fontSize: Math.max(10, size * 0.42), fontFamily: "Geist, sans-serif",
        letterSpacing: "0.02em",
      }}
      title={name}
    >
      {initialsOf(name)}
    </div>
  );
};

export default Avatar;

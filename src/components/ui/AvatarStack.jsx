import React from "react";
import Avatar from "./Avatar";

const AvatarStack = ({ names, size = 26 }) => (
  <div className="flex -space-x-2">
    {names.map((n, i) => (
      <Avatar key={i} name={n} size={size} ring />
    ))}
  </div>
);

export default AvatarStack;

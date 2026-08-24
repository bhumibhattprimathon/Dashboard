import React, { useState, useEffect, useRef } from "react";

const useClickOutside = (ref, handler) => {
  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) handler();
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [ref, handler]);
};

const Dropdown = ({ trigger, children, align = "left", up = false }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useClickOutside(ref, () => setOpen(false));
  return (
    <div className="relative" ref={ref}>
      <div onClick={() => setOpen((v) => !v)}>{trigger}</div>
      {open && (
        <div
          className={`absolute z-30 min-w-[180px] rounded-xl border bg-white shadow-lg overflow-hidden
            ${align === "right" ? "right-0" : "left-0"}
            ${up ? "bottom-full mb-2" : "mt-2"}
          `}
          style={{ borderColor: "#E8E2D5" }}
        >
          <div onClick={() => setTimeout(() => setOpen(false), 0)}>{children}</div>
        </div>
      )}
    </div>
  );
};

export { useClickOutside };
export default Dropdown;

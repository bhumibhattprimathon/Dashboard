import React from "react";

/* Large ring chart for dashboard header */
const RingProgress = ({ stats, size = 120 }) => {
  const total = stats.total || 1;
  const done = stats.pass + stats.fail + stats.blocked + stats.na;
  const pct = Math.round((done / total) * 100);
  const r = size / 2 - 10;
  const circumference = 2 * Math.PI * r;

  const segments = [
    { count: stats.pass, color: "#22C55E" },
    { count: stats.fail, color: "#EF4444" },
    { count: stats.blocked, color: "#F59E0B" },
    { count: stats.na, color: "#D1D5DB" },
  ];

  let offset = 0;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--surface-2)" strokeWidth={10} />
        {segments.map((seg, i) => {
          if (!seg.count) return null;
          const segLen = (seg.count / total) * circumference;
          const el = (
            <circle key={i} cx={size/2} cy={size/2} r={r} fill="none"
              stroke={seg.color} strokeWidth={10} strokeLinecap="round"
              strokeDasharray={`${segLen} ${circumference - segLen}`}
              strokeDashoffset={-offset}
              style={{ transition: "stroke-dasharray 0.5s ease, stroke-dashoffset 0.5s ease" }}
            />
          );
          offset += segLen;
          return el;
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold" style={{ color: "var(--ink)" }}>{pct}%</span>
        <span className="text-[10px]" style={{ color: "var(--muted)" }}>{done}/{total}</span>
      </div>
    </div>
  );
};

export default RingProgress;

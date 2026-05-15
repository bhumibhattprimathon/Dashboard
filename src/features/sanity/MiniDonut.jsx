import React from "react";

const MiniDonut = ({ counts, size = 22 }) => {
  const total = counts.pass + counts.fail + counts.blocked + counts.pending + counts.na;
  if (!total) return null;
  const r = size / 2 - 2;
  const cx = size / 2;
  const cy = size / 2;
  const segments = [
    { count: counts.pass, color: "#22C55E" },
    { count: counts.fail, color: "#EF4444" },
    { count: counts.blocked, color: "#F59E0B" },
    { count: counts.pending, color: "#D1D5DB" },
    { count: counts.na, color: "#E5E7EB" },
  ].filter((s) => s.count > 0);
  let startAngle = -90;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {segments.map((seg, i) => {
        const angle = (seg.count / total) * 360;
        const endAngle = startAngle + angle;
        const largeArc = angle > 180 ? 1 : 0;
        const x1 = cx + r * Math.cos((startAngle * Math.PI) / 180);
        const y1 = cy + r * Math.sin((startAngle * Math.PI) / 180);
        const x2 = cx + r * Math.cos((endAngle * Math.PI) / 180);
        const y2 = cy + r * Math.sin((endAngle * Math.PI) / 180);
        const path = total === seg.count
          ? <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={seg.color} strokeWidth={3} />
          : <path key={i} d={`M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${largeArc},1 ${x2},${y2} Z`} fill={seg.color} />;
        startAngle = endAngle;
        return path;
      })}
      <circle cx={cx} cy={cy} r={r - 3} fill="var(--surface)" />
    </svg>
  );
};

export default MiniDonut;

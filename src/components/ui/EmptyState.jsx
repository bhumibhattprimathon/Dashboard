import React from "react";

export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div
      className="text-center py-16 rounded-xl"
      style={{ background: "var(--surface)", border: "1px solid var(--line)" }}
    >
      {Icon && (
        <Icon
          size={40}
          className="mx-auto mb-3"
          style={{ color: "var(--muted)", opacity: 0.4 }}
          strokeWidth={1.5}
        />
      )}
      <p className="text-sm font-medium" style={{ color: "var(--ink)" }}>
        {title}
      </p>
      {description && (
        <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

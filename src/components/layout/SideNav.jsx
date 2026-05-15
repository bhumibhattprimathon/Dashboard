import React from "react";
import {
  ListTodo, BarChart3, Inbox, ClipboardList, ShieldCheck, Settings,
} from "lucide-react";

const SideNav = ({ view, onViewChange, isAdmin, counts }) => {
  const items = [
    { id: "tasks",     label: "Tasks",     icon: ListTodo,  count: counts.tasks },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "inbox",     label: "Inbox",     icon: Inbox,     badge: counts.unread },
    { id: "dsm",       label: "DSM",       icon: ClipboardList },
    { id: "sanity",    label: "Sanity",    icon: ShieldCheck },
    ...(isAdmin ? [{ id: "settings", label: "Settings", icon: Settings }] : []),
  ];
  return (
    <nav className="hidden lg:flex flex-col gap-1 w-56 shrink-0 pr-4">
      {items.map((it) => {
        const Icon = it.icon;
        const active = view === it.id;
        return (
          <button
            key={it.id}
            onClick={() => onViewChange(it.id)}
            className="flex items-center justify-between px-3 py-2 rounded-lg text-sm transition group"
            style={{
              background: active ? "var(--surface)" : "transparent",
              color: active ? "var(--ink)" : "var(--ink-2)",
              border: active ? "1px solid var(--line)" : "1px solid transparent",
              fontWeight: active ? 600 : 500,
            }}
          >
            <span className="flex items-center gap-2.5">
              <Icon size={16} style={{ color: active ? "var(--accent)" : "var(--muted)" }} />
              {it.label}
            </span>
            <span className="flex items-center gap-1.5">
              {it.count != null && (
                <span className="text-[10.5px] font-mono px-1.5 py-0.5 rounded" style={{ background: "var(--surface-2)", color: "var(--ink-2)" }}>
                  {it.count}
                </span>
              )}
              {it.badge > 0 && (
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full text-white" style={{ background: "var(--accent)" }}>
                  {it.badge > 99 ? "99+" : it.badge}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </nav>
  );
};

export default SideNav;

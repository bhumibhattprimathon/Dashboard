import React from "react";
import {
  ListTodo, BarChart3, Inbox, ClipboardList, ShieldCheck, Settings,
} from "lucide-react";

const BottomNav = ({ view, onViewChange, isAdmin, unreadCount }) => {
  const items = [
    { id: "tasks",     label: "Tasks",     icon: ListTodo },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "inbox",     label: "Inbox",     icon: Inbox, badge: unreadCount },
    { id: "dsm",       label: "DSM",       icon: ClipboardList },
    { id: "sanity",    label: "Sanity",    icon: ShieldCheck },
    ...(isAdmin ? [{ id: "settings", label: "Settings", icon: Settings }] : []),
  ];
  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 z-20 border-t flex items-stretch"
      style={{ background: "var(--surface)", borderColor: "var(--line)", paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {items.map((it) => {
        const Icon = it.icon;
        const active = view === it.id;
        return (
          <button
            key={it.id}
            onClick={() => onViewChange(it.id)}
            className="flex-1 py-2.5 flex flex-col items-center gap-0.5 relative"
          >
            <div className="relative">
              <Icon size={18} style={{ color: active ? "var(--accent)" : "var(--muted)" }} />
              {it.badge > 0 && (
                <span className="absolute -top-1.5 -right-2.5 text-[8px] font-bold px-1 py-0.5 rounded-full text-white leading-none"
                  style={{ background: "var(--accent)", minWidth: 14, textAlign: "center" }}>
                  {it.badge > 9 ? "9+" : it.badge}
                </span>
              )}
            </div>
            <span className="text-[10.5px] font-medium" style={{ color: active ? "var(--ink)" : "var(--muted)" }}>
              {it.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};

export default BottomNav;

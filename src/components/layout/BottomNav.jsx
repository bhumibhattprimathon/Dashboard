import React from "react";
import { Home, LayoutGrid, Inbox, MoreHorizontal, HelpCircle, Users, BarChart3 } from "lucide-react";
import Dropdown from "../ui/Dropdown";

const BottomNav = ({ view, onViewChange, user, unreadCount }) => {
  const mainItems = [
    { id: "home", label: "Home", icon: Home },
    { id: "tasks", label: "Tasks", icon: LayoutGrid },
    { id: "inbox", label: "Inbox", icon: Inbox, badge: unreadCount },
  ];

  const moreItems = [
    { id: "queries", label: "Queries", icon: HelpCircle },
    { id: "availability", label: "QA Board", icon: Users },
    { id: "analytics", label: "Intelligence", icon: BarChart3 },
  ];

  const moreActive = moreItems.some((it) => it.id === view);

  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 z-20 border-t"
      style={{ background: "var(--surface)", borderColor: "var(--line)", paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-stretch">
        {mainItems.map((it) => {
          const Icon = it.icon;
          const active = view === it.id;
          return (
            <button
              key={it.id}
              onClick={() => onViewChange(it.id)}
              className="flex-1 py-2.5 flex flex-col items-center gap-0.5 relative"
            >
              <div className="relative">
                <Icon size={20} style={{ color: active ? "var(--accent)" : "var(--muted)" }} />
                {it.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 text-[8px] font-bold px-1 py-0.5 rounded-full text-white leading-none"
                    style={{ background: "var(--accent)", minWidth: 14, textAlign: "center" }}>
                    {it.badge > 9 ? "9+" : it.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-medium" style={{ color: active ? "var(--ink)" : "var(--muted)" }}>
                {it.label}
              </span>
            </button>
          );
        })}

        {/* More menu */}
        <div className="flex-1 flex flex-col items-center justify-center relative">
          <Dropdown
            align="right"
            up
            trigger={
              <button className="py-2.5 flex flex-col items-center gap-0.5 w-full">
                <MoreHorizontal size={20} style={{ color: moreActive ? "var(--accent)" : "var(--muted)" }} />
                <span className="text-[10px] font-medium" style={{ color: moreActive ? "var(--ink)" : "var(--muted)" }}>
                  More
                </span>
              </button>
            }
          >
            <div className="py-1 min-w-[180px]">
              {moreItems.map((it) => {
                const Icon = it.icon;
                return (
                  <button
                    key={it.id}
                    onClick={() => onViewChange(it.id)}
                    className="w-full text-left px-3 py-2.5 hover:bg-[var(--surface-2)] flex items-center gap-2.5 text-sm"
                    style={{ color: view === it.id ? "var(--accent)" : "var(--ink)" }}
                  >
                    <Icon size={16} />
                    {it.label}
                  </button>
                );
              })}
            </div>
          </Dropdown>
        </div>
      </div>
    </nav>
  );
};

export default BottomNav;

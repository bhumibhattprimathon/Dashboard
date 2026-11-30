import React from "react";
import {
  ClipboardList, BarChart3, Users, Bot,
  MessageSquare, Inbox, Settings, ChevronLeft, ChevronRight, LogOut, KeyRound,
} from "lucide-react";

const NAV_SECTIONS = [
  {
    label: "MAIN",
    items: [
      { id: "tasks", label: "Tasks", icon: ClipboardList },
      { id: "analytics", label: "Analytics", icon: BarChart3 },
      { id: "availability", label: "Availability", icon: Users },
      { id: "command", label: "Ask Me", icon: Bot },
    ],
  },
  {
    label: "COMMUNICATE",
    items: [
      { id: "queries", label: "Queries", icon: MessageSquare },
      { id: "inbox", label: "Inbox", icon: Inbox, badgeKey: "unread" },
    ],
  },
];

export default function SideNav({
  view, onViewChange, user, onLogout, onChangePassword,
  collapsed, onToggleCollapse, unreadCount = 0,
}) {
  const sidebarWidth = collapsed ? 64 : 230;
  const initial = user?.name ? user.name.charAt(0).toUpperCase() : "?";
  const isAdmin = user?.role === "admin" || user?.role === "lead";

  return (
    <aside
      className="flex flex-col h-screen sticky top-0 shrink-0 transition-all duration-200"
      style={{ width: sidebarWidth, minWidth: sidebarWidth, backgroundColor: "#0F172A" }}
    >
      {/* Brand */}
      <div
        className="flex items-center shrink-0 border-b border-slate-700/50"
        style={{ height: 56, padding: collapsed ? "0 12px" : "0 20px" }}
      >
        {collapsed ? (
          <span className="text-white font-bold text-lg mx-auto select-none">QC</span>
        ) : (
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
              <span className="text-white font-bold text-xs">QA</span>
            </div>
            <span className="text-white font-semibold text-sm tracking-wide select-none">
              QA Command
            </span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-2">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            {!collapsed && (
              <div className="nav-section">{section.label}</div>
            )}
            <div className="px-2 space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = view === item.id;
                const badge = item.badgeKey === "unread" && unreadCount > 0;

                return (
                  <button
                    key={item.id}
                    onClick={() => onViewChange(item.id)}
                    className="w-full flex items-center rounded-md transition-colors duration-150 group"
                    style={{
                      padding: collapsed ? "9px 0" : "9px 12px",
                      justifyContent: collapsed ? "center" : "flex-start",
                      gap: collapsed ? 0 : 10,
                      backgroundColor: isActive ? "rgba(37, 99, 235, 0.15)" : "transparent",
                      color: isActive ? "#FFFFFF" : "#94A3B8",
                    }}
                    title={collapsed ? item.label : undefined}
                    onMouseEnter={(e) => {
                      if (!isActive) e.currentTarget.style.backgroundColor = "#1E293B";
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) e.currentTarget.style.backgroundColor = "transparent";
                    }}
                  >
                    <span className="shrink-0 relative" style={{ color: isActive ? "#60A5FA" : "#94A3B8" }}>
                      <Icon size={18} />
                      {badge && collapsed && (
                        <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-red-500" />
                      )}
                    </span>
                    {!collapsed && (
                      <>
                        <span className="text-[13px] font-medium truncate flex-1 text-left">
                          {item.label}
                        </span>
                        {badge && (
                          <span className="unread-badge">{unreadCount > 99 ? "99+" : unreadCount}</span>
                        )}
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {/* Settings (admin/lead only) */}
        {isAdmin && (
          <div>
            {!collapsed && <div className="nav-section" style={{ marginTop: 8 }}>SYSTEM</div>}
            <div className="px-2">
              <button
                onClick={() => onViewChange("settings")}
                className="w-full flex items-center rounded-md transition-colors duration-150"
                style={{
                  padding: collapsed ? "9px 0" : "9px 12px",
                  justifyContent: collapsed ? "center" : "flex-start",
                  gap: collapsed ? 0 : 10,
                  backgroundColor: view === "settings" ? "rgba(37, 99, 235, 0.15)" : "transparent",
                  color: view === "settings" ? "#FFFFFF" : "#94A3B8",
                }}
                title={collapsed ? "Settings" : undefined}
                onMouseEnter={(e) => {
                  if (view !== "settings") e.currentTarget.style.backgroundColor = "#1E293B";
                }}
                onMouseLeave={(e) => {
                  if (view !== "settings") e.currentTarget.style.backgroundColor = "transparent";
                }}
              >
                <Settings size={18} style={{ color: view === "settings" ? "#60A5FA" : "#94A3B8" }} />
                {!collapsed && <span className="text-[13px] font-medium">Settings</span>}
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* User + Logout */}
      <div className="shrink-0 border-t border-slate-700/50 px-2 py-3">
        <div
          className="flex items-center rounded-md"
          style={{
            padding: collapsed ? "6px 0" : "6px 8px",
            justifyContent: collapsed ? "center" : "flex-start",
            gap: collapsed ? 0 : 10,
          }}
        >
          <div
            className="shrink-0 flex items-center justify-center rounded-full bg-blue-600 text-white font-semibold text-xs select-none"
            style={{ width: 32, height: 32 }}
          >
            {initial}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <div className="text-[13px] font-medium text-white truncate">{user?.name || "User"}</div>
              <div className="text-[10px] text-slate-400 uppercase tracking-wider truncate">{user?.role || "member"}</div>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={onChangePassword}
              className="shrink-0 p-1.5 rounded-md transition-colors duration-150"
              style={{ color: "#94A3B8" }}
              title="Change password"
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#1E293B"; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}
            >
              <KeyRound size={15} />
            </button>
          )}
          {!collapsed && (
            <button
              onClick={onLogout}
              className="shrink-0 p-1.5 rounded-md transition-colors duration-150"
              style={{ color: "#94A3B8" }}
              title="Sign out"
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#1E293B"; e.currentTarget.style.color = "#F87171"; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.color = "#94A3B8"; }}
            >
              <LogOut size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Collapse */}
      <div className="shrink-0 border-t border-slate-700/50 px-2 py-2">
        <button
          onClick={onToggleCollapse}
          className="w-full flex items-center justify-center rounded-md py-1.5 transition-colors duration-150"
          style={{ color: "#94A3B8" }}
          title={collapsed ? "Expand" : "Collapse"}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#1E293B"; }}
          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}
        >
          {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
        </button>
      </div>
    </aside>
  );
}

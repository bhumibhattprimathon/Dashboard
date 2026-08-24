import React from "react";
import {
  Home, LayoutGrid, Inbox, BarChart3, HelpCircle, Users,
  ClipboardList, ChevronLeft, ChevronRight, Bell,
  LogOut, ShieldCheck, X,
} from "lucide-react";
import Avatar from "../ui/Avatar";

const NAV_SECTIONS = [
  {
    label: null,
    items: [
      { id: "home", label: "Dashboard", icon: Home },
    ],
  },
  {
    label: "Work",
    items: [
      { id: "tasks", label: "Tasks", icon: LayoutGrid },
      { id: "queries", label: "Queries", icon: HelpCircle },
      { id: "inbox", label: "Inbox", icon: Bell },
    ],
  },
  {
    label: "Team",
    items: [
      { id: "availability", label: "QA Board", icon: Users },
      { id: "analytics", label: "Intelligence", icon: BarChart3 },
    ],
  },
];

const SideNav = ({ view, onViewChange, user, onLogout, unreadCount, taskCount, collapsed, onToggleCollapse, mobileOpen, onMobileClose }) => {
  const pmItems = (user.role === "pm" || user.role === "product" || user.role === "lead")
    ? [{ id: "pm_dashboard", label: "My Submissions", icon: ClipboardList }]
    : [];

  const adminItems = (user.role === "admin" || user.role === "lead")
    ? [{ id: "users", label: "User Management", icon: ShieldCheck }]
    : [];

  const allSections = [
    ...NAV_SECTIONS,
    ...(pmItems.length > 0 ? [{ label: "PM", items: pmItems }] : []),
    ...(adminItems.length > 0 ? [{ label: "Admin", items: adminItems }] : []),
  ];

  const handleNav = (id) => {
    onViewChange(id);
    if (onMobileClose) onMobileClose();
  };

  const navContent = (isMobile) => (
    <>
      {/* Logo + Collapse/Close */}
      <div className="flex items-center h-14 px-3 shrink-0" style={{ borderBottom: "1px solid var(--sidebar-border)" }}>
        {(isMobile || !collapsed) && (
          <button onClick={() => handleNav("home")} className="flex items-center gap-2 hover:opacity-80 transition flex-1 min-w-0">
            <img src="/logo.svg" alt="Logo" className="h-7 object-contain brightness-0 invert" />
          </button>
        )}
        {isMobile ? (
          <button
            onClick={onMobileClose}
            className="p-1.5 rounded-md hover:bg-[var(--sidebar-hover)] transition shrink-0"
            style={{ color: "var(--sidebar-muted)" }}
          >
            <X size={18} />
          </button>
        ) : (
          <button
            onClick={onToggleCollapse}
            className="p-1.5 rounded-md hover:bg-[var(--sidebar-hover)] transition shrink-0"
            style={{ color: "var(--sidebar-muted)" }}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-4">
        {allSections.map((section, si) => (
          <div key={si}>
            {section.label && (isMobile || !collapsed) && (
              <div
                className="text-[10px] font-semibold tracking-wider uppercase px-2 mb-1.5"
                style={{ color: "var(--sidebar-muted)" }}
              >
                {section.label}
              </div>
            )}
            {!isMobile && collapsed && si > 0 && (
              <div className="mx-2 mb-2" style={{ borderTop: "1px solid var(--sidebar-border)" }} />
            )}
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = view === item.id;
                const badge = item.id === "inbox" ? unreadCount : item.id === "tasks" ? taskCount : null;
                const isCollapsed = !isMobile && collapsed;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className="w-full flex items-center gap-2.5 rounded-lg transition group relative"
                    style={{
                      padding: isCollapsed ? "8px" : "9px 12px",
                      justifyContent: isCollapsed ? "center" : "flex-start",
                      background: active ? "var(--sidebar-active)" : "transparent",
                      color: active ? "#FFFFFF" : "var(--sidebar-text)",
                    }}
                    title={isCollapsed ? item.label : undefined}
                    onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = "var(--sidebar-hover)"; }}
                    onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = "transparent"; }}
                  >
                    <Icon size={18} style={{ color: active ? "#FFFFFF" : "var(--sidebar-icon)", flexShrink: 0 }} />
                    {!isCollapsed && (
                      <>
                        <span className={`font-medium flex-1 text-left ${isMobile ? "text-[14px]" : "text-[13px]"}`}>{item.label}</span>
                        {badge > 0 && (
                          <span
                            className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full leading-none"
                            style={{
                              background: item.id === "inbox" ? "var(--danger)" : "var(--sidebar-hover)",
                              color: "#FFFFFF",
                              minWidth: 18,
                              textAlign: "center",
                            }}
                          >
                            {badge > 99 ? "99+" : badge}
                          </span>
                        )}
                      </>
                    )}
                    {isCollapsed && badge > 0 && (
                      <span
                        className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full"
                        style={{ background: "var(--danger)" }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User section at bottom */}
      <div className="shrink-0 px-2 pb-3 pt-2" style={{ borderTop: "1px solid var(--sidebar-border)" }}>
        <div
          className="flex items-center gap-2.5 rounded-lg p-2"
          style={{ justifyContent: (!isMobile && collapsed) ? "center" : "flex-start" }}
        >
          <Avatar name={user.name} size={(!isMobile && collapsed) ? 28 : 32} />
          {(isMobile || !collapsed) && (
            <div className="flex-1 min-w-0">
              <div className="text-[13px] font-medium truncate" style={{ color: "var(--sidebar-text)" }}>{user.name}</div>
              <div className="text-[10px] uppercase tracking-wider font-semibold" style={{ color: "var(--sidebar-muted)" }}>
                {user.role}
              </div>
            </div>
          )}
          {(isMobile || !collapsed) && (
            <button
              onClick={onLogout}
              className="p-1.5 rounded-md hover:bg-[var(--sidebar-hover)] transition"
              style={{ color: "var(--sidebar-muted)" }}
              title="Sign out"
            >
              <LogOut size={14} />
            </button>
          )}
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className="hidden lg:flex flex-col h-screen sticky top-0 z-30 transition-all duration-200 shrink-0"
        style={{
          width: collapsed ? 64 : 240,
          background: "var(--sidebar-bg)",
          borderRight: "1px solid var(--sidebar-border)",
        }}
      >
        {navContent(false)}
      </aside>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onMobileClose} />
          <aside
            className="absolute left-0 top-0 h-full w-[280px] flex flex-col shadow-2xl"
            style={{ background: "var(--sidebar-bg)" }}
          >
            {navContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};

export default SideNav;

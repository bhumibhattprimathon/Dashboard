import React from "react";
import { Bell, Menu } from "lucide-react";
import Avatar from "../ui/Avatar";

const TopBar = ({ user, view, onViewChange, unreadCount, pageTitle, onOpenMobileSidebar }) => {
  return (
    <header
      className="sticky top-0 z-20 border-b"
      style={{ background: "var(--surface)", borderColor: "var(--line)" }}
    >
      <div className="px-4 sm:px-6 h-14 flex items-center gap-3">
        {/* Hamburger — mobile only */}
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-1.5 -ml-1 rounded-lg hover:bg-[var(--surface-2)] transition"
        >
          <Menu size={20} style={{ color: "var(--ink)" }} />
        </button>

        {/* Page title */}
        <h1 className="text-[15px] font-semibold truncate" style={{ color: "var(--ink)" }}>
          {pageTitle}
        </h1>

        <div className="flex-1" />

        {/* Inbox bell */}
        <button
          onClick={() => onViewChange("inbox")}
          className="relative p-2 rounded-lg hover:bg-[var(--surface-2)] transition"
        >
          <Bell size={18} style={{ color: view === "inbox" ? "var(--accent)" : "var(--ink-2)" }} />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 text-[8px] font-bold px-1 py-0.5 rounded-full text-white leading-none"
              style={{ background: "var(--danger)", minWidth: 14, textAlign: "center" }}>
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>

        {/* User avatar — mobile only (tapping opens sidebar) */}
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden"
        >
          <Avatar name={user.name} size={28} />
        </button>
      </div>
    </header>
  );
};

export default TopBar;

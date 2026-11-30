import React from "react";
import { Bell, Plus } from "lucide-react";

const roleBadgeColors = {
  admin:   { bg: "#DBEAFE", text: "#1E40AF" },
  lead:    { bg: "#E0E7FF", text: "#3730A3" },
  pm:      { bg: "#FEF3C7", text: "#92400E" },
  product: { bg: "#FEF3C7", text: "#92400E" },
  qa:      { bg: "#D1FAE5", text: "#065F46" },
  dev:     { bg: "#F3F4F6", text: "#374151" },
  member:  { bg: "#F3F4F6", text: "#374151" },
};

export default function TopBar({
  user, pageTitle, subtitle,
  unreadCount = 0, onInbox, canCreate, onQuickCreate,
}) {
  const roleKey = user?.role?.toLowerCase() || "member";
  const colors = roleBadgeColors[roleKey] || roleBadgeColors.member;

  return (
    <header
      className="sticky top-0 z-20 flex items-center justify-between bg-white px-6"
      style={{ height: 56, borderBottom: "1px solid #E5E5E5" }}
    >
      {/* Left: Title + subtitle */}
      <div className="min-w-0">
        <h1 className="text-lg font-semibold text-gray-900 truncate leading-tight">
          {pageTitle}
        </h1>
        {subtitle && (
          <p className="text-xs text-gray-400 truncate leading-tight mt-0.5">{subtitle}</p>
        )}
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Quick Create */}
        {canCreate && onQuickCreate && (
          <button
            onClick={onQuickCreate}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
            style={{ background: "var(--ink)", color: "white" }}
          >
            <Plus size={14} />
            <span className="hidden sm:inline">New Task</span>
          </button>
        )}

        {/* Notification Bell */}
        {onInbox && (
          <button
            onClick={onInbox}
            className="relative p-2 rounded-lg transition-colors hover:bg-gray-100"
            style={{ color: "var(--ink-2)" }}
            title="Inbox"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span
                className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center"
              >
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>
        )}

        {/* User info */}
        <div className="flex items-center gap-2 ml-1 pl-3 border-l border-gray-200">
          <span className="text-sm font-medium text-gray-700 hidden sm:inline">
            {user?.name || "User"}
          </span>
          <span
            className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
            style={{ backgroundColor: colors.bg, color: colors.text }}
          >
            {user?.role || "member"}
          </span>
        </div>
      </div>
    </header>
  );
}

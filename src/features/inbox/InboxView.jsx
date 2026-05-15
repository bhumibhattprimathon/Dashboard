import React, { useState, useMemo } from "react";
import {
  Check, Inbox, ListTodo, AtSign, ChevronRight,
} from "lucide-react";

const InboxView = ({ notifications, currentUser, allUsers, onMarkRead, onMarkAllRead, onOpenTask }) => {
  const [filter, setFilter] = useState("all"); // "all" | "unread" | "task_assigned" | "dsm_mention"

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (filter === "unread") return !n.isRead;
      if (filter === "task_assigned") return n.type === "task_assigned";
      if (filter === "dsm_mention") return n.type === "dsm_mention";
      return true;
    });
  }, [notifications, filter]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const timeAgo = (iso) => {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  };

  const senderName = (email) => {
    const u = allUsers.find((x) => x.email === email);
    return u?.name || email;
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl tracking-tight" style={{ color: "var(--ink)" }}>
            <em className="italic font-normal">Inbox</em>
          </h1>
          <p className="text-[12.5px] mt-1" style={{ color: "var(--muted)" }}>
            {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"} &middot; {notifications.length} total
          </p>
        </div>
        {unreadCount > 0 && (
          <button onClick={onMarkAllRead}
            className="px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[var(--surface-2)] transition"
            style={{ borderColor: "var(--line-2)", color: "var(--ink-2)", background: "var(--surface)" }}>
            <Check size={13} /> Mark all read
          </button>
        )}
      </div>

      {/* Filter tabs */}
      <div className="inline-flex rounded-lg border p-0.5" style={{ borderColor: "var(--line-2)", background: "var(--surface)" }}>
        {[
          { id: "all", label: "All" },
          { id: "unread", label: "Unread" },
          { id: "task_assigned", label: "Tasks" },
          { id: "dsm_mention", label: "DSM Tags" },
        ].map((f) => (
          <button key={f.id} onClick={() => setFilter(f.id)}
            className="px-2.5 py-1 rounded-md text-[11px] font-medium transition"
            style={{ background: filter === f.id ? "var(--ink)" : "transparent", color: filter === f.id ? "white" : "var(--ink-2)" }}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Notification list */}
      {filtered.length === 0 ? (
        <div className="text-center py-16" style={{ color: "var(--muted)" }}>
          <Inbox size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm font-medium">
            {filter === "unread" ? "No unread notifications" : filter === "all" ? "No notifications yet" : "No notifications of this type"}
          </p>
          <p className="text-xs mt-1">Notifications appear when tasks are assigned to you or you&apos;re tagged in DSM notes.</p>
        </div>
      ) : (
        <div className="space-y-1.5">
          {filtered.map((n) => {
            const isTask = n.type === "task_assigned";
            const isDsm = n.type === "dsm_mention";
            return (
              <div key={n.id}
                onClick={() => {
                  if (!n.isRead) onMarkRead(n.id);
                  if (isTask && n.metadata?.taskId && onOpenTask) onOpenTask(n.metadata.taskId);
                }}
                className="flex items-start gap-3 px-4 py-3 rounded-xl border cursor-pointer hover:shadow-sm transition"
                style={{
                  background: n.isRead ? "var(--surface)" : "var(--accent-soft)",
                  borderColor: n.isRead ? "var(--line)" : "var(--accent)",
                  borderWidth: n.isRead ? 1 : "1.5px",
                }}>
                {/* Icon */}
                <div className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-0.5"
                  style={{
                    background: isTask ? "#DBEAFE" : isDsm ? "#FEF3C7" : "var(--surface-2)",
                    color: isTask ? "#1E40AF" : isDsm ? "#92400E" : "var(--muted)",
                  }}>
                  {isTask ? <ListTodo size={15} /> : <AtSign size={15} />}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-semibold" style={{ color: "var(--ink)" }}>{n.title}</span>
                    {!n.isRead && (
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: "var(--accent)" }} />
                    )}
                  </div>
                  <p className="text-[12px] mt-0.5 leading-relaxed" style={{ color: "var(--ink-2)" }}>
                    {n.message}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full"
                      style={{
                        background: isTask ? "#DBEAFE" : "#FEF3C7",
                        color: isTask ? "#1E40AF" : "#92400E",
                      }}>
                      {isTask ? "Task" : "DSM Tag"}
                    </span>
                    <span className="text-[10px]" style={{ color: "var(--muted)" }}>
                      from {senderName(n.createdBy)}
                    </span>
                    <span className="text-[10px]" style={{ color: "var(--muted)" }}>
                      &middot; {timeAgo(n.createdAt)}
                    </span>
                  </div>
                </div>

                {/* Arrow for task notifications */}
                {isTask && (
                  <ChevronRight size={16} className="shrink-0 mt-2" style={{ color: "var(--muted)" }} />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default InboxView;

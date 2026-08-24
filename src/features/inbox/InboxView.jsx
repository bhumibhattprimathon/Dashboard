import React, { useState, useMemo } from "react";
import {
  Check, Inbox, ListTodo, AlertTriangle, MessageSquare,
  ShieldCheck, ChevronDown, ChevronUp, Bell, Circle,
  ExternalLink,
} from "lucide-react";

const TYPE_META = {
  task_assigned:  { icon: ListTodo,       label: "Task",       color: "#2563EB" },
  blocker:        { icon: AlertTriangle,  label: "Blocker",    color: "#DC2626" },
  escalation:     { icon: AlertTriangle,  label: "Escalated",  color: "#D97706" },
  qa_signoff:     { icon: ShieldCheck,    label: "Sign Off",   color: "#7C3AED" },
  pm_verified:    { icon: Check,          label: "Verified",   color: "#059669" },
  task_done:      { icon: Check,          label: "Done",       color: "#059669" },
  query:          { icon: MessageSquare,  label: "Query",      color: "#D97706" },
  query_answered: { icon: MessageSquare,  label: "Answered",   color: "#2563EB" },
};

const InboxView = ({ notifications, onMarkRead, onMarkAllRead, onOpenTask }) => {
  const [filter, setFilter] = useState("all");
  const [expandedId, setExpandedId] = useState(null);

  const filtered = useMemo(() => {
    let list = notifications;
    if (filter === "unread") list = list.filter((n) => !n.isRead);
    if (filter === "tasks") list = list.filter((n) => ["task_assigned", "blocker", "qa_signoff", "task_done", "reopened", "sla_breach"].includes(n.type));
    if (filter === "queries") list = list.filter((n) => ["query", "query_answered"].includes(n.type));
    return list;
  }, [notifications, filter]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const timeAgo = (iso) => {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "now";
    if (mins < 60) return `${mins}m`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h`;
    const days = Math.floor(hrs / 24);
    if (days < 30) return `${days}d`;
    return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  };

  const fullTime = (iso) => {
    return new Date(iso).toLocaleString("en-GB", {
      weekday: "short", day: "numeric", month: "short",
      hour: "2-digit", minute: "2-digit",
    });
  };

  const toggleExpand = (n) => {
    if (!n.isRead) onMarkRead(n.id);
    setExpandedId(expandedId === n.id ? null : n.id);
  };

  const filters = [
    { id: "all", label: "All", count: notifications.length },
    { id: "unread", label: "Unread", count: unreadCount },
    { id: "tasks", label: "Tasks" },
    { id: "queries", label: "Queries" },
  ];

  return (
    <div className="space-y-0">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-xl font-semibold tracking-tight" style={{ color: "var(--ink)" }}>Inbox</h1>
          <p className="text-[12px] mt-0.5" style={{ color: "var(--muted)" }}>
            {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"} &middot; {notifications.length} total
          </p>
        </div>
        {unreadCount > 0 && (
          <button onClick={onMarkAllRead}
            className="px-3 py-1.5 border text-[12px] font-medium inline-flex items-center gap-1.5 hover:bg-[var(--surface-2)] transition"
            style={{ borderColor: "var(--line)", color: "var(--ink-2)", background: "var(--surface)" }}>
            <Check size={12} /> Mark all read
          </button>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-0 border-b mb-0" style={{ borderColor: "var(--line)" }}>
        {filters.map((f) => (
          <button key={f.id} onClick={() => setFilter(f.id)}
            className="px-3 py-2 text-[12px] font-medium relative transition"
            style={{
              color: filter === f.id ? "var(--ink)" : "var(--muted)",
              borderBottom: filter === f.id ? "2px solid var(--ink)" : "2px solid transparent",
              marginBottom: "-1px",
            }}>
            {f.label}
            {f.count > 0 && (
              <span className="ml-1.5 text-[10px] font-mono px-1 py-0.5"
                style={{ background: filter === f.id ? "var(--ink)" : "var(--surface-2)", color: filter === f.id ? "white" : "var(--muted)" }}>
                {f.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Notification list */}
      {filtered.length === 0 ? (
        <div className="text-center py-20" style={{ color: "var(--muted)" }}>
          <Inbox size={32} className="mx-auto mb-3 opacity-20" />
          <p className="text-[13px] font-medium">
            {filter === "unread" ? "No unread notifications" : "Nothing here yet"}
          </p>
        </div>
      ) : (
        <div className="border-x" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
          {filtered.map((n, i) => {
            const meta = TYPE_META[n.type] || { icon: Bell, label: n.type, color: "#999" };
            const Icon = meta.icon;
            const hasTask = n.metadata?.taskId;
            const isExpanded = expandedId === n.id;

            return (
              <div key={n.id}
                className="border-b"
                style={{ borderColor: "var(--line)" }}
              >
                {/* Row */}
                <button
                  onClick={() => toggleExpand(n)}
                  className="w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-[var(--surface-2)] transition"
                  style={{ background: n.isRead ? "var(--surface)" : "var(--surface-2)" }}
                >
                  {/* Unread dot */}
                  <div className="w-2 shrink-0 flex justify-center">
                    {!n.isRead && <Circle size={7} fill={meta.color} stroke="none" />}
                  </div>

                  {/* Icon */}
                  <Icon size={15} className="shrink-0" style={{ color: meta.color }} />

                  {/* Content */}
                  <div className="flex-1 min-w-0 flex items-center gap-3">
                    <span className={`text-[13px] truncate ${n.isRead ? "font-normal" : "font-semibold"}`}
                      style={{ color: "var(--ink)" }}>
                      {n.title}
                    </span>
                    <span className="text-[12px] truncate hidden sm:block" style={{ color: "var(--muted)" }}>
                      {n.message}
                    </span>
                  </div>

                  {/* Type label */}
                  <span className="shrink-0 text-[10px] font-medium px-1.5 py-0.5 hidden sm:inline-block"
                    style={{ background: `${meta.color}12`, color: meta.color }}>
                    {meta.label}
                  </span>

                  {/* Time */}
                  <span className="shrink-0 text-[11px] font-mono w-8 text-right" style={{ color: "var(--muted)" }}>
                    {timeAgo(n.createdAt)}
                  </span>

                  {/* Expand arrow */}
                  {isExpanded
                    ? <ChevronUp size={14} className="shrink-0" style={{ color: "var(--muted)" }} />
                    : <ChevronDown size={14} className="shrink-0" style={{ color: "var(--muted)" }} />
                  }
                </button>

                {/* Expanded detail */}
                {isExpanded && (
                  <div className="px-4 py-4 border-t" style={{ borderColor: "var(--line)", background: "var(--surface-2)" }}>
                    <div className="ml-[38px] space-y-3">
                      {/* Full message */}
                      <div>
                        <div className="text-[11px] font-medium uppercase tracking-wider mb-1" style={{ color: "var(--muted)" }}>Message</div>
                        <p className="text-[13px] leading-relaxed" style={{ color: "var(--ink)" }}>
                          {n.message || "No additional details."}
                        </p>
                      </div>

                      {/* Metadata */}
                      <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-[12px]" style={{ color: "var(--ink-2)" }}>
                        <span>
                          <span style={{ color: "var(--muted)" }}>Type:</span>{" "}
                          <span className="font-medium" style={{ color: meta.color }}>{meta.label}</span>
                        </span>
                        <span>
                          <span style={{ color: "var(--muted)" }}>Time:</span>{" "}
                          {fullTime(n.createdAt)}
                        </span>
                        <span>
                          <span style={{ color: "var(--muted)" }}>Status:</span>{" "}
                          {n.isRead ? "Read" : "Unread"}
                        </span>
                      </div>

                      {/* Action */}
                      {hasTask && (
                        <button
                          onClick={(e) => { e.stopPropagation(); onOpenTask(n.metadata.taskId); }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-white hover:opacity-90 transition"
                          style={{ background: "var(--ink)" }}
                        >
                          Open task <ExternalLink size={11} />
                        </button>
                      )}
                    </div>
                  </div>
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

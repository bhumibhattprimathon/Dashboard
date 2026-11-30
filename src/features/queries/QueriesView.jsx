import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  Plus, X, Send, ChevronDown, ChevronUp,
  MoreHorizontal, MessageSquare, CheckCircle2,
} from "lucide-react";
import Avatar from "../../components/ui/Avatar";
import { timeAgo } from "../../constants/statusColors";

const STATUS_DOT = { open: "#D97706", answered: "#2563EB", closed: "#059669" };

const TABS = [
  { key: "all", label: "All" },
  { key: "open", label: "Open" },
  { key: "answered", label: "Answered" },
  { key: "closed", label: "Closed" },
  { key: "my", label: "My Queries" },
  { key: "assigned", label: "Assigned to Me" },
];

/* ─── Action menu (three-dot dropdown) ─── */
const ActionMenu = ({ query, currentUser, onAnswer, onClose, onToggle }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const items = [];
  items.push({ label: "View Details", action: () => { onToggle(); setOpen(false); } });
  if (query.toUserId === currentUser.id && query.status === "open") {
    items.push({ label: "Answer", action: () => { onAnswer(); setOpen(false); } });
  }
  if (query.fromUserId === currentUser.id && query.status === "answered") {
    items.push({ label: "Mark as Closed", action: () => { onClose(); setOpen(false); } });
  }

  return (
    <div ref={ref} className="relative" style={{ zIndex: open ? 20 : 1 }}>
      <button
        onClick={(e) => { e.stopPropagation(); setOpen(v => !v); }}
        className="p-1 rounded-md transition-colors"
        style={{ color: "var(--muted)" }}
        onMouseEnter={(e) => { e.currentTarget.style.background = "var(--surface-2)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
      >
        <MoreHorizontal size={15} />
      </button>
      {open && (
        <div
          className="absolute right-0 top-full mt-1 rounded-lg border py-1 min-w-[150px] shadow-lg"
          style={{ background: "var(--surface)", borderColor: "var(--line)", zIndex: 50 }}
        >
          {items.map((item, i) => (
            <button
              key={i}
              onClick={(e) => { e.stopPropagation(); item.action(); }}
              className="w-full text-left px-3 py-1.5 text-xs transition-colors"
              style={{ color: "var(--ink)" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "var(--surface-2)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

/* ─── Inline new-query form ─── */
const NewQueryForm = ({ users, currentUser, onSubmit, onCancel }) => {
  const [form, setForm] = useState({ title: "", message: "", toUserId: "" });
  const titleRef = useRef(null);

  useEffect(() => { titleRef.current?.focus(); }, []);

  const handleSubmit = () => {
    if (!form.title.trim() || !form.message.trim() || !form.toUserId) return;
    onSubmit({ title: form.title, message: form.message, toUserId: form.toUserId, taskId: null });
    setForm({ title: "", message: "", toUserId: "" });
  };

  return (
    <div
      className="border-b overflow-hidden"
      style={{
        borderColor: "var(--line)",
        background: "var(--surface-2)",
        animation: "slideDown 200ms ease-out",
      }}
    >
      <div className="px-4 py-3 space-y-2.5">
        <input
          ref={titleRef}
          placeholder="Query title"
          value={form.title}
          onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))}
          className="w-full rounded-md border px-3 py-2 text-sm outline-none transition-colors"
          style={{
            borderColor: "var(--line)",
            background: "var(--surface)",
            color: "var(--ink)",
          }}
          onFocus={(e) => { e.target.style.borderColor = "var(--accent, #2563EB)"; }}
          onBlur={(e) => { e.target.style.borderColor = "var(--line)"; }}
        />
        <textarea
          placeholder="Describe your query..."
          rows={3}
          value={form.message}
          onChange={(e) => setForm(f => ({ ...f, message: e.target.value }))}
          className="w-full rounded-md border px-3 py-2 text-sm outline-none resize-none transition-colors"
          style={{
            borderColor: "var(--line)",
            background: "var(--surface)",
            color: "var(--ink)",
          }}
          onFocus={(e) => { e.target.style.borderColor = "var(--accent, #2563EB)"; }}
          onBlur={(e) => { e.target.style.borderColor = "var(--line)"; }}
        />
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-2 text-xs" style={{ color: "var(--muted)" }}>
            <span className="font-medium" style={{ color: "var(--ink)" }}>To:</span>
            <select
              value={form.toUserId}
              onChange={(e) => setForm(f => ({ ...f, toUserId: e.target.value }))}
              className="rounded-md border px-2.5 py-1.5 text-xs outline-none"
              style={{
                borderColor: "var(--line)",
                background: "var(--surface)",
                color: "var(--ink)",
                minWidth: 140,
              }}
            >
              <option value="">Select user...</option>
              {users.filter(u => u.id !== currentUser.id).map(u => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={onCancel}
              className="px-3 py-1.5 rounded-md text-xs font-medium transition-colors"
              style={{ color: "var(--muted)" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "var(--surface)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!form.title.trim() || !form.message.trim() || !form.toUserId}
              className="px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-opacity"
              style={{
                background: "var(--ink)",
                color: "white",
                opacity: (!form.title.trim() || !form.message.trim() || !form.toUserId) ? 0.4 : 1,
              }}
            >
              <Send size={12} /> Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─── Main view ─── */
const QueriesView = ({
  currentUser, users, queries, onCreateQuery, onAnswerQuery, onCloseQuery,
}) => {
  const [activeTab, setActiveTab] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [answeringId, setAnsweringId] = useState(null);
  const [answerText, setAnswerText] = useState("");

  const counts = useMemo(() => ({
    all: queries.length,
    open: queries.filter(q => q.status === "open").length,
    answered: queries.filter(q => q.status === "answered").length,
    closed: queries.filter(q => q.status === "closed").length,
    my: queries.filter(q => q.fromUserId === currentUser.id).length,
    assigned: queries.filter(q => q.toUserId === currentUser.id).length,
  }), [queries, currentUser.id]);

  const filtered = useMemo(() => {
    switch (activeTab) {
      case "open": return queries.filter(q => q.status === "open");
      case "answered": return queries.filter(q => q.status === "answered");
      case "closed": return queries.filter(q => q.status === "closed");
      case "my": return queries.filter(q => q.fromUserId === currentUser.id);
      case "assigned": return queries.filter(q => q.toUserId === currentUser.id);
      default: return queries;
    }
  }, [queries, activeTab, currentUser.id]);

  const getName = (id) => {
    const u = users.find(u => u.id === id);
    return u ? u.name : "Unknown";
  };

  const handleAnswer = (id) => {
    if (!answerText.trim()) return;
    onAnswerQuery(id, answerText);
    setAnsweringId(null);
    setAnswerText("");
  };

  const toggleExpand = (id) => {
    if (expandedId === id) {
      setExpandedId(null);
      setAnsweringId(null);
      setAnswerText("");
    } else {
      setExpandedId(id);
      setAnsweringId(null);
      setAnswerText("");
    }
  };

  const startAnswering = (id) => {
    setExpandedId(id);
    setAnsweringId(id);
    setAnswerText("");
  };

  return (
    <div className="space-y-0">
      {/* Slide-down animation */}
      <style>{`
        @keyframes slideDown {
          from { max-height: 0; opacity: 0; padding-top: 0; padding-bottom: 0; }
          to   { max-height: 400px; opacity: 1; }
        }
      `}</style>

      {/* Header row: filter tabs + new query button */}
      <div
        className="flex items-center justify-between gap-3 pb-3"
        style={{ borderBottom: "1px solid var(--line)" }}
      >
        {/* Filter pills */}
        <div className="flex items-center gap-1 overflow-x-auto min-w-0 -my-1 py-1">
          {TABS.map(({ key, label }) => {
            const isActive = activeTab === key;
            const count = counts[key];
            return (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-all shrink-0"
                style={isActive ? {
                  background: "var(--ink)",
                  color: "white",
                } : {
                  color: "var(--muted)",
                  background: "transparent",
                }}
                onMouseEnter={(e) => {
                  if (!isActive) e.currentTarget.style.background = "var(--surface-2)";
                }}
                onMouseLeave={(e) => {
                  if (!isActive) e.currentTarget.style.background = "transparent";
                }}
              >
                {label}
                {count > 0 && (
                  <span
                    className="text-[10px] rounded-full px-1.5 min-w-[18px] text-center leading-[16px]"
                    style={isActive ? {
                      background: "rgba(255,255,255,0.2)",
                      color: "white",
                    } : {
                      background: "var(--surface-2)",
                      color: "var(--muted)",
                    }}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* New query button */}
        <button
          onClick={() => setShowForm(v => !v)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-opacity shrink-0"
          style={{ background: "var(--ink)", color: "white" }}
        >
          {showForm ? <><X size={13} /> Cancel</> : <><Plus size={13} /> New Query</>}
        </button>
      </div>

      {/* Inline new-query form */}
      {showForm && (
        <NewQueryForm
          users={users}
          currentUser={currentUser}
          onSubmit={(data) => {
            onCreateQuery(data);
            setShowForm(false);
          }}
          onCancel={() => setShowForm(false)}
        />
      )}

      {/* Query list */}
      <div>
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16">
            <MessageSquare size={28} style={{ color: "var(--muted)", opacity: 0.4 }} />
            <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>
              No queries found
            </p>
          </div>
        )}

        {filtered.map((q) => {
          const isExpanded = expandedId === q.id;
          const isAnswering = answeringId === q.id;
          const dotColor = STATUS_DOT[q.status] || STATUS_DOT.open;
          const isOpen = q.status === "open";
          const fromName = getName(q.fromUserId);
          const toName = getName(q.toUserId);

          return (
            <div key={q.id}>
              {/* Row */}
              <div
                className="flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors"
                style={{
                  borderBottom: isExpanded ? "none" : "1px solid var(--line)",
                  background: isExpanded ? "var(--surface-2)" : "transparent",
                }}
                onClick={() => toggleExpand(q.id)}
                onMouseEnter={(e) => {
                  if (!isExpanded) e.currentTarget.style.background = "var(--surface-2)";
                }}
                onMouseLeave={(e) => {
                  if (!isExpanded) e.currentTarget.style.background = "transparent";
                }}
              >
                {/* Status dot */}
                <span
                  className="shrink-0 rounded-full"
                  style={{
                    width: 8, height: 8,
                    background: dotColor,
                    boxShadow: `0 0 0 2px ${dotColor}22`,
                  }}
                />

                {/* Title */}
                <span
                  className="text-[13px] truncate min-w-0 flex-1"
                  style={{
                    color: "var(--ink)",
                    fontWeight: isOpen ? 600 : 400,
                  }}
                >
                  {q.title}
                </span>

                {/* From -> To (hidden on very small screens) */}
                <div className="hidden sm:flex items-center gap-1 shrink-0 text-[11px]" style={{ color: "var(--muted)" }}>
                  <Avatar name={fromName} size={16} />
                  <span className="max-w-[60px] truncate">{fromName.split(" ")[0]}</span>
                  <span style={{ color: "var(--muted)", opacity: 0.5 }}>&rarr;</span>
                  <Avatar name={toName} size={16} />
                  <span className="max-w-[60px] truncate">{toName.split(" ")[0]}</span>
                </div>

                {/* Time */}
                <span
                  className="shrink-0 text-[11px] tabular-nums"
                  style={{ color: "var(--muted)", minWidth: 48, textAlign: "right" }}
                >
                  {timeAgo(q.createdAt)}
                </span>

                {/* Expand chevron */}
                <span style={{ color: "var(--muted)" }}>
                  {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </span>

                {/* Actions menu */}
                <ActionMenu
                  query={q}
                  currentUser={currentUser}
                  onAnswer={() => startAnswering(q.id)}
                  onClose={() => onCloseQuery(q.id)}
                  onToggle={() => toggleExpand(q.id)}
                />
              </div>

              {/* Expanded detail panel */}
              {isExpanded && (
                <div
                  className="px-4 pb-4 pt-2 space-y-3"
                  style={{
                    background: "var(--surface-2)",
                    borderBottom: "1px solid var(--line)",
                  }}
                >
                  {/* From / To on mobile */}
                  <div className="flex sm:hidden items-center gap-1.5 text-[11px]" style={{ color: "var(--muted)" }}>
                    <Avatar name={fromName} size={16} />
                    <span>{fromName}</span>
                    <span style={{ opacity: 0.5 }}>&rarr;</span>
                    <Avatar name={toName} size={16} />
                    <span>{toName}</span>
                  </div>

                  {/* Full message */}
                  <div
                    className="text-[13px] leading-relaxed whitespace-pre-wrap"
                    style={{ color: "var(--ink)" }}
                  >
                    {q.message}
                  </div>

                  {/* Answer block (if answered or closed) */}
                  {q.answer && (q.status === "answered" || q.status === "closed") && (
                    <div
                      className="rounded-md px-3 py-2.5 text-[13px] leading-relaxed"
                      style={{
                        background: "#EFF6FF",
                        border: "1px solid #BFDBFE",
                        borderLeft: "3px solid #2563EB",
                      }}
                    >
                      <div className="flex items-center gap-1.5 mb-1">
                        <Avatar name={getName(q.answeredBy || q.toUserId)} size={16} />
                        <span className="text-[11px] font-medium" style={{ color: "#1E40AF" }}>
                          {getName(q.answeredBy || q.toUserId)}
                        </span>
                        {q.answeredAt && (
                          <span className="text-[10px]" style={{ color: "var(--muted)" }}>
                            &middot; {timeAgo(q.answeredAt)}
                          </span>
                        )}
                      </div>
                      <span style={{ color: "var(--ink)" }}>{q.answer}</span>
                    </div>
                  )}

                  {/* Inline answer form */}
                  {q.toUserId === currentUser.id && q.status === "open" && (
                    isAnswering ? (
                      <div className="space-y-2">
                        <textarea
                          rows={3}
                          placeholder="Write your answer..."
                          autoFocus
                          value={answerText}
                          onChange={(e) => setAnswerText(e.target.value)}
                          className="w-full rounded-md border px-3 py-2 text-sm outline-none resize-none transition-colors"
                          style={{
                            borderColor: "var(--line)",
                            background: "var(--surface)",
                            color: "var(--ink)",
                          }}
                          onFocus={(e) => { e.target.style.borderColor = "var(--accent, #2563EB)"; }}
                          onBlur={(e) => { e.target.style.borderColor = "var(--line)"; }}
                          onClick={(e) => e.stopPropagation()}
                        />
                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => { e.stopPropagation(); handleAnswer(q.id); }}
                            disabled={!answerText.trim()}
                            className="px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-opacity"
                            style={{
                              background: "var(--ink)",
                              color: "white",
                              opacity: !answerText.trim() ? 0.4 : 1,
                            }}
                          >
                            <Send size={12} /> Send Answer
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setAnsweringId(null);
                              setAnswerText("");
                            }}
                            className="px-3 py-1.5 rounded-md text-xs"
                            style={{ color: "var(--muted)" }}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={(e) => { e.stopPropagation(); startAnswering(q.id); }}
                        className="px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                        style={{
                          background: "var(--ink)",
                          color: "white",
                        }}
                      >
                        <MessageSquare size={12} /> Answer this query
                      </button>
                    )
                  )}

                  {/* Close button */}
                  {q.fromUserId === currentUser.id && q.status === "answered" && (
                    <button
                      onClick={(e) => { e.stopPropagation(); onCloseQuery(q.id); }}
                      className="px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                      style={{ background: "#059669", color: "white" }}
                    >
                      <CheckCircle2 size={12} /> Close Query
                    </button>
                  )}

                  {/* Resolved badge */}
                  {q.status === "closed" && (
                    <span
                      className="inline-flex items-center gap-1.5 text-xs font-medium"
                      style={{ color: "#059669" }}
                    >
                      <CheckCircle2 size={13} /> Resolved
                      {q.closedAt && (
                        <span className="font-normal" style={{ color: "var(--muted)" }}>
                          &middot; {timeAgo(q.closedAt)}
                        </span>
                      )}
                    </span>
                  )}

                  {/* Metadata */}
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] pt-1" style={{ color: "var(--muted)" }}>
                    <span>Created {new Date(q.createdAt).toLocaleString("en-GB", {
                      day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
                    })}</span>
                    {q.answeredAt && (
                      <span>Answered {new Date(q.answeredAt).toLocaleString("en-GB", {
                        day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
                      })}</span>
                    )}
                    {q.closedAt && (
                      <span>Closed {new Date(q.closedAt).toLocaleString("en-GB", {
                        day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
                      })}</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default QueriesView;

import React, { useState, useMemo } from "react";
import { MessageSquare, Send, CheckCircle, HelpCircle, X, Plus } from "lucide-react";
import Avatar from "../../components/ui/Avatar";

const timeAgo = (iso) => {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
};

const statusStyle = { open: "var(--warning)", answered: "var(--accent)", closed: "var(--success)" };
const statusLabel = { open: "Open", answered: "Answered", closed: "Closed" };
const TABS = ["All", "My Queries", "Assigned to Me", "Open", "Answered", "Closed"];

const QueriesView = ({ currentUser, users, queries, onCreateQuery, onAnswerQuery, onCloseQuery }) => {
  const [tab, setTab] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", message: "", toUserId: "", taskId: "" });
  const [answeringId, setAnsweringId] = useState(null);
  const [answerText, setAnswerText] = useState("");

  const counts = useMemo(() => ({
    open: queries.filter(q => q.status === "open").length,
    answered: queries.filter(q => q.status === "answered").length,
    closed: queries.filter(q => q.status === "closed").length,
  }), [queries]);

  const myAsked = queries.filter(q => q.fromUserId === currentUser.id).length;
  const myReceived = queries.filter(q => q.toUserId === currentUser.id).length;
  const avgResponse = useMemo(() => {
    const answered = queries.filter(q => q.answeredAt && q.createdAt);
    if (!answered.length) return "—";
    const avg = answered.reduce((s, q) => s + (new Date(q.answeredAt) - new Date(q.createdAt)), 0) / answered.length;
    const hrs = Math.round(avg / 3600000);
    return hrs < 1 ? "<1h" : `${hrs}h`;
  }, [queries]);

  const filtered = useMemo(() => {
    switch (tab) {
      case "My Queries": return queries.filter(q => q.fromUserId === currentUser.id);
      case "Assigned to Me": return queries.filter(q => q.toUserId === currentUser.id);
      case "Open": return queries.filter(q => q.status === "open");
      case "Answered": return queries.filter(q => q.status === "answered");
      case "Closed": return queries.filter(q => q.status === "closed");
      default: return queries;
    }
  }, [queries, tab, currentUser.id]);

  const getName = (id) => users.find(u => u.id === id)?.name || "Unknown";

  const handleSubmitQuery = () => {
    if (!form.title.trim() || !form.message.trim() || !form.toUserId) return;
    onCreateQuery({ title: form.title, message: form.message, fromUserId: currentUser.id, toUserId: form.toUserId, taskId: form.taskId || null });
    setForm({ title: "", message: "", toUserId: "", taskId: "" });
    setShowForm(false);
  };

  const handleAnswer = (id) => {
    if (!answerText.trim()) return;
    onAnswerQuery(id, answerText);
    setAnsweringId(null);
    setAnswerText("");
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h1 className="font-display text-2xl sm:text-4xl tracking-tight" style={{ color: "var(--ink)" }}>
            <em className="italic font-normal">Queries</em>
          </h1>
          <p className="text-[12px] mt-0.5" style={{ color: "var(--muted)" }}>
            {counts.open} open · {counts.answered} answered · {counts.closed} closed
          </p>
        </div>
        <button onClick={() => setShowForm(v => !v)}
          className="px-3 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition shrink-0"
          style={{ background: "var(--ink)", color: "white" }}>
          {showForm ? <><X size={13} /> Cancel</> : <><Plus size={13} /> New</>}
        </button>
      </div>

      {/* Stats bar — responsive grid */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { icon: <Send size={14} />, val: myAsked, label: "Asked" },
          { icon: <HelpCircle size={14} />, val: myReceived, label: "Received" },
          { icon: <MessageSquare size={14} />, val: avgResponse, label: "Avg Resp." },
        ].map((s, i) => (
          <div key={i} className="rounded-lg border px-2.5 sm:px-3 py-2"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <div className="flex items-center gap-1.5 sm:gap-2.5">
              <span className="hidden sm:block" style={{ color: "var(--accent)" }}>{s.icon}</span>
              <div className="min-w-0">
                <div className="text-sm font-semibold" style={{ color: "var(--ink)" }}>{s.val}</div>
                <div className="text-[10px] sm:text-[11px] truncate" style={{ color: "var(--muted)" }}>{s.label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filter tabs — horizontally scrollable on mobile */}
      <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
        <div className="inline-flex rounded-lg border p-0.5" style={{ borderColor: "var(--line-2)", background: "var(--surface)" }}>
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              className="px-2.5 sm:px-3 py-1 rounded-md text-[11px] sm:text-xs font-medium transition whitespace-nowrap"
              style={tab === t ? { background: "var(--ink)", color: "white" } : { color: "var(--ink-2)" }}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* New Query form */}
      {showForm && (
        <div className="rounded-xl border p-3 sm:p-4 space-y-2.5" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
          <input placeholder="Title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
            style={{ borderColor: "var(--line-2)", background: "var(--surface-2)", color: "var(--ink)" }} />
          <textarea placeholder="Describe your query..." rows={3} value={form.message}
            onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
            className="w-full rounded-lg border px-3 py-2 text-sm outline-none resize-none"
            style={{ borderColor: "var(--line-2)", background: "var(--surface-2)", color: "var(--ink)" }} />
          <select value={form.toUserId} onChange={e => setForm(f => ({ ...f, toUserId: e.target.value }))}
            className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
            style={{ borderColor: "var(--line-2)", background: "var(--surface-2)", color: "var(--ink)" }}>
            <option value="">Ask To...</option>
            {users.filter(u => u.id !== currentUser.id).map(u => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
          <button onClick={handleSubmitQuery}
            className="w-full sm:w-auto px-4 py-2 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5"
            style={{ background: "var(--accent)", color: "white" }}>
            <Send size={13} /> Submit Query
          </button>
        </div>
      )}

      {/* Query Cards */}
      <div className="space-y-2">
        {filtered.length === 0 && (
          <p className="text-center py-8 text-sm" style={{ color: "var(--muted)" }}>No queries found.</p>
        )}
        {filtered.map(q => (
          <div key={q.id} className="rounded-xl border p-3 sm:p-4 space-y-2" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            {/* Header row */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap min-w-0">
                <span className="px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-semibold shrink-0"
                  style={{ background: statusStyle[q.status], color: "white" }}>
                  {statusLabel[q.status]}
                </span>
                <span className="text-[13px] sm:text-sm font-semibold truncate" style={{ color: "var(--ink)" }}>{q.title}</span>
              </div>
              <span className="text-[10px] sm:text-[11px] whitespace-nowrap shrink-0" style={{ color: "var(--muted)" }}>{timeAgo(q.createdAt)}</span>
            </div>

            {/* Message */}
            <p className="text-[12.5px] sm:text-[13px] leading-relaxed" style={{ color: "var(--ink-2)" }}>{q.message}</p>

            {/* From / To — stacked on mobile */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 text-[11px] sm:text-[12px]" style={{ color: "var(--muted)" }}>
              <span className="inline-flex items-center gap-1"><Avatar name={getName(q.fromUserId)} size={18} /> From: {getName(q.fromUserId)}</span>
              <span className="inline-flex items-center gap-1"><Avatar name={getName(q.toUserId)} size={18} /> To: {getName(q.toUserId)}</span>
            </div>

            {/* Answer display */}
            {q.status === "answered" && q.answer && (
              <div className="rounded-lg px-3 py-2 text-[12.5px] sm:text-[13px]" style={{ background: "var(--accent-soft)", color: "var(--ink)" }}>
                <span className="font-medium">Answer:</span> {q.answer}
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center gap-2 pt-1">
              {q.toUserId === currentUser.id && q.status === "open" && (
                answeringId === q.id ? (
                  <div className="flex flex-col sm:flex-row gap-2 w-full">
                    <textarea rows={2} placeholder="Your answer..." value={answerText}
                      onChange={e => setAnswerText(e.target.value)}
                      className="flex-1 rounded-lg border px-3 py-2 text-sm outline-none resize-none"
                      style={{ borderColor: "var(--line-2)", background: "var(--surface-2)", color: "var(--ink)" }} />
                    <div className="flex gap-2">
                      <button onClick={() => handleAnswer(q.id)}
                        className="flex-1 sm:flex-none px-3 py-2 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1"
                        style={{ background: "var(--accent)", color: "white" }}>
                        <Send size={12} /> Send
                      </button>
                      <button onClick={() => { setAnsweringId(null); setAnswerText(""); }}
                        className="px-2 py-2 rounded-lg text-xs" style={{ color: "var(--muted)" }}>
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button onClick={() => setAnsweringId(q.id)}
                    className="px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1 hover:opacity-80 transition"
                    style={{ borderColor: "var(--accent)", color: "var(--accent)" }}>
                    <MessageSquare size={12} /> Answer
                  </button>
                )
              )}
              {q.fromUserId === currentUser.id && q.status === "answered" && (
                <button onClick={() => onCloseQuery(q.id)}
                  className="px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1 hover:opacity-80 transition"
                  style={{ borderColor: "var(--success)", color: "var(--success)" }}>
                  <CheckCircle size={12} /> Close
                </button>
              )}
              {q.status === "closed" && (
                <span className="inline-flex items-center gap-1 text-xs font-medium" style={{ color: "var(--success)" }}>
                  <CheckCircle size={13} /> Resolved
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default QueriesView;

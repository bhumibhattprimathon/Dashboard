import React, { useState, useEffect } from "react";
import { getTaskStates, PRIORITIES, MODULES, TASK_TYPES, getTaskSLA, getUserById, getUsers } from "../../store";
import { X, ExternalLink, Clock, AlertTriangle, ArrowRight, Trash2, Pencil, Check } from "lucide-react";
import ModalShell from "../../components/ui/ModalShell";
import Avatar from "../../components/ui/Avatar";
import ConfirmDeleteModal from "../../components/ui/ConfirmDeleteModal";

const fmtDate = (iso) => iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";
const fmtTime = (iso) => iso ? new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
const labelCls = "text-[10.5px] tracking-widest uppercase font-semibold";
const inputCls = "w-full px-2.5 py-1.5 rounded-lg border text-sm outline-none focus:border-[var(--accent)]";
const inputStyle = { borderColor: "var(--line-2)", color: "var(--ink)", background: "var(--surface-2)" };

const TaskDetailPanel = ({ task, open, onClose, onTransition, onUpdateTask, onDeleteTask, users, currentUser }) => {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [reason, setReason] = useState("");
  const [environment, setEnvironment] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Reset form when task changes
  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || "",
        module: task.module || "Other",
        jiraRaw: (task.jiraKeys || []).join(", "),
        taskType: task.taskType || "Planned",
        priority: task.priority || "p3_medium",
        expectedQaDate: task.expectedQaDate || "",
        assignee: task.assignee || "",
        notes: task.notes || "",
      });
      setEditing(false);
    }
  }, [task?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!task) return null;

  const allStates = getTaskStates();
  const st = allStates[task.state];
  const pri = PRIORITIES[task.priority];
  const sla = getTaskSLA(task);
  const assignee = getUserById(task.assignee);
  const creator = getUserById(task.createdBy);
  const allUsers = getUsers();

  const slaColor = sla.urgency === "critical" ? "#EF4444" : sla.urgency === "warning" ? "#F59E0B" : "#10B981";
  const slaHrs = Math.max(0, Math.floor(sla.remaining / 3600000));
  const slaMins = Math.max(0, Math.floor((sla.remaining % 3600000) / 60000));

  const doTransition = (newState, extra = {}) => {
    onTransition(task.id, newState, extra);
    setReason(""); setEnvironment("");
  };

  const handleSave = () => {
    const jiraKeys = form.jiraRaw.split(",").map((s) => s.trim()).filter(Boolean);
    onUpdateTask(task.id, {
      title: form.title.trim(),
      module: form.module,
      jiraKeys,
      taskType: form.taskType,
      priority: form.priority,
      expectedQaDate: form.expectedQaDate || null,
      assignee: form.assignee || null,
      notes: form.notes,
    });
    setEditing(false);
  };

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const nextStates = st?.next || [];
  const btnPrimary = "px-3 py-1.5 rounded-lg text-xs font-medium text-white inline-flex items-center gap-1.5 hover:brightness-110 transition";
  const btnDanger = "px-3 py-1.5 rounded-lg text-xs font-medium text-white inline-flex items-center gap-1.5 hover:brightness-110 transition";

  return (
    <ModalShell open={open} onClose={onClose} side="right">
      {/* Header */}
      <div className="px-5 py-4 border-b flex items-center justify-between gap-2" style={{ borderColor: "var(--line)" }}>
        <h2 className="font-display text-lg tracking-tight truncate" style={{ color: "var(--ink)" }}>
          {editing ? "Edit Task" : (task.title || task.jiraKeys?.[0] || "Untitled")}
        </h2>
        <div className="flex items-center gap-1 shrink-0">
          {!editing ? (
            <button onClick={() => setEditing(true)} className="p-1.5 rounded hover:bg-[var(--surface-2)]" title="Edit">
              <Pencil size={14} style={{ color: "var(--accent)" }} />
            </button>
          ) : (
            <button onClick={handleSave} className="p-1.5 rounded hover:bg-green-50" title="Save">
              <Check size={14} style={{ color: "#16A34A" }} />
            </button>
          )}
          <button onClick={onClose} className="p-1.5 rounded hover:bg-[var(--surface-2)]"><X size={16} /></button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
        {/* State + Priority badges */}
        <div className="flex items-center gap-2 flex-wrap">
          {st && <span className="px-2.5 py-1 rounded text-[12px] font-semibold" style={{ background: st.bg, color: st.fg }}>{st.label}</span>}
          {pri && <span className="px-2 py-0.5 rounded text-[11px] font-medium" style={{ background: pri.bg, color: pri.fg }}>{pri.label}</span>}
        </div>

        {/* SLA */}
        <div className="rounded-lg border p-3" style={{ borderColor: "var(--line)" }}>
          <div className="flex items-center gap-2 mb-2">
            <Clock size={14} style={{ color: slaColor }} />
            <span className="text-[12px] font-semibold" style={{ color: slaColor }}>
              {sla.breached ? "SLA Breached" : `${slaHrs}h ${slaMins}m remaining`}
            </span>
          </div>
          <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: "var(--surface-2)" }}>
            <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(sla.pct, 100)}%`, background: slaColor }} />
          </div>
        </div>

        {/* Fields — editable or read-only */}
        <div className="space-y-3">
          {/* Title */}
          <div>
            <span className={labelCls} style={{ color: "var(--muted)" }}>Title</span>
            {editing ? (
              <input value={form.title} onChange={set("title")} className={inputCls} style={inputStyle} />
            ) : (
              <p className="text-sm mt-0.5" style={{ color: "var(--ink)" }}>{task.title || "—"}</p>
            )}
          </div>

          {/* Module */}
          <div>
            <span className={labelCls} style={{ color: "var(--muted)" }}>Module</span>
            {editing ? (
              <select value={form.module} onChange={set("module")} className={inputCls} style={inputStyle}>
                {MODULES.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            ) : (
              <p className="text-sm mt-0.5" style={{ color: "var(--ink)" }}>{task.module || "—"}</p>
            )}
          </div>

          {/* Jira Keys */}
          <div>
            <span className={labelCls} style={{ color: "var(--muted)" }}>Jira Keys</span>
            {editing ? (
              <input value={form.jiraRaw} onChange={set("jiraRaw")} placeholder="KEY-123, KEY-456" className={inputCls} style={inputStyle} />
            ) : (
              <div className="flex flex-wrap gap-1.5 mt-0.5">
                {(task.jiraKeys?.length > 0) ? task.jiraKeys.map((k) => (
                  <a key={k} href={`https://prima.atlassian.net/browse/${k}`} target="_blank" rel="noreferrer"
                    className="text-[12px] px-1.5 py-0.5 rounded font-mono inline-flex items-center gap-1 hover:underline"
                    style={{ background: "var(--surface-2)", color: "var(--ink)" }}>
                    {k} <ExternalLink size={10} />
                  </a>
                )) : <span className="text-sm" style={{ color: "var(--muted)" }}>—</span>}
              </div>
            )}
          </div>

          {/* Task Type */}
          <div>
            <span className={labelCls} style={{ color: "var(--muted)" }}>Task Type</span>
            {editing ? (
              <select value={form.taskType} onChange={set("taskType")} className={inputCls} style={inputStyle}>
                {TASK_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            ) : (
              <p className="text-sm mt-0.5" style={{ color: "var(--ink)" }}>{task.taskType || "—"}</p>
            )}
          </div>

          {/* Priority */}
          <div>
            <span className={labelCls} style={{ color: "var(--muted)" }}>Priority</span>
            {editing ? (
              <div className="flex flex-wrap gap-1.5 mt-1">
                {Object.entries(PRIORITIES).map(([key, { label, bg, fg }]) => (
                  <button key={key} type="button" onClick={() => setForm((f) => ({ ...f, priority: key }))}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-medium border transition"
                    style={{
                      background: form.priority === key ? bg : "var(--surface)",
                      color: form.priority === key ? fg : "var(--ink-2)",
                      borderColor: form.priority === key ? fg : "var(--line-2)",
                    }}>
                    {label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="mt-0.5">{pri && <span className="px-2 py-0.5 rounded text-[11px] font-medium" style={{ background: pri.bg, color: pri.fg }}>{pri.label}</span>}</div>
            )}
          </div>

          {/* Expected QA Date */}
          <div>
            <span className={labelCls} style={{ color: "var(--muted)" }}>Expected QA Date</span>
            {editing ? (
              <input type="date" value={form.expectedQaDate} onChange={set("expectedQaDate")} className={inputCls} style={inputStyle} />
            ) : (
              <p className="text-sm mt-0.5" style={{ color: "var(--ink)" }}>{fmtDate(task.expectedQaDate)}</p>
            )}
          </div>

          {/* Assignee */}
          <div>
            <span className={labelCls} style={{ color: "var(--muted)" }}>Assignee</span>
            {editing ? (
              <select value={form.assignee} onChange={set("assignee")} className={inputCls} style={inputStyle}>
                <option value="">-- Unassigned --</option>
                {allUsers.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
              </select>
            ) : (
              assignee ? (
                <span className="inline-flex items-center gap-1.5 mt-0.5">
                  <Avatar name={assignee.name} size={20} />
                  <span className="text-sm" style={{ color: "var(--ink)" }}>{assignee.name}</span>
                </span>
              ) : <p className="text-sm mt-0.5" style={{ color: "var(--muted)" }}>Unassigned</p>
            )}
          </div>

          {/* Environment (if set) */}
          {task.environment && !editing && (
            <div>
              <span className={labelCls} style={{ color: "var(--muted)" }}>Environment</span>
              <span className="text-sm px-2 py-0.5 rounded inline-block mt-0.5" style={{ background: "#EDE9FE", color: "#5B21B6" }}>{task.environment}</span>
            </div>
          )}

          {/* Created By (read-only always) */}
          <div>
            <span className={labelCls} style={{ color: "var(--muted)" }}>Created By</span>
            {creator ? (
              <span className="inline-flex items-center gap-1.5 mt-0.5">
                <Avatar name={creator.name} size={20} />
                <span className="text-sm" style={{ color: "var(--ink)" }}>{creator.name}</span>
              </span>
            ) : <p className="text-sm mt-0.5" style={{ color: "var(--muted)" }}>—</p>}
          </div>

          {/* Notes */}
          <div>
            <span className={labelCls} style={{ color: "var(--muted)" }}>Notes</span>
            {editing ? (
              <textarea rows={4} value={form.notes} onChange={set("notes")}
                className="w-full px-2.5 py-1.5 rounded-lg border text-[13px] outline-none focus:border-[var(--accent)] resize-none"
                style={inputStyle} />
            ) : (
              task.notes ? <p className="mt-1 text-[13px] whitespace-pre-wrap leading-relaxed" style={{ color: "var(--ink-2)" }}>{task.notes}</p>
              : <p className="text-sm mt-0.5" style={{ color: "var(--muted)" }}>—</p>
            )}
          </div>
        </div>

        {/* Save button when editing */}
        {editing && (
          <div className="flex gap-2">
            <button onClick={handleSave}
              className="px-4 py-2 rounded-lg text-xs font-medium text-white hover:brightness-110"
              style={{ background: "var(--accent)" }}>
              Save Changes
            </button>
            <button onClick={() => setEditing(false)}
              className="px-4 py-2 rounded-lg text-xs font-medium border hover:bg-[var(--surface-2)]"
              style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>
              Cancel
            </button>
          </div>
        )}

        {/* State History */}
        {!editing && (
          <div className="pt-2">
            <div className={`${labelCls} mb-3`} style={{ color: "var(--muted)" }}>State History</div>
            <div className="border-l-2 pl-3 space-y-3 ml-1" style={{ borderColor: "var(--line)" }}>
              {(task.stateHistory || []).map((h, i) => {
                const who = getUserById(h.by);
                const s = allStates[h.state];
                return (
                  <div key={i} className="text-[12px]">
                    <div className="flex items-center gap-1.5">
                      <span className="px-1.5 py-0.5 rounded text-[10.5px] font-medium" style={{ background: s?.bg || "#F3F4F6", color: s?.fg || "#374151" }}>{s?.label || h.state}</span>
                      <span style={{ color: "var(--muted)" }}>{fmtTime(h.at)}</span>
                    </div>
                    <div className="mt-0.5" style={{ color: "var(--ink-2)" }}>
                      {who ? who.name : h.by || "System"}
                      {h.blockerReason && <span className="ml-1 italic" style={{ color: "var(--danger)" }}>— {h.blockerReason}</span>}
                      {h.environment && <span className="ml-1 italic">— Env: {h.environment}</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Actions — state transitions */}
        {!editing && (
          <div className="pt-3 border-t space-y-3" style={{ borderColor: "var(--line)" }}>
            <div className={`${labelCls} mb-1`} style={{ color: "var(--muted)" }}>Actions</div>

            {nextStates.includes("blocked") && (
              <div>
                <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2}
                  className="w-full rounded-lg border p-2 text-[13px] outline-none focus:border-[var(--accent)]"
                  style={{ borderColor: !reason.trim() ? "#FCA5A5" : "var(--line-2)", color: "var(--ink)", background: "var(--surface-2)" }}
                  placeholder="Blocker reason (mandatory)…" />
                <p className="text-[10px] mt-1" style={{ color: "#DC2626" }}>* Blocker reason is required to mark as blocked</p>
              </div>
            )}

            {nextStates.includes("qa_signoff") && (
              <div className="space-y-2">
                <label className="text-[11px] font-medium" style={{ color: "var(--muted)" }}>Environment for QA Sign Off</label>
                <select value={environment} onChange={(e) => setEnvironment(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
                  style={{ borderColor: "var(--line-2)", color: "var(--ink)", background: "var(--surface-2)" }}>
                  <option value="">Select environment…</option>
                  <option value="QA">QA</option>
                  <option value="Staging">Staging</option>
                  <option value="Production">Production</option>
                  <option value="Sandbox">Sandbox</option>
                </select>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {nextStates.map((ns) => {
                const nsDef = allStates[ns];
                if (!nsDef) return null;
                const isBlocked = ns === "blocked";
                const isQaSignoff = ns === "qa_signoff";
                const bg = isBlocked ? "#DC2626" : nsDef.fg;
                return (
                  <button key={ns}
                    className={isBlocked ? btnDanger : btnPrimary}
                    style={{ background: bg }}
                    onClick={() => {
                      const extra = {};
                      if (isBlocked) extra.blockerReason = reason;
                      if (isQaSignoff) extra.environment = environment;
                      if (ns === "not_started" && task.state === "not_received") extra.assignee = currentUser?.id;
                      doTransition(ns, extra);
                    }}>
                    {isBlocked ? <AlertTriangle size={13} /> : <ArrowRight size={13} />}
                    {nsDef.label}
                  </button>
                );
              })}
            </div>

            <div className="pt-3 mt-3 border-t" style={{ borderColor: "var(--line)" }}>
              <button className={btnDanger} style={{ background: "#DC2626" }}
                onClick={() => setShowDeleteConfirm(true)}>
                <Trash2 size={13} /> Delete Task
              </button>
            </div>
          </div>
        )}
      </div>

      <ConfirmDeleteModal
        open={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={() => { onDeleteTask(task.id); setShowDeleteConfirm(false); onClose(); }}
        title={`Delete "${task.title || task.jiraKeys?.[0] || "Untitled"}"?`}
        message="This task will be permanently deleted. You cannot retrieve it back. Are you sure?"
      />
    </ModalShell>
  );
};

export default TaskDetailPanel;

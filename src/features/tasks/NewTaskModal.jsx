import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import ModalShell from "../../components/ui/ModalShell";
import { MODULES, PRIORITIES, TASK_TYPES } from "../../store";

const initialState = {
  title: "",
  module: MODULES[0],
  jiraRaw: "",
  taskType: TASK_TYPES[0],
  priority: "p3_medium",
  expectedQaDate: "",
  assignee: "",
  notes: "",
};

const labelClass = "text-[11px] tracking-widest uppercase font-semibold block mb-1";

const inputStyle = {
  borderColor: "var(--line-2)",
  background: "var(--surface)",
  color: "var(--ink)",
};

const NewTaskModal = ({ open, onClose, onCreate, qaMembers, currentUser }) => {
  const [form, setForm] = useState(initialState);

  useEffect(() => {
    if (!open) setForm(initialState);
  }, [open]);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    const jiraKeys = form.jiraRaw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    onCreate({
      title: form.title.trim(),
      module: form.module,
      jiraKeys,
      taskType: form.taskType,
      priority: form.priority,
      expectedQaDate: form.expectedQaDate || null,
      notes: form.notes,
      createdBy: currentUser.id,
      assignee: form.assignee || null,
    });

    onClose();
  };

  return (
    <ModalShell open={open} onClose={onClose} side="right">
      <form onSubmit={handleSubmit} className="flex flex-col h-full">
        {/* Header */}
        <div
          className="px-5 py-4 border-b flex items-center justify-between shrink-0"
          style={{ borderColor: "var(--line)" }}
        >
          <h3 className="font-display text-xl" style={{ color: "var(--ink)" }}>
            Submit Task
          </h3>
          <button type="button" onClick={onClose} className="p-1 rounded hover:bg-[var(--surface-2)]">
            <X size={16} style={{ color: "var(--ink-2)" }} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Title */}
          <div>
            <label className={labelClass} style={{ color: "var(--muted)" }}>
              Title / Summary <span style={{ color: "var(--danger)" }}>*</span>
            </label>
            <input
              required
              value={form.title}
              onChange={set("title")}
              placeholder="Brief description of the task"
              className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
              style={inputStyle}
            />
          </div>

          {/* Module */}
          <div>
            <label className={labelClass} style={{ color: "var(--muted)" }}>Module</label>
            <select
              value={form.module}
              onChange={set("module")}
              className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
              style={inputStyle}
            >
              {MODULES.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          {/* Jira Ticket Keys */}
          <div>
            <label className={labelClass} style={{ color: "var(--muted)" }}>Jira Ticket Keys</label>
            <input
              value={form.jiraRaw}
              onChange={set("jiraRaw")}
              placeholder="KEY-123, KEY-456"
              className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
              style={inputStyle}
            />
          </div>

          {/* Task Type */}
          <div>
            <label className={labelClass} style={{ color: "var(--muted)" }}>Task Type</label>
            <select
              value={form.taskType}
              onChange={set("taskType")}
              className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
              style={inputStyle}
            >
              {TASK_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          {/* Priority */}
          <div>
            <label className={labelClass} style={{ color: "var(--muted)" }}>Priority</label>
            <div className="flex flex-wrap gap-2 mt-0.5">
              {Object.entries(PRIORITIES).map(([key, { label, bg, fg }]) => {
                const active = form.priority === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, priority: key }))}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium border transition"
                    style={{
                      background: active ? bg : "var(--surface)",
                      color: active ? fg : "var(--ink-2)",
                      borderColor: active ? fg : "var(--line-2)",
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Expected QA Date */}
          <div>
            <label className={labelClass} style={{ color: "var(--muted)" }}>Expected QA Date</label>
            <input
              type="date"
              value={form.expectedQaDate}
              onChange={set("expectedQaDate")}
              className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
              style={inputStyle}
            />
          </div>

          {/* Assign QA — only visible for Lead role */}
          {currentUser?.role === "lead" && (
            <div>
              <label className={labelClass} style={{ color: "var(--muted)" }}>Assign QA</label>
              <select
                value={form.assignee}
                onChange={set("assignee")}
                className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
                style={inputStyle}
              >
                <option value="">-- Unassigned --</option>
                {qaMembers.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
          )}
          {(currentUser?.role === "pm" || currentUser?.role === "product") && (
            <p className="text-[11px] px-1" style={{ color: "var(--muted)" }}>
              Task will be auto-assigned to QA Lead for assignment.
            </p>
          )}

          {/* Notes / Dependencies */}
          <div>
            <label className={labelClass} style={{ color: "var(--muted)" }}>Notes / Dependencies</label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={set("notes")}
              placeholder="Any blockers, dependencies, or additional context..."
              className="w-full px-3 py-2 rounded-lg border text-sm outline-none resize-none"
              style={inputStyle}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t shrink-0" style={{ borderColor: "var(--line)" }}>
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg text-sm font-semibold text-white hover:brightness-110 transition"
            style={{ background: "var(--accent)" }}
          >
            Submit Task
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

export default NewTaskModal;

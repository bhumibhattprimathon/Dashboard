import React, { useState, useEffect, useRef } from "react";
import { X, Trash2, ExternalLink, MoreHorizontal, Copy } from "lucide-react";
import StatusPill from "../../components/ui/StatusPill";
import { getStatusColor, getCategoryColor, extractJiraKey, getJiraUrl } from "../../constants/statusColors";

export default function TaskDetailDrawer({ task, settings, users, currentUser, onUpdate, onDelete, onClose }) {
  // Local form state - collects all edits, only saves on "Save Changes"
  const [form, setForm] = useState({});
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const menuRef = useRef(null);

  const qaUsers = (users || []).filter((u) => u.role === "qa" || u.role === "lead");
  const canDelete = currentUser && (currentUser.role === "admin" || currentUser.role === "lead");

  // Reset form when task changes
  useEffect(() => {
    if (task) {
      setForm({
        Task: task.Task || "",
        Category: task.Category || "",
        Jira: task.Jira || "",
        "QA Assignee": task["QA Assignee"] || "",
        "Dev Assignee": task["Dev Assignee"] || "",
        "PM Name": task["PM Name"] || "",
        Status: task.Status || "",
        Week: task.Week || "",
        ETA: task.ETA || "",
        "QA Task Category": task["QA Task Category"] || "",
        "QA Started On": task["QA Started On"] || "",
        Notes: task.Notes || "",
      });
      setDirty(false);
      setSaving(false);
      setConfirmDelete(false);
    }
  }, [task]);

  // Close menu on outside click
  useEffect(() => {
    if (!showMenu) return;
    const h = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setShowMenu(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [showMenu]);

  const set = (key, val) => { setForm((f) => ({ ...f, [key]: val })); setDirty(true); };

  const handleSave = async () => {
    setSaving(true);
    await onUpdate(task.id, form);
    setDirty(false);
    setSaving(false);
  };

  const handleDelete = () => { onDelete(task.id); onClose(); };

  const statusColor = getStatusColor(form.Status || task.Status);
  const catColor = getCategoryColor(form.Category || task.Category);
  const jiraKey = extractJiraKey(form.Jira);
  const jiraUrl = getJiraUrl(form.Jira);

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/15 z-40" onClick={onClose} style={{ animation: "fadeIn 0.15s ease" }} />

      {/* Panel */}
      <div className="fixed right-0 top-0 bottom-0 z-50 flex flex-col bg-white" style={{ width: 480, maxWidth: "95vw", boxShadow: "-4px 0 24px rgba(0,0,0,0.08)", animation: "slideInRight 0.2s ease-out" }}>

        {/* Accent bar */}
        <div style={{ height: 3, background: statusColor.dot, flexShrink: 0 }} />

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-2.5 shrink-0" style={{ borderBottom: "1px solid var(--line)" }}>
          <span className="text-xs font-medium" style={{ color: "var(--muted)" }}>Task Details</span>
          <div className="flex items-center gap-0.5">
            <div className="relative" ref={menuRef}>
              <button onClick={() => setShowMenu(!showMenu)} className="p-1.5 rounded hover:bg-gray-100 transition" style={{ color: "var(--muted)" }}>
                <MoreHorizontal size={15} />
              </button>
              {showMenu && (
                <div className="absolute right-0 top-full mt-1 bg-white rounded-lg shadow-lg border py-1 z-10" style={{ borderColor: "var(--line)", minWidth: 150 }}>
                  <button onClick={() => { navigator.clipboard.writeText(task.Task || ""); setShowMenu(false); }}
                    className="w-full text-left px-3 py-1.5 text-xs hover:bg-gray-50 flex items-center gap-2" style={{ color: "var(--ink-2)" }}>
                    <Copy size={11} /> Copy name
                  </button>
                  {jiraUrl && (
                    <a href={jiraUrl} target="_blank" rel="noopener noreferrer" onClick={() => setShowMenu(false)}
                      className="w-full text-left px-3 py-1.5 text-xs hover:bg-gray-50 flex items-center gap-2 no-underline" style={{ color: "var(--ink-2)", display: "flex" }}>
                      <ExternalLink size={11} /> Open Jira
                    </a>
                  )}
                  {canDelete && (
                    <>
                      <div className="my-0.5" style={{ borderTop: "1px solid var(--line)" }} />
                      {confirmDelete ? (
                        <div className="px-3 py-1.5 flex items-center gap-2">
                          <span className="text-xs" style={{ color: "var(--danger)" }}>Delete?</span>
                          <button onClick={handleDelete} className="text-xs font-medium px-2 py-0.5 rounded bg-red-500 text-white">Yes</button>
                          <button onClick={() => setConfirmDelete(false)} className="text-xs font-medium px-2 py-0.5 rounded bg-gray-100">No</button>
                        </div>
                      ) : (
                        <button onClick={() => setConfirmDelete(true)}
                          className="w-full text-left px-3 py-1.5 text-xs hover:bg-red-50 flex items-center gap-2" style={{ color: "var(--danger)" }}>
                          <Trash2 size={11} /> Delete task
                        </button>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
            <button onClick={onClose} className="p-1.5 rounded hover:bg-gray-100 transition" style={{ color: "var(--muted)" }}>
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {/* Title */}
          <input type="text" value={form.Task} onChange={(e) => set("Task", e.target.value)}
            className="w-full text-lg font-semibold border-0 outline-none mb-1 bg-transparent"
            style={{ color: "var(--ink)", padding: 0 }} placeholder="Task name..." />

          {jiraKey && (
            <div className="mb-4">
              {jiraUrl ? (
                <a href={jiraUrl} target="_blank" rel="noopener noreferrer"
                  className="text-xs font-mono hover:underline inline-flex items-center gap-1" style={{ color: "var(--accent)" }}>
                  {jiraKey} <ExternalLink size={10} className="opacity-50" />
                </a>
              ) : <span className="text-xs font-mono" style={{ color: "var(--accent)" }}>{jiraKey}</span>}
            </div>
          )}

          {/* Properties Grid */}
          <div className="space-y-3 mt-3">
            {/* Status */}
            <div className="drawer-field">
              <label className="drawer-label">Status</label>
              <select value={form.Status} onChange={(e) => set("Status", e.target.value)} className="drawer-select">
                {settings.statuses.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            {/* QA Assignee */}
            <div className="drawer-field">
              <label className="drawer-label">QA Assignee</label>
              <select value={form["QA Assignee"]} onChange={(e) => set("QA Assignee", e.target.value)} className="drawer-select">
                <option value="">Unassigned</option>
                {/* If current value doesn't match any user (e.g. multi-person "Sumit Tomar Bhumi Bhatt"), keep it as an option */}
                {form["QA Assignee"] && !qaUsers.some((u) => u.name === form["QA Assignee"]) && (
                  <option value={form["QA Assignee"]}>{form["QA Assignee"]} (current)</option>
                )}
                {qaUsers.map((u) => <option key={u.id} value={u.name}>{u.name}</option>)}
              </select>
            </div>

            {/* Category */}
            <div className="drawer-field">
              <label className="drawer-label">Category</label>
              <select value={form.Category} onChange={(e) => set("Category", e.target.value)} className="drawer-select">
                <option value="">None</option>
                {settings.categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {/* Jira */}
            <div className="drawer-field">
              <label className="drawer-label">Jira Ticket</label>
              <input type="text" value={form.Jira} onChange={(e) => set("Jira", e.target.value)} className="drawer-input" placeholder="MOB-3501 or full URL" />
            </div>

            <div style={{ borderTop: "1px solid #F1F1F1", margin: "4px 0" }} />

            {/* Row: Week + ETA */}
            <div className="grid grid-cols-2 gap-3">
              <div className="drawer-field">
                <label className="drawer-label">Week</label>
                <input type="text" value={form.Week} onChange={(e) => set("Week", e.target.value)} className="drawer-input" placeholder="e.g. 23 Nov - 27 Nov" />
              </div>
              <div className="drawer-field">
                <label className="drawer-label">ETA</label>
                <input type="text" value={form.ETA} onChange={(e) => set("ETA", e.target.value)} className="drawer-input" placeholder="e.g. 1st round done" />
              </div>
            </div>

            {/* Row: Dev + PM */}
            <div className="grid grid-cols-2 gap-3">
              <div className="drawer-field">
                <label className="drawer-label">Dev Assignee</label>
                <input type="text" value={form["Dev Assignee"]} onChange={(e) => set("Dev Assignee", e.target.value)} className="drawer-input" placeholder="Developer name" />
              </div>
              <div className="drawer-field">
                <label className="drawer-label">PM Name</label>
                <input type="text" value={form["PM Name"]} onChange={(e) => set("PM Name", e.target.value)} className="drawer-input" placeholder="PM name" />
              </div>
            </div>

            {/* Row: QA Category + Started On */}
            <div className="grid grid-cols-2 gap-3">
              <div className="drawer-field">
                <label className="drawer-label">QA Category</label>
                <select value={form["QA Task Category"]} onChange={(e) => set("QA Task Category", e.target.value)} className="drawer-select">
                  <option value="">None</option>
                  <option value="New">New</option>
                  <option value="Spill">Spill</option>
                </select>
              </div>
              <div className="drawer-field">
                <label className="drawer-label">QA Started On</label>
                <input type="date" value={form["QA Started On"]} onChange={(e) => set("QA Started On", e.target.value)} className="drawer-input" />
              </div>
            </div>

            <div style={{ borderTop: "1px solid #F1F1F1", margin: "4px 0" }} />

            {/* Notes */}
            <div className="drawer-field">
              <label className="drawer-label">Notes</label>
              <textarea value={form.Notes} onChange={(e) => set("Notes", e.target.value)} rows={4}
                className="drawer-input" style={{ resize: "vertical" }} placeholder="Add notes, dependencies, context..." />
            </div>
          </div>

          {/* Metadata */}
          <div className="mt-4 pt-3 flex flex-wrap gap-x-4 gap-y-1 text-[10px]" style={{ borderTop: "1px solid var(--line)", color: "var(--muted)" }}>
            <span>Created: {task["Created At"] ? new Date(task["Created At"]).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "\u2014"}</span>
            <span>Updated: {task["Updated At"] ? new Date(task["Updated At"]).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "\u2014"}</span>
            {task["Created By"] && <span>By: {task["Created By"]}</span>}
          </div>
        </div>

        {/* Footer - Save/Cancel */}
        <div className="shrink-0 flex items-center justify-end gap-2 px-5 py-3" style={{ borderTop: "1px solid var(--line)", background: dirty ? "#FEFCE8" : "var(--surface-2)" }}>
          {dirty && <span className="text-xs mr-auto" style={{ color: "var(--warning)" }}>Unsaved changes</span>}
          <button onClick={onClose} className="btn-secondary btn-sm" disabled={saving}>Cancel</button>
          <button onClick={handleSave} className="btn-primary btn-sm" disabled={!dirty || saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        .drawer-field {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
        .drawer-label {
          font-size: 0.6875rem;
          font-weight: 600;
          color: var(--muted);
          text-transform: uppercase;
          letter-spacing: 0.03em;
        }
        .drawer-input {
          width: 100%;
          font-size: 0.8125rem;
          font-family: inherit;
          padding: 6px 10px;
          border: 1px solid var(--line);
          border-radius: 6px;
          outline: none;
          color: var(--ink);
          background: var(--surface);
          transition: border-color 0.15s;
        }
        .drawer-input:focus {
          border-color: var(--accent);
          box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.08);
        }
        .drawer-input::placeholder {
          color: var(--muted);
        }
        .drawer-select {
          width: 100%;
          font-size: 0.8125rem;
          font-family: inherit;
          padding: 6px 10px;
          border: 1px solid var(--line);
          border-radius: 6px;
          outline: none;
          color: var(--ink);
          background: var(--surface);
          cursor: pointer;
          transition: border-color 0.15s;
          appearance: auto;
        }
        .drawer-select:focus {
          border-color: var(--accent);
          box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.08);
        }
      `}</style>
    </>
  );
}

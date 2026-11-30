import React, { useState } from "react";

export default function NewTaskModal({ settings, users, currentUser, onClose, onCreate }) {
  const [form, setForm] = useState({
    Task: "",
    Category: settings.categories[0] || "",
    Jira: "",
    Week: "",
    "QA Assignee": "",
    "Dev Assignee": "",
    "PM Name": currentUser.name,
    ETA: "",
    Status: "Not Received In QA",
    "QA Task Category": "",
    "QA Started On": "",
    Notes: "",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const validate = () => {
    const errs = {};
    if (!form.Task.trim()) errs.Task = "Task name is required";
    if (!form.Jira.trim()) errs.Jira = "Jira ticket is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      await onCreate(form);
    } catch (err) {
      setErrors({ _form: err.message });
      setSaving(false);
    }
  };

  // QA users for assignee dropdown
  const qaUsers = users.filter((u) => u.role === "qa" || u.role === "lead");

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ width: 560, maxWidth: "95vw" }} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: "1px solid var(--line)" }}>
          <h2 className="text-lg font-semibold" style={{ color: "var(--ink)" }}>New Task</h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-100 transition" style={{ color: "var(--muted)" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4" style={{ maxHeight: "70vh", overflowY: "auto" }}>
          {errors._form && (
            <div className="text-sm px-3 py-2 rounded-lg" style={{ background: "#FEF2F2", color: "var(--danger)" }}>
              {errors._form}
            </div>
          )}

          {/* Task Name (mandatory) */}
          <div>
            <label className="form-label">Task Name <span style={{ color: "var(--danger)" }}>*</span></label>
            <input
              type="text"
              className={`form-input ${errors.Task ? "border-red-400" : ""}`}
              value={form.Task}
              onChange={(e) => set("Task", e.target.value)}
              placeholder="e.g. Sagar Perfumes - Before Live Sanity"
              autoFocus
            />
            {errors.Task && <p className="text-xs mt-1" style={{ color: "var(--danger)" }}>{errors.Task}</p>}
          </div>

          {/* Jira (mandatory) */}
          <div>
            <label className="form-label">Jira Ticket <span style={{ color: "var(--danger)" }}>*</span></label>
            <input
              type="text"
              className={`form-input ${errors.Jira ? "border-red-400" : ""}`}
              value={form.Jira}
              onChange={(e) => set("Jira", e.target.value)}
              placeholder="e.g. MOB-3501 or full Jira URL"
            />
            {errors.Jira && <p className="text-xs mt-1" style={{ color: "var(--danger)" }}>{errors.Jira}</p>}
          </div>

          {/* Category + Status — 2 col */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Category</label>
              <select className="form-select" value={form.Category} onChange={(e) => set("Category", e.target.value)}>
                <option value="">Select</option>
                {settings.categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Status</label>
              <select className="form-select" value={form.Status} onChange={(e) => set("Status", e.target.value)}>
                {settings.statuses.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          {/* QA Assignee + Dev Assignee — 2 col */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">QA Assignee</label>
              <select className="form-select" value={form["QA Assignee"]} onChange={(e) => set("QA Assignee", e.target.value)}>
                <option value="">Unassigned</option>
                {qaUsers.map((u) => <option key={u.id} value={u.name}>{u.name}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Dev Assignee</label>
              <input
                type="text"
                className="form-input"
                value={form["Dev Assignee"]}
                onChange={(e) => set("Dev Assignee", e.target.value)}
                placeholder="Developer name"
              />
            </div>
          </div>

          {/* PM Name + QA Task Category — 2 col */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">PM Name</label>
              <input
                type="text"
                className="form-input"
                value={form["PM Name"]}
                onChange={(e) => set("PM Name", e.target.value)}
              />
            </div>
            <div>
              <label className="form-label">QA Task Category</label>
              <select className="form-select" value={form["QA Task Category"]} onChange={(e) => set("QA Task Category", e.target.value)}>
                <option value="">Select</option>
                <option value="New">New</option>
                <option value="Spill">Spill</option>
              </select>
            </div>
          </div>

          {/* Week + ETA — 2 col */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Week</label>
              <input
                type="text"
                className="form-input"
                value={form.Week}
                onChange={(e) => set("Week", e.target.value)}
                placeholder="e.g. 23 Nov - 27 Nov"
              />
            </div>
            <div>
              <label className="form-label">ETA</label>
              <input
                type="text"
                className="form-input"
                value={form.ETA}
                onChange={(e) => set("ETA", e.target.value)}
                placeholder="e.g. 1st round completed"
              />
            </div>
          </div>

          {/* QA Started On */}
          <div>
            <label className="form-label">QA Started On</label>
            <input
              type="date"
              className="form-input"
              value={form["QA Started On"]}
              onChange={(e) => set("QA Started On", e.target.value)}
            />
          </div>

          {/* Notes */}
          <div>
            <label className="form-label">Notes</label>
            <textarea
              className="form-input"
              rows={3}
              value={form.Notes}
              onChange={(e) => set("Notes", e.target.value)}
              placeholder="Additional notes or dependencies..."
            />
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4" style={{ borderTop: "1px solid var(--line)" }}>
          <button type="button" className="btn-secondary" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" onClick={handleSubmit} disabled={saving}>
            {saving ? "Creating..." : "Create Task"}
          </button>
        </div>
      </div>
    </div>
  );
}

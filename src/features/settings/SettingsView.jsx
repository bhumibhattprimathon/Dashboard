import React, { useState, useEffect } from "react";

const ROLES = [
  { value: "qa", label: "QA" },
  { value: "lead", label: "Lead" },
  { value: "pm", label: "PM" },
  { value: "product", label: "Product" },
  { value: "admin", label: "Admin" },
  { value: "dev", label: "Dev" },
];

function ListManager({ title, description, items, onAdd, onRemove }) {
  const [newItem, setNewItem] = useState("");

  const handleAdd = () => {
    const val = newItem.trim();
    if (!val || items.includes(val)) return;
    onAdd(val);
    setNewItem("");
  };

  return (
    <div className="rounded-lg p-5" style={{ background: "var(--surface)", border: "1px solid var(--line)" }}>
      <h3 className="text-sm font-semibold mb-1" style={{ color: "var(--ink)" }}>{title}</h3>
      <p className="text-xs mb-4" style={{ color: "var(--muted)" }}>{description}</p>

      <div className="flex gap-2 mb-3">
        <input
          type="text"
          className="form-input flex-1"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") handleAdd(); }}
          placeholder={`Add new ${title.toLowerCase().replace(/s$/, "")}...`}
        />
        <button className="btn-primary btn-sm" onClick={handleAdd}>Add</button>
      </div>

      <div className="space-y-1.5">
        {items.map((item) => (
          <div key={item} className="flex items-center justify-between px-3 py-2 rounded-lg" style={{ background: "var(--surface-2)" }}>
            <span className="text-sm" style={{ color: "var(--ink)" }}>{item}</span>
            <button
              className="text-xs hover:underline"
              style={{ color: "var(--danger)" }}
              onClick={() => onRemove(item)}
            >
              Remove
            </button>
          </div>
        ))}
        {items.length === 0 && (
          <p className="text-xs py-2" style={{ color: "var(--muted)" }}>No items added yet.</p>
        )}
      </div>
    </div>
  );
}

// ── Integrations Tab (Gemini API Key) ────────────────────────────────
function IntegrationsTab({ settings, onUpdateSettings }) {
  const [geminiKeyInput, setGeminiKeyInput] = useState("");
  const [saved, setSaved] = useState(false);

  const existingKey = settings.geminiKey || "";
  const maskedKey = existingKey
    ? "••••••" + existingKey.slice(-4)
    : "";

  const handleSaveKey = () => {
    const val = geminiKeyInput.trim();
    if (!val) return;
    onUpdateSettings({ geminiKey: val });
    setGeminiKeyInput("");
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="rounded-lg p-5" style={{ background: "var(--surface)", border: "1px solid var(--line)" }}>
      <h3 className="text-sm font-semibold mb-1" style={{ color: "var(--ink)" }}>Gemini API Key</h3>
      <p className="text-xs mb-4" style={{ color: "var(--muted)" }}>
        Get a free API key at{" "}
        <a href="https://aistudio.google.com" target="_blank" rel="noopener noreferrer"
          className="hover:underline" style={{ color: "var(--accent)" }}>
          aistudio.google.com
        </a>{" "}
        — enables AI assistant in Command tab
      </p>

      {existingKey && (
        <div className="mb-3 px-3 py-2 rounded-lg text-sm flex items-center gap-2" style={{ background: "var(--surface-2)" }}>
          <span className="text-xs" style={{ color: "var(--muted)" }}>Current key:</span>
          <span className="text-xs font-mono" style={{ color: "var(--ink)" }}>{maskedKey}</span>
        </div>
      )}

      <div className="flex gap-2">
        <input
          type="password"
          className="form-input flex-1"
          value={geminiKeyInput}
          onChange={(e) => setGeminiKeyInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") handleSaveKey(); }}
          placeholder={existingKey ? "Enter new key to replace..." : "Paste your Gemini API key..."}
        />
        <button className="btn-primary btn-sm" onClick={handleSaveKey}>Save</button>
      </div>

      {saved && (
        <p className="text-xs mt-2" style={{ color: "#059669" }}>API key saved successfully.</p>
      )}
    </div>
  );
}

// ── Saved Views Tab ──────────────────────────────────────────────────
function SavedViewsTab({ settings, onUpdateSettings }) {
  const views = settings.savedViews || [];

  const handleDelete = (index) => {
    const updated = views.filter((_, i) => i !== index);
    onUpdateSettings({ savedViews: updated });
  };

  const filterLabel = (filters) => {
    const parts = [];
    if (filters.category) parts.push(`Category: ${filters.category}`);
    if (filters.status) parts.push(`Status: ${filters.status}`);
    if (filters.assignee) parts.push(`Assignee: ${filters.assignee}`);
    if (filters.pm) parts.push(`PM: ${filters.pm}`);
    return parts.length > 0 ? parts.join(" · ") : "No filters";
  };

  return (
    <div className="rounded-lg p-5" style={{ background: "var(--surface)", border: "1px solid var(--line)" }}>
      <h3 className="text-sm font-semibold mb-1" style={{ color: "var(--ink)" }}>Saved Views</h3>
      <p className="text-xs mb-4" style={{ color: "var(--muted)" }}>
        Manage your saved filter views. Views are created from the Tasks page using "Save Current View".
      </p>

      <div className="space-y-1.5">
        {views.map((v, i) => (
          <div key={i} className="flex items-center justify-between px-3 py-2.5 rounded-lg" style={{ background: "var(--surface-2)" }}>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium" style={{ color: "var(--ink)" }}>{v.name}</div>
              <div className="text-[11px] mt-0.5 truncate" style={{ color: "var(--muted)" }}>
                {filterLabel(v.filters || {})}
              </div>
            </div>
            <button
              className="text-xs hover:underline shrink-0 ml-3"
              style={{ color: "var(--danger)" }}
              onClick={() => handleDelete(i)}
            >
              Delete
            </button>
          </div>
        ))}
        {views.length === 0 && (
          <p className="text-xs py-2" style={{ color: "var(--muted)" }}>
            No saved views yet. Save a view from the Tasks page filters.
          </p>
        )}
      </div>
    </div>
  );
}

export default function SettingsView({
  settings, users, currentUser,
  onUpdateSettings, onCreateUser, onUpdateUser, onDeleteUser,
}) {
  const [tab, setTab] = useState("categories");
  const [addingUser, setAddingUser] = useState(false);
  const [newUser, setNewUser] = useState({ name: "", email: "", role: "qa", password: "" });
  const [userError, setUserError] = useState("");
  const [createdPassword, setCreatedPassword] = useState("");

  // Category management
  const handleAddCategory = (val) => {
    onUpdateSettings({ categories: [...settings.categories, val] });
  };
  const handleRemoveCategory = (val) => {
    onUpdateSettings({ categories: settings.categories.filter((c) => c !== val) });
  };

  // Status management
  const handleAddStatus = (val) => {
    onUpdateSettings({ statuses: [...settings.statuses, val] });
  };
  const handleRemoveStatus = (val) => {
    onUpdateSettings({ statuses: settings.statuses.filter((s) => s !== val) });
  };

  // User management
  const handleAddUser = async () => {
    setUserError("");
    if (!newUser.name.trim() || !newUser.email.trim()) {
      setUserError("Name and email are required");
      return;
    }
    try {
      const result = await onCreateUser(newUser);
      setCreatedPassword(result.password);
      setNewUser({ name: "", email: "", role: "qa", password: "" });
      setAddingUser(false);
    } catch (err) {
      setUserError(err.message);
    }
  };

  const handleDeleteUser = async (id) => {
    if (id === currentUser.id) return;
    try {
      await onDeleteUser(id);
    } catch {}
  };

  const handleUpdateRole = async (id, role) => {
    try {
      await onUpdateUser(id, { role });
    } catch {}
  };

  const tabs = [
    { key: "categories", label: "Categories" },
    { key: "statuses", label: "Statuses" },
    { key: "users", label: "Users" },
    { key: "integrations", label: "Integrations" },
    { key: "saved_views", label: "Saved Views" },
  ];

  return (
    <div style={{ maxWidth: 720 }}>
      <h1 className="text-xl font-semibold mb-1" style={{ color: "var(--ink)" }}>Settings</h1>
      <p className="text-sm mb-6" style={{ color: "var(--muted)" }}>Manage categories, statuses, team members, integrations, and saved views.</p>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 p-1 rounded-lg" style={{ background: "var(--surface-2)", border: "1px solid var(--line)", display: "inline-flex" }}>
        {tabs.map((t) => (
          <button
            key={t.key}
            className="px-4 py-1.5 rounded-md text-sm font-medium transition"
            style={{
              background: tab === t.key ? "var(--surface)" : "transparent",
              color: tab === t.key ? "var(--ink)" : "var(--muted)",
              boxShadow: tab === t.key ? "0 1px 2px rgba(0,0,0,0.06)" : "none",
            }}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Categories tab */}
      {tab === "categories" && (
        <ListManager
          title="Categories"
          description="Task categories like MOB, Backend Tasks, etc. PMs can organize tasks by category."
          items={settings.categories}
          onAdd={handleAddCategory}
          onRemove={handleRemoveCategory}
        />
      )}

      {/* Statuses tab */}
      {tab === "statuses" && (
        <ListManager
          title="Statuses"
          description="Task statuses that appear in the status dropdown. Order matters — first status is the default."
          items={settings.statuses}
          onAdd={handleAddStatus}
          onRemove={handleRemoveStatus}
        />
      )}

      {/* Users tab */}
      {tab === "users" && (
        <div className="rounded-lg p-5" style={{ background: "var(--surface)", border: "1px solid var(--line)" }}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold" style={{ color: "var(--ink)" }}>Team Members</h3>
              <p className="text-xs" style={{ color: "var(--muted)" }}>{users.length} members</p>
            </div>
            <button className="btn-primary btn-sm" onClick={() => setAddingUser(true)}>
              + Add User
            </button>
          </div>

          {/* Created password notification */}
          {createdPassword && (
            <div className="mb-4 px-3 py-2 rounded-lg text-sm" style={{ background: "#ECFDF5", color: "#065F46" }}>
              User created. Default password: <strong>{createdPassword}</strong>
              <button className="ml-2 underline text-xs" onClick={() => setCreatedPassword("")}>Dismiss</button>
            </div>
          )}

          {/* Add user form */}
          {addingUser && (
            <div className="mb-4 p-4 rounded-lg" style={{ background: "var(--surface-2)", border: "1px solid var(--line)" }}>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <label className="form-label">Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newUser.name}
                    onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                    placeholder="Full name"
                  />
                </div>
                <div>
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-input"
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    placeholder="email@primathon.in"
                  />
                </div>
                <div>
                  <label className="form-label">Role</label>
                  <select className="form-select" value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}>
                    {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="form-label">Password (optional)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                    placeholder="Default: Firstname@prima"
                  />
                </div>
              </div>
              {userError && <p className="text-xs mb-2" style={{ color: "var(--danger)" }}>{userError}</p>}
              <div className="flex gap-2">
                <button className="btn-primary btn-sm" onClick={handleAddUser}>Save</button>
                <button className="btn-secondary btn-sm" onClick={() => { setAddingUser(false); setUserError(""); }}>Cancel</button>
              </div>
            </div>
          )}

          {/* User list */}
          <div className="space-y-1.5">
            {users.map((u) => (
              <div key={u.id} className="flex items-center justify-between px-3 py-2.5 rounded-lg" style={{ background: "var(--surface-2)" }}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium text-white"
                    style={{ background: "var(--accent)" }}>
                    {(u.name || "?")[0].toUpperCase()}
                  </div>
                  <div>
                    <div className="text-sm font-medium" style={{ color: "var(--ink)" }}>{u.name}</div>
                    <div className="text-xs" style={{ color: "var(--muted)" }}>{u.email}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <select
                    className="form-select text-xs py-1"
                    style={{ width: 90 }}
                    value={u.role}
                    onChange={(e) => handleUpdateRole(u.id, e.target.value)}
                  >
                    {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                  </select>
                  {u.id !== currentUser.id && (
                    <button
                      className="text-xs hover:underline"
                      style={{ color: "var(--danger)" }}
                      onClick={() => handleDeleteUser(u.id)}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Integrations tab */}
      {tab === "integrations" && (
        <IntegrationsTab settings={settings} onUpdateSettings={onUpdateSettings} />
      )}

      {/* Saved Views tab */}
      {tab === "saved_views" && (
        <SavedViewsTab settings={settings} onUpdateSettings={onUpdateSettings} />
      )}
    </div>
  );
}

import { useState } from "react";
import Avatar from "../../components/ui/Avatar";

const PRIO_COLORS = {
  p1_critical: { label: "P1", bg: "#FEE2E2", fg: "#991B1B" },
  p2_high:     { label: "P2", bg: "#FED7AA", fg: "#9A3412" },
  p3_medium:   { label: "P3", bg: "#FEF3C7", fg: "#92400E" },
  p4_low:      { label: "P4", bg: "#ECFDF5", fg: "#065F46" },
};

const MAX_TASKS = 8;

function getWorkloadInfo(count) {
  if (count <= 3) return { color: "var(--success)", label: "Available" };
  if (count <= 5) return { color: "var(--warning)", label: "Busy" };
  return { color: "var(--danger)", label: "Overloaded" };
}

function PriorityChip({ priority }) {
  const p = PRIO_COLORS[priority] || PRIO_COLORS.p3_medium;
  return (
    <span
      className="px-2 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap"
      style={{ backgroundColor: p.bg, color: p.fg }}
    >
      {p.label}
    </span>
  );
}

function EntryForm({ entries, onChange, onSave, onCancel }) {
  const addEntry = () =>
    onChange([...entries, { taskLabel: "", priority: "p3_medium", estimatedHours: 1 }]);

  const update = (i, field, value) => {
    const next = entries.map((e, idx) => (idx === i ? { ...e, [field]: value } : e));
    onChange(next);
  };

  const remove = (i) => onChange(entries.filter((_, idx) => idx !== i));

  return (
    <div className="mt-3 space-y-2">
      {entries.map((entry, i) => (
        <div key={i} className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Task label"
            value={entry.taskLabel}
            onChange={(e) => update(i, "taskLabel", e.target.value)}
            className="flex-1 min-w-0 rounded-md border px-2 py-1 text-sm"
            style={{ borderColor: "var(--line)", background: "var(--surface)", color: "var(--ink)" }}
          />
          <select
            value={entry.priority}
            onChange={(e) => update(i, "priority", e.target.value)}
            className="rounded-md border px-1 py-1 text-sm"
            style={{ borderColor: "var(--line)", background: "var(--surface)", color: "var(--ink)" }}
          >
            <option value="p1_critical">P1</option>
            <option value="p2_high">P2</option>
            <option value="p3_medium">P3</option>
            <option value="p4_low">P4</option>
          </select>
          <input
            type="number"
            min="0"
            step="0.5"
            value={entry.estimatedHours}
            onChange={(e) => update(i, "estimatedHours", parseFloat(e.target.value) || 0)}
            className="w-16 rounded-md border px-2 py-1 text-sm"
            style={{ borderColor: "var(--line)", background: "var(--surface)", color: "var(--ink)" }}
          />
          <button onClick={() => remove(i)} className="text-sm font-bold" style={{ color: "var(--danger)" }}>
            &times;
          </button>
        </div>
      ))}
      <div className="flex gap-2 pt-1">
        <button
          onClick={addEntry}
          className="rounded-md px-3 py-1 text-sm font-medium"
          style={{ background: "var(--surface-2)", color: "var(--ink-2)" }}
        >
          + Add
        </button>
        <button
          onClick={onSave}
          className="rounded-md px-3 py-1 text-sm font-medium"
          style={{ background: "var(--accent)", color: "#fff" }}
        >
          Save
        </button>
        <button
          onClick={onCancel}
          className="rounded-md px-3 py-1 text-sm font-medium"
          style={{ color: "var(--muted)" }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

function QACard({ user, activeTasks, availEntry, isCurrentUser, onUpdateAvailability }) {
  const [editing, setEditing] = useState(false);
  const [draftEntries, setDraftEntries] = useState([]);

  const count = activeTasks.length;
  const { color, label } = getWorkloadInfo(count);
  const pct = Math.min((count / MAX_TASKS) * 100, 100);

  const entries = availEntry?.entries || [];

  const startEdit = () => {
    setDraftEntries(entries.length ? [...entries] : []);
    setEditing(true);
  };

  const handleSave = () => {
    onUpdateAvailability(user.id, draftEntries);
    setEditing(false);
  };

  return (
    <div
      className="rounded-xl border p-4 flex flex-col gap-3"
      style={{ background: "var(--surface)", borderColor: "var(--line)" }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar name={user.name} size={36} />
          <div>
            <p className="font-semibold text-sm" style={{ color: "var(--ink)" }}>{user.name}</p>
            <p className="text-xs" style={{ color: "var(--muted)" }}>{count} active task{count !== 1 && "s"}</p>
          </div>
        </div>
        <span
          className="text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{ backgroundColor: color + "22", color }}
        >
          {label}
        </span>
      </div>

      {/* Workload bar */}
      <div className="h-2 rounded-full" style={{ background: "var(--line)" }}>
        <div className="h-2 rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
      </div>

      {/* Task entries */}
      {entries.length > 0 && !editing && (
        <ul className="space-y-1">
          {entries.map((e, i) => (
            <li key={i} className="flex items-center gap-2 text-sm" style={{ color: "var(--ink-2)" }}>
              <span className="flex-1 truncate">{e.taskLabel}</span>
              <PriorityChip priority={e.priority} />
              <span className="text-xs whitespace-nowrap" style={{ color: "var(--muted)" }}>
                {e.estimatedHours}h
              </span>
            </li>
          ))}
        </ul>
      )}

      {isCurrentUser && !editing && (
        <button
          onClick={startEdit}
          className="self-start rounded-md px-3 py-1 text-sm font-medium"
          style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
        >
          Edit
        </button>
      )}

      {editing && (
        <EntryForm
          entries={draftEntries}
          onChange={setDraftEntries}
          onSave={handleSave}
          onCancel={() => setEditing(false)}
        />
      )}
    </div>
  );
}

export default function AvailabilityView({ currentUser, users, tasks, availability, onUpdateAvailability }) {
  const qaUsers = users.filter((u) => u.role === "qa");
  const excludedStates = new Set(["done"]);

  return (
    <section className="space-y-6">
      <h1 className="font-display text-3xl sm:text-4xl tracking-tight" style={{ color: "var(--ink)" }}>
        QA <em>Availability</em> Board
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {qaUsers.map((user) => {
          const activeTasks = tasks.filter(
            (t) => t.assignee === user.id && !excludedStates.has(t.state)
          );
          const availEntry = availability.find((a) => a.userId === user.id);

          return (
            <QACard
              key={user.id}
              user={user}
              activeTasks={activeTasks}
              availEntry={availEntry}
              isCurrentUser={currentUser?.id === user.id}
              onUpdateAvailability={onUpdateAvailability}
            />
          );
        })}
      </div>
    </section>
  );
}

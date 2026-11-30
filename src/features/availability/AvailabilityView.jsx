import React, { useState } from "react";
import { isTerminal, getStatusColor } from "../../constants/statusColors";
import KPICard from "../../components/ui/KPICard";
import StatusPill from "../../components/ui/StatusPill";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const AVAILABILITY_OPTIONS = [
  { value: "Available", color: "#059669", bg: "#D1FAE5" },
  { value: "Busy", color: "#D97706", bg: "#FEF3C7" },
  { value: "Out", color: "#DC2626", bg: "#FEE2E2" },
  { value: "Half-day", color: "#EA580C", bg: "#FFF7ED" },
];

const MAX_WORKLOAD = 8;

function getWorkloadColor(count) {
  if (count <= 3) return "#059669";
  if (count <= 5) return "#D97706";
  return "#DC2626";
}

function getAvailabilityStyle(status) {
  const opt = AVAILABILITY_OPTIONS.find((o) => o.value === status);
  if (opt) return { color: opt.color, bg: opt.bg };
  return { color: "var(--muted)", bg: "var(--surface-2)" };
}

/* ------------------------------------------------------------------ */
/*  QA Card                                                            */
/* ------------------------------------------------------------------ */

function QACard({ user, activeTasks, availEntry }) {
  const count = activeTasks.length;
  const pct = Math.min((count / MAX_WORKLOAD) * 100, 100);
  const barColor = getWorkloadColor(count);

  const availStatus = availEntry?.status || "Available";
  const availStyle = getAvailabilityStyle(availStatus);
  const notes = availEntry?.notes;

  const MAX_VISIBLE = 5;
  const displayTasks = activeTasks.slice(0, MAX_VISIBLE);
  const remaining = activeTasks.length - MAX_VISIBLE;

  return (
    <div
      className="rounded-xl border px-3.5 py-3 flex flex-col gap-2"
      style={{ background: "var(--surface)", borderColor: "var(--line)" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          {/* Avatar circle */}
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0"
            style={{ background: "#DBEAFE", color: "#1E40AF" }}
          >
            {user.name ? user.name.charAt(0).toUpperCase() : "?"}
          </div>
          <div>
            <p className="font-semibold text-sm leading-tight" style={{ color: "var(--ink)" }}>
              {user.name}
            </p>
            <span
              className="text-[10px] font-medium px-1.5 py-0.5 rounded"
              style={{ background: "var(--surface-2)", color: "var(--muted)" }}
            >
              {user.role}
            </span>
          </div>
        </div>

        {/* Availability badge */}
        <span
          className="text-xs font-semibold px-2 py-0.5 rounded-full whitespace-nowrap"
          style={{ background: availStyle.bg, color: availStyle.color }}
        >
          {availStatus}
        </span>
      </div>

      {/* Workload bar */}
      <div>
        <div className="flex items-center justify-between mb-0.5">
          <span className="text-[10px] font-medium" style={{ color: "var(--muted)" }}>
            Workload
          </span>
          <span className="text-[10px] font-mono" style={{ color: "var(--muted)" }}>
            {count} / {MAX_WORKLOAD}
          </span>
        </div>
        <div className="h-1.5 rounded-full" style={{ background: "var(--surface-2)" }}>
          <div
            className="h-1.5 rounded-full transition-all"
            style={{ width: `${pct}%`, background: barColor }}
          />
        </div>
      </div>

      {/* Notes */}
      {notes && (
        <p className="text-[11px] italic" style={{ color: "var(--muted)" }}>
          {notes}
        </p>
      )}

      {/* Task list */}
      {activeTasks.length > 0 && (
        <div className="space-y-1">
          {displayTasks.map((t, i) => (
            <div
              key={t.Task || i}
              className="flex items-center gap-2 text-[12px]"
              style={{ color: "var(--ink-2)" }}
            >
              <span className="flex-1 truncate">{t.Task || "Untitled"}</span>
              <StatusPill status={t.Status} size="small" />
            </div>
          ))}
          {remaining > 0 && (
            <p className="text-[11px] font-medium" style={{ color: "var(--muted)" }}>
              +{remaining} more
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main View                                                          */
/* ------------------------------------------------------------------ */

export default function AvailabilityView({
  tasks = [],
  users = [],
  currentUser,
  availability = [],
  onUpdateAvailability,
}) {
  const isQAOrLead = currentUser && (currentUser.role === "qa" || currentUser.role === "lead");
  const myAvail = isQAOrLead
    ? availability.find((a) => a.userId === currentUser.id)
    : null;

  const [selfStatus, setSelfStatus] = useState(myAvail?.status || "Available");
  const [selfNotes, setSelfNotes] = useState(myAvail?.notes || "");

  const qaUsers = users.filter((u) => u.role === "qa" || u.role === "lead");

  /* Map tasks per QA by matching "QA Assignee" name */
  function getActiveTasks(user) {
    return tasks.filter(
      (t) =>
        t["QA Assignee"] &&
        t["QA Assignee"].toLowerCase().includes(user.name.toLowerCase()) &&
        !isTerminal(t.Status)
    );
  }

  const handleSave = () => {
    if (onUpdateAvailability) {
      onUpdateAvailability({ status: selfStatus, notes: selfNotes });
    }
  };

  return (
    <section className="space-y-5">
      {/* Self-report section (QA / lead only) */}
      {isQAOrLead && (
        <div
          className="rounded-xl border p-4"
          style={{ background: "var(--surface)", borderColor: "var(--line)" }}
        >
          <h3 className="section-title">Your Availability</h3>
          <div className="flex flex-wrap items-end gap-3">
            {/* Status dropdown */}
            <div className="flex flex-col gap-1">
              <label
                className="text-[11px] font-medium"
                style={{ color: "var(--muted)" }}
              >
                Status
              </label>
              <select
                value={selfStatus}
                onChange={(e) => setSelfStatus(e.target.value)}
                className="rounded-lg border px-3 py-1.5 text-sm"
                style={{
                  borderColor: "var(--line)",
                  background: "var(--surface)",
                  color: "var(--ink)",
                }}
              >
                {AVAILABILITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.value}
                  </option>
                ))}
              </select>
            </div>

            {/* Notes input */}
            <div className="flex flex-col gap-1 flex-1 min-w-[200px]">
              <label
                className="text-[11px] font-medium"
                style={{ color: "var(--muted)" }}
              >
                Notes
              </label>
              <input
                type="text"
                value={selfNotes}
                onChange={(e) => setSelfNotes(e.target.value)}
                placeholder="e.g. OOO after 3 PM, in meetings till noon..."
                className="rounded-lg border px-3 py-1.5 text-sm"
                style={{
                  borderColor: "var(--line)",
                  background: "var(--surface)",
                  color: "var(--ink)",
                }}
              />
            </div>

            {/* Save button */}
            <button
              onClick={handleSave}
              className="rounded-lg px-4 py-1.5 text-sm font-medium"
              style={{ background: "var(--accent)", color: "#fff" }}
            >
              Save
            </button>
          </div>
        </div>
      )}

      {/* Team Grid */}
      <div
        className="grid gap-3"
        style={{ gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", alignItems: "start" }}
      >
        {qaUsers.map((user) => {
          const activeTasks = getActiveTasks(user);
          const availEntry = availability.find((a) => a.userId === user.id);

          return (
            <QACard
              key={user.id}
              user={user}
              activeTasks={activeTasks}
              availEntry={availEntry}
            />
          );
        })}
        {qaUsers.length === 0 && (
          <p className="text-sm col-span-full" style={{ color: "var(--muted)" }}>
            No QA or lead members found.
          </p>
        )}
      </div>
    </section>
  );
}

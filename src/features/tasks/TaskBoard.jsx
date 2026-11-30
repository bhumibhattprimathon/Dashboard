import React, { useMemo } from "react";
import { ExternalLink } from "lucide-react";
import {
  getStatusColor,
  getCategoryColor,
  extractJiraKey,
  getJiraUrl,
} from "../../constants/statusColors";

// ═══════════════════════════════════════════════════════════════════════
//  TaskBoard  --  Kanban board grouped by Status
// ═══════════════════════════════════════════════════════════════════════

export default function TaskBoard({ tasks, settings, onClickTask }) {
  // ── Group tasks by status ─────────────────────────────────────────
  const columns = useMemo(() => {
    const groups = {};

    tasks.forEach((task) => {
      const status = task.Status || "Unknown";
      if (!groups[status]) groups[status] = [];
      groups[status].push(task);
    });

    // Order columns: use settings.statuses order if available, then any remaining
    const ordered = [];
    const seen = new Set();

    if (settings.statuses && settings.statuses.length > 0) {
      settings.statuses.forEach((status) => {
        if (groups[status]) {
          ordered.push({ status, tasks: groups[status] });
          seen.add(status);
        }
      });
    }

    // Add any statuses not in settings (edge cases)
    Object.keys(groups).forEach((status) => {
      if (!seen.has(status)) {
        ordered.push({ status, tasks: groups[status] });
      }
    });

    return ordered;
  }, [tasks, settings.statuses]);

  // ── Render ────────────────────────────────────────────────────────
  if (tasks.length === 0) {
    return (
      <div
        className="text-center py-16 rounded-lg"
        style={{ background: "var(--surface)", border: "1px solid var(--line)" }}
      >
        <p className="text-sm" style={{ color: "var(--muted)" }}>
          No tasks to display.
        </p>
      </div>
    );
  }

  return (
    <div className="kanban-container">
      {columns.map(({ status, tasks: columnTasks }) => {
        const color = getStatusColor(status);

        return (
          <div key={status} className="kanban-column">
            {/* Column header */}
            <div
              className="kanban-column-header"
              style={{ borderTop: `3px solid ${color.dot}` }}
            >
              <div className="flex items-center justify-between w-full">
                <span style={{ color: "var(--ink)" }}>{status}</span>
                <span
                  className="inline-flex items-center justify-center rounded-full text-xs font-semibold"
                  style={{
                    minWidth: 22,
                    height: 22,
                    padding: "0 6px",
                    background: color.bg,
                    color: color.fg,
                  }}
                >
                  {columnTasks.length}
                </span>
              </div>
            </div>

            {/* Column body */}
            <div className="kanban-column-body">
              {columnTasks.map((task) => (
                <KanbanCard
                  key={task.id}
                  task={task}
                  onClick={() => onClickTask(task)}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── KanbanCard ──────────────────────────────────────────────────────

function KanbanCard({ task, onClick }) {
  const category = task.Category || "";
  const catColor = getCategoryColor(category);
  const qaAssignee = task["QA Assignee"] || "";
  const jira = task.Jira || "";
  const jiraKey = extractJiraKey(jira);
  const jiraUrl_ = getJiraUrl(jira);

  return (
    <div className="kanban-card cursor-pointer" onClick={onClick}>
      {/* Task name */}
      <p
        className="font-medium text-sm line-clamp-2"
        style={{ color: "var(--ink)" }}
      >
        {task.Task || "Untitled Task"}
      </p>

      {/* Category pill */}
      {category && (
        <span
          className="inline-block mt-2 px-2 py-0.5 rounded-full text-[11px] font-medium leading-tight"
          style={{ background: catColor.bg, color: catColor.fg }}
        >
          {category}
        </span>
      )}

      {/* Bottom row: QA Assignee + Jira */}
      <div
        className="flex items-center justify-between mt-3 pt-2"
        style={{ borderTop: "1px solid var(--line)" }}
      >
        <span className="text-xs truncate" style={{ color: "var(--ink-2)" }}>
          {qaAssignee || "Unassigned"}
        </span>

        {jiraKey ? (
          jiraUrl_ ? (
            <a
              href={jiraUrl_}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-mono hover:underline shrink-0"
              style={{ color: "var(--accent)" }}
              onClick={(e) => e.stopPropagation()}
            >
              {jiraKey}
              <ExternalLink size={10} className="opacity-50" />
            </a>
          ) : (
            <span
              className="text-[11px] font-mono shrink-0"
              style={{ color: "var(--accent)" }}
            >
              {jiraKey}
            </span>
          )
        ) : (
          <span className="text-[11px] shrink-0" style={{ color: "var(--muted)" }}>
            {"\u2014"}
          </span>
        )}
      </div>
    </div>
  );
}

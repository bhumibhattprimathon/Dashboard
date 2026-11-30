import React from "react";
import { getStatusColor, getCategoryColor, extractJiraKey, getJiraUrl, timeAgo } from "../../constants/statusColors";
import StatusPill from "../../components/ui/StatusPill";

export default function TaskCard({ task, onClick }) {
  const category = task.Category || "";
  const status = task.Status || "";
  const jira = task.Jira || "";
  const qaAssignee = task["QA Assignee"] || "";
  const notes = task.Notes || "";
  const week = task.Week || "";
  const eta = task.ETA || "";

  const catColor = getCategoryColor(category);
  const statusColor = getStatusColor(status);
  const jiraKey = extractJiraKey(jira);
  const jiraUrl = getJiraUrl(jira);
  const qaInitial = qaAssignee ? qaAssignee.charAt(0).toUpperCase() : "";

  return (
    <div
      className="bg-white rounded-lg p-4 cursor-pointer transition-all duration-200 hover:shadow-md"
      style={{
        border: "1px solid var(--line)",
        borderLeft: `3px solid ${statusColor.dot}`,
      }}
      onClick={onClick}
    >
      {/* Top: Category + Status */}
      <div className="flex items-center justify-between gap-2">
        <span
          className="inline-block px-2 py-0.5 rounded-full text-[11px] font-medium leading-tight truncate"
          style={{ backgroundColor: catColor.bg, color: catColor.fg }}
        >
          {category || "General"}
        </span>
        <StatusPill status={status} size="small" />
      </div>

      {/* Task name */}
      <p className="font-medium text-sm mt-2.5 line-clamp-2 leading-snug" style={{ color: "var(--ink)" }}>
        {task.Task || "Untitled Task"}
      </p>

      {/* Jira */}
      <div className="mt-1">
        {jiraKey ? (
          jiraUrl ? (
            <a
              href={jiraUrl} target="_blank" rel="noopener noreferrer"
              className="text-xs font-mono hover:underline"
              style={{ color: "var(--accent)" }}
              onClick={(e) => e.stopPropagation()}
            >
              {jiraKey}
            </a>
          ) : (
            <span className="text-xs font-mono" style={{ color: "var(--accent)" }}>{jiraKey}</span>
          )
        ) : (
          <span className="text-xs" style={{ color: "var(--muted)" }}>{"\u2014"}</span>
        )}
      </div>

      {/* Notes preview */}
      {notes && (
        <p className="text-xs mt-2 line-clamp-2 leading-relaxed" style={{ color: "var(--muted)" }}>
          {notes}
        </p>
      )}

      {/* Footer */}
      <div className="mt-3 pt-2.5 flex items-center justify-between" style={{ borderTop: "1px solid var(--line)" }}>
        <div className="flex items-center gap-1.5">
          {qaInitial && (
            <span
              className="inline-flex items-center justify-center rounded-full text-white font-medium shrink-0"
              style={{ width: 20, height: 20, fontSize: 10, backgroundColor: "var(--accent)" }}
            >
              {qaInitial}
            </span>
          )}
          <span className="text-xs truncate" style={{ color: "var(--ink)", maxWidth: 120 }}>
            {qaAssignee || "Unassigned"}
          </span>
        </div>
        <span className="text-[10px]" style={{ color: "var(--muted)" }}>
          {timeAgo(task["Updated At"])}
        </span>
      </div>
    </div>
  );
}

import React from "react";
import { ExternalLink, AlertCircle } from "lucide-react";
import AvatarStack from "../../components/ui/AvatarStack";
import StatusBadge from "../../components/ui/StatusBadge";
import PriorityChip from "../../components/ui/PriorityChip";
import Dropdown from "../../components/ui/Dropdown";
import { isStale, fmtRelative, parseJiraId, jiraUrl } from "../../utils/helpers";

const TaskCard = ({ task, statuses, peopleByEmail, currentUser, isAdmin, onOpen, onChangeStatus }) => {
  const status = statuses.find((s) => s.id === task.statusId);
  const stale = isStale(task, statuses);
  const owners = task.owners.map((e) => peopleByEmail[e]?.name || e);
  const ownsThis = task.owners.includes(currentUser.email);
  const canEditStatus = ownsThis || isAdmin;

  return (
    <div
      onClick={() => onOpen(task)}
      className="rounded-xl border p-3.5 active:scale-[0.99] transition relative"
      style={{ background: "var(--surface)", borderColor: "var(--line)" }}
    >
      {ownsThis && <span className="absolute left-0 top-3 bottom-3 w-[3px] rounded-r" style={{ background: "var(--accent)" }} />}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0">
          <div className="text-[11px] uppercase tracking-wider font-medium" style={{ color: "var(--muted)" }}>{task.pod}</div>
          <div className="mt-0.5 flex flex-wrap gap-1">
            {task.jira.length > 0 ? task.jira.map((j) => (
              <a key={j} href={jiraUrl(parseJiraId(j))} target="_blank" rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="text-[12px] px-1.5 py-0.5 rounded font-mono"
                style={{ background: "var(--surface-2)", color: "var(--ink)" }}>
                {parseJiraId(j)}
              </a>
            )) : <span className="text-[11px]" style={{ color: "var(--muted)" }}>No Jira</span>}
          </div>
        </div>
        <div onClick={(e) => e.stopPropagation()}>
          {canEditStatus ? (
            <Dropdown align="right" trigger={<StatusBadge status={status} editable />}>
              <div className="py-1">
                {statuses.map((s) => (
                  <button key={s.id} onClick={() => onChangeStatus(task, s.id)} className="w-full text-left px-2 py-1.5 hover:bg-[var(--surface-2)]">
                    <span className="px-1.5 py-0.5 rounded text-[11px] font-medium" style={{ background: s.bg, color: s.fg }}>{s.name}</span>
                  </button>
                ))}
              </div>
            </Dropdown>
          ) : <StatusBadge status={status} />}
        </div>
      </div>

      {task.remarks && (
        <p className="text-[12.5px] line-clamp-2 mb-2.5" style={{ color: "var(--ink-2)" }}>{task.remarks.split("\n")[0]}</p>
      )}

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <AvatarStack names={owners} size={20} />
          <PriorityChip value={task.priority} />
        </div>
        <div className="text-[10.5px] inline-flex items-center gap-1" style={{ color: stale ? "var(--danger)" : "var(--muted)" }}>
          {stale && <AlertCircle size={11} />}
          {fmtRelative(task.updatedAt)}
        </div>
      </div>
    </div>
  );
};

export default TaskCard;

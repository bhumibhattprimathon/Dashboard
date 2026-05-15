import React from "react";
import { ChevronRight, ExternalLink, AlertCircle } from "lucide-react";
import AvatarStack from "../../components/ui/AvatarStack";
import StatusBadge from "../../components/ui/StatusBadge";
import PriorityChip from "../../components/ui/PriorityChip";
import Dropdown from "../../components/ui/Dropdown";
import { isStale, fmtDate, fmtRelative, parseJiraId, jiraUrl } from "../../utils/helpers";

const TaskRow = ({ task, statuses, peopleByEmail, currentUser, isAdmin, onOpen, onChangeStatus }) => {
  const status = statuses.find((s) => s.id === task.statusId);
  const stale = isStale(task, statuses);
  const owners = task.owners.map((e) => peopleByEmail[e]?.name || e);
  const ownsThis = task.owners.includes(currentUser.email);
  const canEditStatus = ownsThis || isAdmin;

  const accent = ownsThis ? "var(--accent)" : "transparent";

  return (
    <tr
      onClick={() => onOpen(task)}
      className="cursor-pointer group transition"
      style={{ borderTop: "1px solid var(--line)" }}
    >
      <td className="pl-3 pr-2 py-3 align-top relative">
        <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full" style={{ background: accent }} />
        <div className="flex items-center gap-2">
          <span className="text-[10.5px] font-mono" style={{ color: "var(--muted)" }}>{task.id.toUpperCase()}</span>
        </div>
      </td>
      <td className="px-2 py-3 align-top">
        <div className="text-[12.5px] font-medium" style={{ color: "var(--ink)" }}>{task.pod}</div>
        {task.developer && <div className="text-[11px] mt-0.5" style={{ color: "var(--muted)" }}>dev · {task.developer}</div>}
      </td>
      <td className="px-2 py-3 align-top">
        <AvatarStack names={owners} size={22} />
      </td>
      <td className="px-2 py-3 align-top">
        {task.jira.length === 0 ? (
          <span className="text-xs" style={{ color: "var(--muted)" }}>—</span>
        ) : (
          <div className="flex flex-wrap gap-1">
            {task.jira.map((j) => (
              <a
                key={j}
                href={jiraUrl(parseJiraId(j))}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 text-[11px] px-1.5 py-0.5 rounded font-mono hover:underline"
                style={{ background: "var(--surface-2)", color: "var(--ink)" }}
              >
                {parseJiraId(j)}
                <ExternalLink size={10} style={{ color: "var(--muted)" }} />
              </a>
            ))}
          </div>
        )}
      </td>
      <td className="px-2 py-3 align-top" onClick={(e) => e.stopPropagation()}>
        {canEditStatus ? (
          <Dropdown
            trigger={<StatusBadge status={status} editable />}
          >
            <div className="py-1">
              {statuses.map((s) => (
                <button key={s.id} onClick={() => onChangeStatus(task, s.id)} className="w-full text-left px-2 py-1.5 hover:bg-[var(--surface-2)]">
                  <span className="px-1.5 py-0.5 rounded text-[11px] font-medium" style={{ background: s.bg, color: s.fg }}>{s.name}</span>
                </button>
              ))}
            </div>
          </Dropdown>
        ) : (
          <StatusBadge status={status} />
        )}
      </td>
      <td className="px-2 py-3 align-top"><PriorityChip value={task.priority} /></td>
      <td className="px-2 py-3 align-top text-[12.5px]" style={{ color: "var(--ink)" }}>{fmtDate(task.eta)}</td>
      <td className="px-2 py-3 align-top">
        <div className="flex items-center gap-1.5 text-[11.5px]" style={{ color: stale ? "var(--danger)" : "var(--muted)" }}>
          {stale && <AlertCircle size={12} />}
          {fmtRelative(task.updatedAt)}
        </div>
      </td>
      <td className="pr-3 pl-2 py-3 align-top">
        <ChevronRight size={14} style={{ color: "var(--muted)" }} className="opacity-0 group-hover:opacity-100 transition" />
      </td>
    </tr>
  );
};

export default TaskRow;

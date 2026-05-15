import React, { useState, useEffect } from "react";
import {
  X, ChevronDown, ExternalLink, Eye, Trash2, ShieldCheck, History,
} from "lucide-react";
import ModalShell from "../../components/ui/ModalShell";
import Avatar from "../../components/ui/Avatar";
import AvatarStack from "../../components/ui/AvatarStack";
import StatusBadge from "../../components/ui/StatusBadge";
import PriorityChip from "../../components/ui/PriorityChip";
import ClarityChip from "../../components/ui/ClarityChip";
import Dropdown from "../../components/ui/Dropdown";
import Field from "./Field";
import { fmtDate, fmtRelative, parseJiraId, jiraUrl } from "../../utils/helpers";
import { PRIORITY, CLARITY, FIELD_LABELS } from "../../constants";
import { fetchTaskHistory } from "../../db";

const TaskDetailPanel = ({
  task, open, onClose, statuses, members, leads, pods, sprints,
  isAdmin, currentUser, onSave, onDelete,
}) => {
  const [draft, setDraft] = useState(task);
  const [history, setHistory] = useState([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => { setDraft(task); setHistory([]); setHistoryOpen(false); }, [task]);

  if (!task || !draft) return null;

  const allPeople = [...leads, ...members];
  const peopleByEmail = Object.fromEntries(allPeople.map((p) => [p.email, p]));
  const owns = task.owners.includes(currentUser.email);
  const canEditStatusRemarks = owns || isAdmin;
  const canEditAll = isAdmin;
  const status = statuses.find((s) => s.id === draft.statusId);
  const dirty = JSON.stringify(draft) !== JSON.stringify(task);

  const update = (patch) => setDraft((d) => ({ ...d, ...patch }));

  const toggleOwner = (email) => {
    setDraft((d) => {
      const has = d.owners.includes(email);
      return { ...d, owners: has ? d.owners.filter((e) => e !== email) : [...d.owners, email] };
    });
  };

  return (
    <ModalShell open={open} onClose={onClose} side="right">
      <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: "var(--line)" }}>
        <div className="flex items-center gap-2">
          <span className="text-[10.5px] font-mono px-1.5 py-0.5 rounded" style={{ background: "var(--surface-2)", color: "var(--ink-2)" }}>
            {task.id.toUpperCase()}
          </span>
          {status && (
            <span className="px-2 py-0.5 rounded text-[11px] font-medium" style={{ background: status.bg, color: status.fg }}>
              {status.name}
            </span>
          )}
          {!canEditStatusRemarks && (
            <span className="text-[10.5px] inline-flex items-center gap-1 px-1.5 py-0.5 rounded" style={{ background: "var(--surface-2)", color: "var(--muted)" }}>
              <Eye size={10} /> read-only
            </span>
          )}
        </div>
        <button onClick={onClose} className="p-1.5 rounded hover:bg-[var(--surface-2)]"><X size={16} /></button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-3">
        <h2 className="font-display text-2xl tracking-tight mb-3" style={{ color: "var(--ink)" }}>
          {task.pod}
          <span className="ml-2 font-body text-sm font-medium" style={{ color: "var(--muted)" }}>
            · {sprints.find((s) => s.id === task.sprintId)?.label}
          </span>
        </h2>

        <Field label="Status">
          {canEditStatusRemarks ? (
            <Dropdown trigger={<StatusBadge status={status} editable />}>
              <div className="py-1">
                {statuses.map((s) => (
                  <button key={s.id} onClick={() => update({ statusId: s.id })} className="w-full text-left px-2 py-1.5 hover:bg-[var(--surface-2)]">
                    <span className="px-1.5 py-0.5 rounded text-[11px] font-medium" style={{ background: s.bg, color: s.fg }}>{s.name}</span>
                  </button>
                ))}
              </div>
            </Dropdown>
          ) : <StatusBadge status={status} />}
        </Field>

        <Field label="Owners">
          {canEditAll ? (
            <Dropdown trigger={
              <button className="inline-flex items-center gap-2 px-2 py-1 rounded-md border text-xs hover:border-[var(--accent)]" style={{ borderColor: "var(--line-2)" }}>
                <AvatarStack names={draft.owners.map((e) => peopleByEmail[e]?.name || e)} size={20} />
                <ChevronDown size={12} />
              </button>
            }>
              <div className="py-1 min-w-[220px]">
                {allPeople.map((p) => {
                  const checked = draft.owners.includes(p.email);
                  return (
                    <label key={p.email} className="flex items-center gap-2 px-2 py-1.5 hover:bg-[var(--surface-2)] cursor-pointer text-sm">
                      <input type="checkbox" checked={checked} onChange={() => toggleOwner(p.email)} />
                      <Avatar name={p.name} size={18} />
                      <span style={{ color: "var(--ink)" }}>{p.name}</span>
                      {leads.find((l) => l.email === p.email) && <ShieldCheck size={11} style={{ color: "var(--accent)" }} />}
                    </label>
                  );
                })}
              </div>
            </Dropdown>
          ) : (
            <div className="flex items-center gap-2 flex-wrap">
              {draft.owners.map((e) => (
                <span key={e} className="inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded" style={{ background: "var(--surface-2)" }}>
                  <Avatar name={peopleByEmail[e]?.name || e} size={18} />
                  <span className="text-[12.5px]" style={{ color: "var(--ink)" }}>{peopleByEmail[e]?.name || e}</span>
                </span>
              ))}
            </div>
          )}
        </Field>

        <Field label="Pod">
          {canEditAll ? (
            <select value={draft.pod} onChange={(e) => update({ pod: e.target.value })} className="bg-transparent border rounded px-2 py-1 text-sm" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }}>
              {pods.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          ) : <span>{draft.pod}</span>}
        </Field>

        <Field label="Jira">
          {canEditAll ? (
            <input type="text" value={draft.jira.join(", ")} onChange={(e) => update({ jira: e.target.value.split(",").map((x) => parseJiraId(x.trim())).filter(Boolean) })}
              className="w-full bg-transparent border rounded px-2 py-1 text-sm" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }} placeholder="NSJ-123, INFN-456" />
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {draft.jira.length === 0 ? <span style={{ color: "var(--muted)" }}>—</span> :
                draft.jira.map((j) => (
                  <a key={j} href={jiraUrl(parseJiraId(j))} target="_blank" rel="noreferrer"
                    className="text-[12px] px-1.5 py-0.5 rounded font-mono inline-flex items-center gap-1 hover:underline"
                    style={{ background: "var(--surface-2)", color: "var(--ink)" }}>
                    {parseJiraId(j)} <ExternalLink size={10} />
                  </a>
                ))}
            </div>
          )}
        </Field>

        <Field label="Priority">
          {canEditAll ? (
            <select value={draft.priority} onChange={(e) => update({ priority: e.target.value })} className="bg-transparent border rounded px-2 py-1 text-sm" style={{ borderColor: "var(--line-2)" }}>
              {Object.keys(PRIORITY).map((p) => <option key={p} value={p}>{PRIORITY[p].label}</option>)}
            </select>
          ) : <PriorityChip value={draft.priority} />}
        </Field>

        <Field label="ETA">
          {canEditAll ? (
            <input type="date" value={draft.eta || ""} onChange={(e) => update({ eta: e.target.value })}
              className="bg-transparent border rounded px-2 py-1 text-sm" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }} />
          ) : <span>{fmtDate(draft.eta)}</span>}
        </Field>

        <Field label="Efforts">
          {canEditAll ? (
            <input type="text" value={draft.efforts} onChange={(e) => update({ efforts: e.target.value })}
              placeholder="hours, story points or free text"
              className="w-full bg-transparent border rounded px-2 py-1 text-sm" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }} />
          ) : <span>{draft.efforts || "—"}</span>}
        </Field>

        <Field label="Developer">
          {canEditAll ? (
            <input type="text" value={draft.developer} onChange={(e) => update({ developer: e.target.value })}
              className="w-full bg-transparent border rounded px-2 py-1 text-sm" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }} />
          ) : <span>{draft.developer || "—"}</span>}
        </Field>

        <Field label="Clarity">
          {canEditAll ? (
            <select value={draft.clarity} onChange={(e) => update({ clarity: e.target.value })} className="bg-transparent border rounded px-2 py-1 text-sm" style={{ borderColor: "var(--line-2)" }}>
              {Object.keys(CLARITY).map((c) => <option key={c} value={c}>{CLARITY[c].label}</option>)}
            </select>
          ) : <ClarityChip value={draft.clarity} />}
        </Field>

        <div className="pt-4">
          <div className="text-[11px] uppercase tracking-widest font-semibold mb-2" style={{ color: "var(--muted)" }}>Remarks</div>
          {canEditStatusRemarks ? (
            <textarea
              value={draft.remarks}
              onChange={(e) => update({ remarks: e.target.value })}
              rows={6}
              className="w-full bg-[var(--surface-2)] rounded-lg p-3 text-[13px] outline-none border focus:border-[var(--accent)] transition"
              style={{ borderColor: "var(--line-2)", color: "var(--ink)" }}
              placeholder="Status notes, blockers, next steps…"
            />
          ) : (
            <p className="whitespace-pre-wrap text-[13px] leading-relaxed" style={{ color: "var(--ink-2)" }}>{draft.remarks || "—"}</p>
          )}
        </div>

        <div className="mt-5 pt-4 border-t" style={{ borderColor: "var(--line)" }}>
          <div className="text-[11px] uppercase tracking-widest font-semibold mb-2" style={{ color: "var(--muted)" }}>Activity</div>
          <ul className="space-y-2 text-[12.5px]" style={{ color: "var(--ink-2)" }}>
            <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--accent)" }} /> Created · {fmtRelative(task.createdAt)} by {peopleByEmail[task.createdBy]?.name || task.createdBy}</li>
            <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--muted)" }} /> Last update · {fmtRelative(task.updatedAt)}{task.updatedBy ? ` by ${peopleByEmail[task.updatedBy]?.name || task.updatedBy}` : ""}</li>
          </ul>

          <button
            onClick={async () => {
              if (!historyOpen && history.length === 0) {
                setLoadingHistory(true);
                try {
                  const h = await fetchTaskHistory(task.id);
                  setHistory(h);
                } catch { /* ignore */ }
                setLoadingHistory(false);
              }
              setHistoryOpen((o) => !o);
            }}
            className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-medium px-2 py-1 rounded hover:bg-[var(--surface-2)] transition"
            style={{ color: "var(--accent)" }}
          >
            <History size={13} />
            {historyOpen ? "Hide history" : "View history"}
            {loadingHistory && <span className="ml-1 animate-pulse">…</span>}
          </button>

          {historyOpen && (
            <div className="mt-2 ml-1 border-l-2 pl-3 space-y-3" style={{ borderColor: "var(--line)" }}>
              {history.length === 0 && !loadingHistory && (
                <p className="text-[12px] py-1" style={{ color: "var(--muted)" }}>No changes recorded yet.</p>
              )}
              {history.map((h) => {
                const who = peopleByEmail[h.changed_by]?.name || h.changed_by;
                const label = FIELD_LABELS[h.field] || h.field;
                const displayVal = (field, val) => {
                  if (!val) return "—";
                  if (field === "statusId") { const s = statuses.find((st) => st.id === val); return s ? s.name : val; }
                  if (field === "owners") return val;
                  return val;
                };
                return (
                  <div key={h.id} className="text-[12px]" style={{ color: "var(--ink-2)" }}>
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <Avatar name={who} size={16} />
                      <span className="font-medium" style={{ color: "var(--ink)" }}>{who}</span>
                      <span style={{ color: "var(--muted)" }}>· {fmtRelative(h.created_at)}</span>
                    </div>
                    <div className="ml-[22px]">
                      Changed <span className="font-medium">{label}</span>
                      <span style={{ color: "var(--muted)" }}> from </span>
                      <span className="line-through opacity-60">{displayVal(h.field, h.old_value)}</span>
                      <span style={{ color: "var(--muted)" }}> → </span>
                      <span className="font-medium">{displayVal(h.field, h.new_value)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="px-5 py-3 border-t flex items-center justify-between gap-2" style={{ borderColor: "var(--line)", background: "var(--surface-2)" }}>
        <div className="text-[11px]" style={{ color: "var(--muted)" }}>
          {dirty ? "You have unsaved changes" : "All changes saved"}
        </div>
        <div className="flex items-center gap-2">
          {isAdmin && (
            <button onClick={() => { onDelete(task.id); onClose(); }} className="px-2.5 py-1.5 rounded-lg text-xs inline-flex items-center gap-1 hover:bg-white" style={{ color: "var(--danger)" }}>
              <Trash2 size={13} /> Delete
            </button>
          )}
          <button onClick={onClose} className="px-3 py-1.5 rounded-lg text-xs border" style={{ borderColor: "var(--line-2)", color: "var(--ink)", background: "white" }}>Cancel</button>
          <button
            disabled={!dirty}
            onClick={() => { onSave({ ...draft, updatedAt: new Date().toISOString() }); onClose(); }}
            className="px-3 py-1.5 rounded-lg text-xs text-white disabled:opacity-50 hover:brightness-110"
            style={{ background: "var(--accent)" }}
          >
            Save changes
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

export default TaskDetailPanel;

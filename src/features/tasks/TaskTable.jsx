import React, { useState, useMemo, useRef, useEffect } from "react";
import { ArrowUp, ArrowDown, ExternalLink, MoreVertical, Pencil, Trash2, X, FileText } from "lucide-react";
import StatusPill from "../../components/ui/StatusPill";
import { getCategoryColor, extractJiraKey, getJiraUrl, timeAgo } from "../../constants/statusColors";

function cmpStr(a, b) { return (a || "").localeCompare(b || "", undefined, { sensitivity: "base" }); }
function cmpDate(a, b) { return (a ? new Date(a).getTime() : 0) - (b ? new Date(b).getTime() : 0); }

// ── Jira linkify in notes ─────────────────────────────────────────────
function linkifyNotes(text) {
  if (!text) return null;
  const parts = [];
  let last = 0, m;
  const re = /\b([A-Z][A-Z0-9]+-\d+)\b/g;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    parts.push(<a key={m.index} href={`https://prima.atlassian.net/browse/${m[1]}`} target="_blank" rel="noopener noreferrer" className="font-mono hover:underline" style={{ color: "var(--accent)" }} onClick={(e) => e.stopPropagation()}>{m[1]}</a>);
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

// ── Notes popup ───────────────────────────────────────────────────────
function NotePopup({ task, onClose }) {
  if (!task) return null;
  return (
    <>
      <div className="fixed inset-0 bg-black/20 z-50" onClick={onClose} />
      <div className="fixed z-50 bg-white rounded-xl shadow-xl" onClick={(e) => e.stopPropagation()}
        style={{ top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 500, maxWidth: "92vw", maxHeight: "70vh", display: "flex", flexDirection: "column" }}>
        <div className="flex items-center justify-between px-4 py-2.5 shrink-0" style={{ borderBottom: "1px solid var(--line)" }}>
          <div className="flex items-center gap-2 min-w-0">
            <FileText size={14} style={{ color: "var(--muted)", flexShrink: 0 }} />
            <span className="text-sm font-semibold truncate" style={{ color: "var(--ink)" }}>{task.Task}</span>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-100 shrink-0" style={{ color: "var(--muted)" }}><X size={15} /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-3">
          <div className="text-[13px] leading-relaxed" style={{ color: "var(--ink)", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
            {linkifyNotes(task.Notes)}
          </div>
        </div>
      </div>
    </>
  );
}

// ── QA Assignee select ────────────────────────────────────────────────
function AssigneeSelect({ value, qaUsers, onSave, onClose }) {
  const ref = useRef(null);
  useEffect(() => { if (ref.current) ref.current.focus(); }, []);
  return (
    <select ref={ref} value={value || ""} onChange={(e) => { e.stopPropagation(); onSave(e.target.value); }}
      onBlur={() => setTimeout(onClose, 120)} onClick={(e) => e.stopPropagation()}
      className="form-select" style={{ height: 24, padding: "0 4px", width: "100%", fontSize: 11, borderColor: "var(--accent)", borderRadius: 3 }}>
      <option value="">Unassigned</option>
      {qaUsers.map((u) => <option key={u.id} value={u.name}>{u.name}</option>)}
    </select>
  );
}

// ── Row menu ──────────────────────────────────────────────────────────
function RowMenu({ task, canDelete, onEdit, onDelete }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const jiraUrl = getJiraUrl(task.Jira);
  useEffect(() => { if (!open) return; const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }; document.addEventListener("mousedown", h); return () => document.removeEventListener("mousedown", h); }, [open]);
  return (
    <div ref={ref} className="relative">
      <button onClick={(e) => { e.stopPropagation(); setOpen(!open); }} className="p-0.5 rounded hover:bg-gray-100 opacity-0 group-hover:opacity-100" style={{ color: "var(--muted)" }}><MoreVertical size={13} /></button>
      {open && (
        <div className="absolute right-0 top-full mt-1 bg-white rounded-lg shadow-lg border py-1 z-20" style={{ borderColor: "var(--line)", minWidth: 130 }}>
          <button onClick={(e) => { e.stopPropagation(); onEdit(); setOpen(false); }} className="w-full text-left px-3 py-1 text-xs hover:bg-gray-50 flex items-center gap-2" style={{ color: "var(--ink-2)" }}><Pencil size={10} /> Edit</button>
          {jiraUrl && <a href={jiraUrl} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)} className="w-full text-left px-3 py-1 text-xs hover:bg-gray-50 flex items-center gap-2 no-underline" style={{ color: "var(--ink-2)", display: "flex" }}><ExternalLink size={10} /> Jira</a>}
          {canDelete && (<><div className="my-0.5" style={{ borderTop: "1px solid var(--line)" }} /><button onClick={(e) => { e.stopPropagation(); if (confirm("Delete?")) onDelete(); setOpen(false); }} className="w-full text-left px-3 py-1 text-xs hover:bg-red-50 flex items-center gap-2" style={{ color: "#DC2626" }}><Trash2 size={10} /> Delete</button></>)}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════
export default function TaskTable({ tasks, users, settings, currentUser, selected, onSelect, onSelectAll, onClickTask, onUpdateTask, onDeleteTask }) {
  const [sort, setSort] = useState({ column: "Task", direction: "asc" });
  const [assigningId, setAssigningId] = useState(null);
  const [noteTask, setNoteTask] = useState(null);

  const qaUsers = useMemo(() => (users || []).filter((u) => u.role === "qa" || u.role === "lead"), [users]);
  const canDelete = currentUser && (currentUser.role === "admin" || currentUser.role === "lead");

  const toggleSort = (col) => setSort((p) => p.column === col ? { column: col, direction: p.direction === "asc" ? "desc" : "asc" } : { column: col, direction: "asc" });

  const sorted = useMemo(() => {
    const c = [...tasks];
    c.sort((a, b) => { const r = sort.column === "Updated At" ? cmpDate(a["Updated At"], b["Updated At"]) : cmpStr(a[sort.column], b[sort.column]); return sort.direction === "asc" ? r : -r; });
    return c;
  }, [tasks, sort]);

  const allSel = tasks.length > 0 && selected.size === tasks.length;
  const someSel = selected.size > 0 && !allSel;
  const arrow = (c) => sort.column !== c ? null : sort.direction === "asc" ? <ArrowUp size={9} className="inline ml-0.5 opacity-40" /> : <ArrowDown size={9} className="inline ml-0.5 opacity-40" />;

  // Column widths matching GoKwik reference: tight, proportional
  // Checkbox(32) | Task(flex) | Category(110) | Jira(75) | QA Assignee(130) | Status(130) | Notes(160) | Actions(32)
  return (
    <>
      <div className="overflow-x-auto rounded-lg bg-white" style={{ border: "1px solid #E5E7EB" }}>
        <table className="w-full" style={{ borderCollapse: "collapse", tableLayout: "fixed", minWidth: 780 }}>
          <colgroup>
            <col style={{ width: 32 }} />
            <col />
            <col style={{ width: 110 }} />
            <col style={{ width: 75 }} />
            <col style={{ width: 135 }} />
            <col style={{ width: 135 }} />
            <col style={{ width: 170 }} />
            <col style={{ width: 32 }} />
          </colgroup>
          <thead>
            <tr style={{ borderBottom: "1px solid #E5E7EB" }}>
              <th style={{ padding: "6px 4px", textAlign: "center", background: "#FAFAFA" }}>
                <input type="checkbox" checked={allSel} ref={(el) => { if (el) el.indeterminate = someSel; }} onChange={onSelectAll} style={{ width: 13, height: 13, cursor: "pointer" }} />
              </th>
              {[
                { k: "Task", l: "TASK", sort: true },
                { k: "Category", l: "CATEGORY", sort: true },
                { k: "Jira", l: "JIRA", sort: false },
                { k: "QA Assignee", l: "QA ASSIGNEE", sort: true },
                { k: "Status", l: "STATUS", sort: true },
                { k: "Notes", l: "NOTES", sort: false },
              ].map((c) => (
                <th key={c.k} onClick={c.sort ? () => toggleSort(c.k) : undefined}
                  style={{ padding: "6px 8px", textAlign: "left", fontSize: 10, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: "#9CA3AF", background: "#FAFAFA", cursor: c.sort ? "pointer" : "default", userSelect: "none", whiteSpace: "nowrap" }}>
                  {c.l}{c.sort && arrow(c.k)}
                </th>
              ))}
              <th style={{ width: 32, background: "#FAFAFA" }} />
            </tr>
          </thead>
          <tbody>
            {sorted.map((task) => {
              const jKey = extractJiraKey(task.Jira);
              const jUrl = getJiraUrl(task.Jira);
              const cc = task.Category ? getCategoryColor(task.Category) : null;
              const qa = task["QA Assignee"];
              const hasNotes = !!(task.Notes && task.Notes.trim());
              const ageDays = task["Updated At"] ? Math.floor((Date.now() - new Date(task["Updated At"]).getTime()) / 86400000) : 0;

              return (
                <tr key={task.id} className="group" style={{ borderBottom: "1px solid #F3F4F6", height: 36 }}>
                  {/* Check */}
                  <td style={{ padding: "0 4px", textAlign: "center", verticalAlign: "middle" }} onClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" checked={selected.has(task.id)} onChange={() => onSelect(task.id)} style={{ width: 13, height: 13, cursor: "pointer" }} />
                  </td>

                  {/* Task */}
                  <td style={{ padding: "0 8px", verticalAlign: "middle", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    <span className="cursor-pointer hover:text-blue-600 transition-colors" style={{ fontSize: 12, fontWeight: 500, color: "var(--ink)" }} onClick={() => onClickTask(task)} title={task.Task}>
                      {task.Task || "Untitled"}
                    </span>
                  </td>

                  {/* Category */}
                  <td style={{ padding: "0 8px", verticalAlign: "middle" }}>
                    {cc ? <span style={{ display: "inline-block", padding: "1px 6px", borderRadius: 3, fontSize: 10, fontWeight: 600, background: cc.bg, color: cc.fg, whiteSpace: "nowrap" }}>{task.Category}</span>
                      : <span style={{ fontSize: 11, color: "#D1D5DB" }}>&mdash;</span>}
                  </td>

                  {/* Jira */}
                  <td style={{ padding: "0 8px", verticalAlign: "middle" }}>
                    {jKey ? (jUrl
                      ? <a href={jUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: 10, fontFamily: "monospace", color: "var(--accent)" }} onClick={(e) => e.stopPropagation()}>{jKey}</a>
                      : <span style={{ fontSize: 10, fontFamily: "monospace", color: "var(--accent)" }}>{jKey}</span>
                    ) : <span style={{ fontSize: 11, color: "#D1D5DB" }}>&mdash;</span>}
                  </td>

                  {/* QA Assignee */}
                  <td style={{ padding: "0 8px", verticalAlign: "middle", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} onClick={(e) => e.stopPropagation()}>
                    {assigningId === task.id ? (
                      <AssigneeSelect value={qa} qaUsers={qaUsers} onSave={(v) => { onUpdateTask(task.id, { "QA Assignee": v }); setAssigningId(null); }} onClose={() => setAssigningId(null)} />
                    ) : (
                      <div className="flex items-center gap-1 cursor-pointer" onClick={() => setAssigningId(task.id)} title={qa || "Click to assign"}>
                        {qa ? (<>
                          <span style={{ width: 18, height: 18, borderRadius: "50%", background: "#3B82F6", color: "white", fontSize: 8, fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{qa.charAt(0).toUpperCase()}</span>
                          <span style={{ fontSize: 11, color: "var(--ink)", overflow: "hidden", textOverflow: "ellipsis" }}>{qa}</span>
                        </>) : <span style={{ fontSize: 11, color: "#D1D5DB" }}>&mdash;</span>}
                      </div>
                    )}
                  </td>

                  {/* Status + aging */}
                  <td style={{ padding: "0 8px", verticalAlign: "middle", whiteSpace: "nowrap" }}>
                    <StatusPill status={task.Status} size="small" />
                    {ageDays >= 2 && <span style={{ marginLeft: 4, fontSize: 9, fontWeight: 600, color: ageDays > 4 ? "#DC2626" : "#D97706" }}>{ageDays}d</span>}
                  </td>

                  {/* Notes */}
                  <td style={{ padding: "0 8px", verticalAlign: "middle", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", cursor: hasNotes ? "pointer" : "default" }}
                    onClick={(e) => { e.stopPropagation(); if (hasNotes) setNoteTask(task); }}>
                    {hasNotes
                      ? <span className="hover:text-blue-600 transition-colors" style={{ fontSize: 11, color: "#6B7280" }}>{task.Notes.replace(/\n/g, " ")}</span>
                      : <span style={{ fontSize: 11, color: "#D1D5DB" }}>&mdash;</span>}
                  </td>

                  {/* Actions */}
                  <td style={{ padding: "0 2px", textAlign: "center", verticalAlign: "middle" }} onClick={(e) => e.stopPropagation()}>
                    <RowMenu task={task} canDelete={canDelete} onEdit={() => onClickTask(task)} onDelete={() => onDeleteTask(task.id)} />
                  </td>
                </tr>
              );
            })}
            {sorted.length === 0 && <tr><td colSpan={8} className="text-center py-10" style={{ color: "#9CA3AF", fontSize: 13 }}>No tasks to display.</td></tr>}
          </tbody>
        </table>
      </div>
      {noteTask && <NotePopup task={noteTask} onClose={() => setNoteTask(null)} />}
    </>
  );
}

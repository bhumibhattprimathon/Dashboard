import React, { useState, useEffect } from "react";
import { X, Plus } from "lucide-react";
import ModalShell from "../../components/ui/ModalShell";
import Avatar from "../../components/ui/Avatar";
import { parseJiraId } from "../../utils/helpers";
import { PRIORITY, CLARITY } from "../../constants";

const NewTaskModal = ({ open, onClose, onCreate, members, leads, pods, statuses, sprints, currentUser }) => {
  const [draft, setDraft] = useState({
    sprintId: sprints.find((s) => s.active)?.id || sprints[0]?.id,
    pod: pods[0],
    owners: [],
    jira: "",
    statusId: statuses[0]?.id,
    priority: "medium",
    eta: "",
    efforts: "",
    developer: "",
    clarity: "medium",
    remarks: "",
  });

  useEffect(() => {
    if (open) {
      setDraft({
        sprintId: sprints.find((s) => s.active)?.id || sprints[0]?.id,
        pod: pods[0],
        owners: [],
        jira: "",
        statusId: statuses[0]?.id,
        priority: "medium",
        eta: "",
        efforts: "",
        developer: "",
        clarity: "medium",
        remarks: "",
      });
    }
  }, [open, sprints, pods, statuses]);

  const allPeople = [...leads, ...members];
  const toggleOwner = (email) => {
    setDraft((d) => ({ ...d, owners: d.owners.includes(email) ? d.owners.filter((e) => e !== email) : [...d.owners, email] }));
  };

  const submit = () => {
    if (draft.owners.length === 0) return;
    const t = {
      ...draft,
      jira: draft.jira.split(",").map((s) => parseJiraId(s.trim())).filter(Boolean),
      createdBy: currentUser.email,
    };
    onCreate(t);
    onClose();
  };

  return (
    <ModalShell open={open} onClose={onClose} side="center" maxWidth="max-w-2xl">
      <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: "var(--line)" }}>
        <h3 className="font-display text-xl" style={{ color: "var(--ink)" }}>New task</h3>
        <button onClick={onClose}><X size={16} /></button>
      </div>

      <div className="p-5 overflow-y-auto grid sm:grid-cols-2 gap-4">
        <div>
          <label className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--muted)" }}>Sprint</label>
          <select value={draft.sprintId} onChange={(e) => setDraft({ ...draft, sprintId: e.target.value })} className="mt-1 w-full bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }}>
            {sprints.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--muted)" }}>Pod</label>
          <select value={draft.pod} onChange={(e) => setDraft({ ...draft, pod: e.target.value })} className="mt-1 w-full bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }}>
            {pods.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--muted)" }}>Owners (one or more)</label>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {allPeople.map((p) => {
              const on = draft.owners.includes(p.email);
              return (
                <button key={p.email} onClick={() => toggleOwner(p.email)}
                  className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border text-xs transition"
                  style={{ borderColor: on ? "var(--accent)" : "var(--line-2)", background: on ? "var(--accent-soft)" : "var(--surface)", color: on ? "var(--accent)" : "var(--ink)" }}>
                  <Avatar name={p.name} size={18} />
                  {p.name}
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--muted)" }}>Jira IDs</label>
          <input value={draft.jira} onChange={(e) => setDraft({ ...draft, jira: e.target.value })} placeholder="NSJ-123, INFN-456"
            className="mt-1 w-full bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }} />
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--muted)" }}>Status</label>
          <select value={draft.statusId} onChange={(e) => setDraft({ ...draft, statusId: e.target.value })} className="mt-1 w-full bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }}>
            {statuses.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--muted)" }}>Priority</label>
          <select value={draft.priority} onChange={(e) => setDraft({ ...draft, priority: e.target.value })} className="mt-1 w-full bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }}>
            {Object.keys(PRIORITY).map((p) => <option key={p} value={p}>{PRIORITY[p].label}</option>)}
          </select>
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--muted)" }}>ETA</label>
          <input type="date" value={draft.eta} onChange={(e) => setDraft({ ...draft, eta: e.target.value })}
            className="mt-1 w-full bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }} />
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--muted)" }}>Efforts</label>
          <input type="text" value={draft.efforts} onChange={(e) => setDraft({ ...draft, efforts: e.target.value })}
            placeholder="4 hrs / 5 sp / free text"
            className="mt-1 w-full bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }} />
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--muted)" }}>Developer</label>
          <input type="text" value={draft.developer} onChange={(e) => setDraft({ ...draft, developer: e.target.value })}
            className="mt-1 w-full bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }} />
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--muted)" }}>Clarity</label>
          <select value={draft.clarity} onChange={(e) => setDraft({ ...draft, clarity: e.target.value })} className="mt-1 w-full bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }}>
            {Object.keys(CLARITY).map((c) => <option key={c} value={c}>{CLARITY[c].label}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--muted)" }}>Remarks</label>
          <textarea rows={3} value={draft.remarks} onChange={(e) => setDraft({ ...draft, remarks: e.target.value })}
            className="mt-1 w-full bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }} />
        </div>
      </div>

      <div className="px-5 py-3 border-t flex items-center justify-end gap-2" style={{ borderColor: "var(--line)" }}>
        <button onClick={onClose} className="px-3 py-1.5 rounded-lg text-xs border" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }}>Cancel</button>
        <button
          onClick={submit}
          disabled={draft.owners.length === 0}
          className="px-3 py-1.5 rounded-lg text-xs text-white inline-flex items-center gap-1 hover:brightness-110 disabled:opacity-50"
          style={{ background: "var(--accent)" }}
        >
          <Plus size={13} /> Create task
        </button>
      </div>
    </ModalShell>
  );
};

export default NewTaskModal;

import React, { useState } from "react";
import { Plus, Trash2, ShieldCheck, ArrowUpRight } from "lucide-react";
import Avatar from "../../components/ui/Avatar";
import { addUser, updateUserRole, deleteUser } from "../../db";

const MembersTab = ({ members, leads, reloadUsers, currentUser }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("member");
  const add = async () => {
    if (!name.trim() || !email.trim()) return;
    const em = email.trim().toLowerCase();
    if (members.find((m) => m.email === em) || leads.find((l) => l.email === em)) return;
    await addUser({ name: name.trim(), email: em, role: role === "admin" ? "admin" : "member" });
    await reloadUsers();
    setName(""); setEmail(""); setRole("member");
  };
  const removeMember = async (em) => {
    const m = members.find((x) => x.email === em);
    if (m) { await deleteUser(m.id); await reloadUsers(); }
  };
  const removeLead = async (em) => {
    const l = leads.find((x) => x.email === em);
    if (l) { await deleteUser(l.id); await reloadUsers(); }
  };
  const promoteToLead = async (em) => {
    const m = members.find((x) => x.email === em);
    if (m) { await updateUserRole(m.id, "admin"); await reloadUsers(); }
  };
  const demoteToMember = async (em) => {
    const l = leads.find((x) => x.email === em);
    if (l) { await updateUserRole(l.id, "member"); await reloadUsers(); }
  };

  return (
    <div className="rounded-xl border" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
      <div className="p-4 border-b" style={{ borderColor: "var(--line)" }}>
        <h3 className="font-display text-lg mb-2" style={{ color: "var(--ink)" }}>Add team member</h3>
        <div className="flex gap-2 flex-wrap items-center">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Display name" className="flex-1 min-w-[140px] bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }} />
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@company.com" className="flex-[2] min-w-[200px] bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)" }} />
          <select value={role} onChange={(e) => setRole(e.target.value)} className="bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm font-medium" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }}>
            <option value="member">Member</option>
            <option value="admin">Lead / Admin</option>
          </select>
          <button onClick={add} className="px-3 py-2 rounded-lg text-white text-xs font-medium inline-flex items-center gap-1.5" style={{ background: "var(--accent)" }}>
            <Plus size={13} /> Add
          </button>
        </div>
      </div>

      <div className="p-3">
        <div className="text-[11px] uppercase tracking-widest font-semibold mb-2 px-1" style={{ color: "var(--muted)" }}>
          Leads <span className="ml-1 font-normal opacity-70">· can edit everything</span>
        </div>
        <ul className="space-y-1 mb-4">
          {leads.map((l) => (
            <li key={l.email} className="flex items-center gap-2 px-2 py-1.5 rounded-lg" style={{ background: "var(--surface-2)" }}>
              <Avatar name={l.name} size={26} />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate" style={{ color: "var(--ink)" }}>{l.name}</div>
                <div className="text-[11px]" style={{ color: "var(--muted)" }}>{l.email}</div>
              </div>
              <ShieldCheck size={14} style={{ color: "var(--accent)" }} />
              {l.email !== currentUser.email && (
                <>
                  <button onClick={() => demoteToMember(l.email)} className="text-[10.5px] px-2 py-1 rounded font-medium hover:bg-white" style={{ color: "var(--ink-2)" }} title="Demote to member">
                    <ArrowUpRight size={13} className="rotate-180" />
                  </button>
                  <button onClick={() => removeLead(l.email)} className="p-1.5 rounded hover:bg-white" style={{ color: "var(--danger)" }}>
                    <Trash2 size={14} />
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
        <div className="text-[11px] uppercase tracking-widest font-semibold mb-2 px-1" style={{ color: "var(--muted)" }}>Members</div>
        <ul className="space-y-1">
          {members.map((m) => (
            <li key={m.email} className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-[var(--surface-2)]">
              <Avatar name={m.name} size={26} />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate" style={{ color: "var(--ink)" }}>{m.name}</div>
                <div className="text-[11px]" style={{ color: "var(--muted)" }}>{m.email}</div>
              </div>
              <button onClick={() => promoteToLead(m.email)} className="text-[10.5px] px-2 py-1 rounded font-medium hover:bg-white inline-flex items-center gap-1" style={{ color: "var(--accent)" }} title="Promote to lead">
                <ShieldCheck size={12} /> Make lead
              </button>
              <button onClick={() => removeMember(m.email)} className="p-1.5 rounded hover:bg-white" style={{ color: "var(--danger)" }}>
                <Trash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default MembersTab;

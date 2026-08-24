import React, { useState } from "react";
import { UserPlus, Download, Trash2, RefreshCw, X, Users, Shield, Upload } from "lucide-react";
import { ROLES, getUsers, registerUser, removeUser, resetUserPassword, generateCredentialsCSV } from "../../store";
import { createUserAPI, deleteUserAPI } from "../../api";
import Avatar from "../../components/ui/Avatar";
import ConfirmDeleteModal from "../../components/ui/ConfirmDeleteModal";

const labelCls = "text-[11px] tracking-widest uppercase font-semibold";

const UserManagement = ({ onReload, onImportCSV }) => {
  const [users, setUsers] = useState(() => getUsers());
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("qa");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [credentials, setCredentials] = useState([]); // { name, email, role, password }
  const [deleteTarget, setDeleteTarget] = useState(null);

  const refresh = () => { setUsers(getUsers()); onReload?.(); };

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setError("");

    const existing = users.find((u) => u.email === email.toLowerCase().trim());
    if (existing) {
      setError("A user with this email already exists.");
      return;
    }

    const password = name.trim().split(/\s+/)[0] + "@prima";
    const { user, plainPassword } = await registerUser({ name: name.trim(), email: email.trim(), role, password });
    // Sync to CSV via API
    createUserAPI({ Name: user.name, Email: user.email, Role: user.role, Password: password }).catch(() => {});
    if (plainPassword) {
      setCredentials((prev) => [...prev, { name: user.name, email: user.email, role: user.role, password: plainPassword }]);
    }
    setName(""); setEmail(""); setRole("qa");
    refresh();
  };

  const handleResetPassword = async (userId) => {
    const newPw = await resetUserPassword(userId);
    if (newPw) {
      const user = users.find((u) => u.id === userId);
      setCredentials((prev) => {
        const filtered = prev.filter((c) => c.email !== user.email);
        return [...filtered, { name: user.name, email: user.email, role: user.role, password: newPw }];
      });
    }
    refresh();
  };

  const handleDeleteUser = (userId) => {
    const u = users.find((x) => x.id === userId);
    removeUser(userId);
    if (u?.email) deleteUserAPI(u.email).catch(() => {});
    setDeleteTarget(null);
    refresh();
  };

  const handleDownloadCSV = () => {
    if (credentials.length === 0) return;
    const csv = generateCredentialsCSV(credentials);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `qa-command-credentials-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const inputStyle = { borderColor: "var(--line-2)", background: "var(--surface-2)", color: "var(--ink)" };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl tracking-tight" style={{ color: "var(--ink)" }}>
            <em className="italic font-normal">Users</em>
          </h1>
          <p className="text-[12.5px] mt-1" style={{ color: "var(--muted)" }}>{users.length} registered user{users.length !== 1 ? "s" : ""}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onImportCSV}
            className="px-3 py-2 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[var(--surface-2)] transition"
            style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>
            <Upload size={14} /> Import CSV
          </button>
          <button onClick={() => setAdding(!adding)}
            className="px-3 py-2 rounded-lg text-white text-xs font-medium inline-flex items-center gap-1.5 hover:brightness-110"
            style={{ background: "var(--accent)" }}>
            <UserPlus size={14} /> Add User
          </button>
        </div>
      </div>

      {/* Add user form */}
      {adding && (
        <form onSubmit={handleAddUser}
          className="rounded-xl border p-4 space-y-3" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
          <div className="flex items-center justify-between">
            <span className={labelCls} style={{ color: "var(--muted)" }}>New User</span>
            <button type="button" onClick={() => setAdding(false)} className="p-1 rounded hover:bg-[var(--surface-2)]">
              <X size={14} style={{ color: "var(--muted)" }} />
            </button>
          </div>
          {error && (
            <p className="text-[12px] px-3 py-2 rounded-lg" style={{ background: "#FEE2E2", color: "#991B1B" }}>{error}</p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name"
              className="px-3 py-2 rounded-lg border text-sm outline-none" style={inputStyle} required />
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@primathon.in" type="email"
              className="px-3 py-2 rounded-lg border text-sm outline-none" style={inputStyle} required />
            <select value={role} onChange={(e) => setRole(e.target.value)}
              className="px-3 py-2 rounded-lg border text-sm outline-none" style={inputStyle}>
              {Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <button type="submit"
            className="px-4 py-2 rounded-lg text-white text-xs font-medium hover:brightness-110"
            style={{ background: "var(--accent)" }}>
            Create User
          </button>
        </form>
      )}

      {/* Credentials banner */}
      {credentials.length > 0 && (
        <div className="rounded-xl border p-4 space-y-3" style={{ background: "#FFFBEB", borderColor: "#FCD34D" }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield size={16} style={{ color: "#92400E" }} />
              <span className="text-[13px] font-semibold" style={{ color: "#92400E" }}>
                New Credentials — Download before leaving!
              </span>
            </div>
            <button onClick={handleDownloadCSV}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-white inline-flex items-center gap-1.5 hover:brightness-110"
              style={{ background: "#92400E" }}>
              <Download size={13} /> Download CSV
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr className="text-left" style={{ color: "#92400E" }}>
                  <th className="pr-3 py-1 font-medium">Name</th>
                  <th className="pr-3 py-1 font-medium">Email</th>
                  <th className="pr-3 py-1 font-medium">Role</th>
                  <th className="pr-3 py-1 font-medium">Password</th>
                </tr>
              </thead>
              <tbody>
                {credentials.map((c, i) => (
                  <tr key={i}>
                    <td className="pr-3 py-1" style={{ color: "#78350F" }}>{c.name}</td>
                    <td className="pr-3 py-1 font-mono" style={{ color: "#78350F" }}>{c.email}</td>
                    <td className="pr-3 py-1" style={{ color: "#78350F" }}>{c.role.toUpperCase()}</td>
                    <td className="pr-3 py-1 font-mono font-semibold" style={{ color: "#991B1B" }}>{c.password}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* User list */}
      <div className="rounded-xl border overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
        <table className="w-full">
          <thead>
            <tr className="text-left text-[10.5px] uppercase tracking-widest border-b" style={{ color: "var(--muted)", borderColor: "var(--line)" }}>
              <th className="px-3 py-2.5 font-medium">User</th>
              <th className="px-3 py-2.5 font-medium">Email</th>
              <th className="px-3 py-2.5 font-medium">Role</th>
              <th className="px-3 py-2.5 font-medium">Joined</th>
              <th className="px-3 py-2.5 font-medium w-24">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 && (
              <tr><td colSpan={5} className="py-12 text-center text-sm" style={{ color: "var(--muted)" }}>
                <Users size={20} className="mx-auto mb-2 opacity-50" /> No users registered yet.
              </td></tr>
            )}
            {users.map((u) => (
              <tr key={u.id} className="border-t hover:bg-[var(--surface-2)] transition" style={{ borderColor: "var(--line)" }}>
                <td className="px-3 py-2.5">
                  <span className="inline-flex items-center gap-2">
                    <Avatar name={u.name} size={24} />
                    <span className="text-[13px] font-medium" style={{ color: "var(--ink)" }}>{u.name}</span>
                  </span>
                </td>
                <td className="px-3 py-2.5 text-[12px] font-mono" style={{ color: "var(--ink-2)" }}>{u.email}</td>
                <td className="px-3 py-2.5">
                  <span className="px-2 py-0.5 rounded text-[10.5px] font-medium"
                    style={{ background: u.role === "admin" ? "#FEE2E2" : u.role === "lead" ? "#DBEAFE" : u.role === "pm" ? "#D1FAE5" : "#F3F4F6",
                             color: u.role === "admin" ? "#991B1B" : u.role === "lead" ? "#1E40AF" : u.role === "pm" ? "#065F46" : "#374151" }}>
                    {ROLES[u.role] || u.role}
                  </span>
                </td>
                <td className="px-3 py-2.5 text-[11px]" style={{ color: "var(--muted)" }}>
                  {u.createdAt ? new Date(u.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "—"}
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-1">
                    <button onClick={() => handleResetPassword(u.id)}
                      className="p-1.5 rounded hover:bg-[var(--surface-2)] transition" title="Reset password">
                      <RefreshCw size={13} style={{ color: "var(--accent)" }} />
                    </button>
                    <button onClick={() => setDeleteTarget(u)}
                      className="p-1.5 rounded hover:bg-red-50 transition" title="Delete user">
                      <Trash2 size={13} style={{ color: "#DC2626" }} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDeleteModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => handleDeleteUser(deleteTarget.id)}
        title={`Delete user "${deleteTarget?.name}"?`}
        message="This user will be permanently removed. They will no longer be able to log in."
      />
    </div>
  );
};

export default UserManagement;

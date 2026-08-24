import React, { useState } from "react";
import { Mail, Lock, AlertCircle} from "lucide-react";
import { authenticateUser } from "../../store";
import { requestPermission } from "../../notifications";

const SetupScreen = ({ onSave }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    setError("");
    setLoading(true);
    try {
      const user = await authenticateUser(email, password);
      if (!user) { setError("Invalid email or password."); setLoading(false); return; }
      // Skip notification prompt, go straight in
      await requestPermission().catch(() => {});
      onSave(user);
    } catch { setError("Authentication failed."); }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "var(--bg)" }}>
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <img src="/logo.svg" alt="Primathon" className="h-10 mx-auto mb-4 object-contain" />
          <h1 className="font-display text-3xl tracking-tight" style={{ color: "var(--ink)" }}>
            <em className="italic font-normal">QA</em> Command
          </h1>
          <p className="text-[13px] mt-2" style={{ color: "var(--muted)" }}>
            Sign in with your credentials.
          </p>
        </div>

        <form onSubmit={handleLogin}
          className="rounded-2xl border p-6 space-y-4"
          style={{ background: "var(--surface)", borderColor: "var(--line)" }}>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg text-[12.5px]" style={{ background: "#FEE2E2", color: "#991B1B" }}>
              <AlertCircle size={14} className="shrink-0" /> {error}
            </div>
          )}

          <div>
            <label className="text-[11px] tracking-widest uppercase font-semibold" style={{ color: "var(--muted)" }}>Email</label>
            <div className="mt-1 flex items-center gap-2 px-3 rounded-lg border" style={{ borderColor: "var(--line-2)", background: "var(--surface-2)" }}>
              <Mail size={14} style={{ color: "var(--muted)" }} />
              <input value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="you@primathon.in" className="flex-1 bg-transparent py-2.5 text-sm outline-none"
                style={{ color: "var(--ink)" }} type="email" autoFocus />
            </div>
          </div>

          <div>
            <label className="text-[11px] tracking-widest uppercase font-semibold" style={{ color: "var(--muted)" }}>Password</label>
            <div className="mt-1 flex items-center gap-2 px-3 rounded-lg border" style={{ borderColor: "var(--line-2)", background: "var(--surface-2)" }}>
              <Lock size={14} style={{ color: "var(--muted)" }} />
              <input value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password" className="flex-1 bg-transparent py-2.5 text-sm outline-none"
                style={{ color: "var(--ink)" }} type="password" />
            </div>
          </div>

          <button type="submit" disabled={loading || !email.trim() || !password.trim()}
            className="w-full px-4 py-2.5 rounded-lg text-white text-sm font-medium hover:brightness-110 transition disabled:opacity-40"
            style={{ background: "var(--accent)" }}>
            {loading ? "Signing in…" : "Sign In"}
          </button>

          <p className="text-[11px] text-center" style={{ color: "var(--muted)" }}>
            Contact your admin if you don't have credentials.
          </p>
        </form>
      </div>
    </div>
  );
};

export default SetupScreen;

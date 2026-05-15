import React, { useState } from "react";
import {
  Mail, ArrowUpRight, AlertCircle, Sparkles, ShieldCheck,
} from "lucide-react";
import { loginByEmail } from "../../db";
import Avatar from "../ui/Avatar";

const LoginScreen = ({ leads, members, onLogin }) => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const [loading, setLoading] = useState(false);

  const tryLogin = async (val) => {
    const v = val.trim().toLowerCase();
    if (!v) return setError("Enter your email to continue.");
    setLoading(true);
    try {
      const user = await loginByEmail(v);
      if (user) return onLogin(user);
      setError("Email not registered. Ask your lead to add you.");
    } catch {
      setError("Connection error. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-5 py-10" style={{ background: "var(--bg)" }}>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-6 px-3 py-1 rounded-full border" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <Sparkles size={13} style={{ color: "var(--accent)" }} />
            <span className="text-[11px] tracking-widest font-medium" style={{ color: "var(--ink-2)" }}>
              FOR QA &amp; SDET TEAMS
            </span>
          </div>
          <h1 className="font-display text-5xl sm:text-6xl leading-[1.05] tracking-tight" style={{ color: "var(--ink)" }}>
            <em className="italic font-normal">Goal</em><br />
            Tracker
          </h1>
          <p className="mt-4 text-sm font-body" style={{ color: "var(--ink-2)" }}>
            Allocations, statuses and analytics — in one place.
          </p>
        </div>

        <div className="rounded-2xl border p-5 sm:p-6" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
          <label className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--ink-2)" }}>
            Sign in with email
          </label>
          <form
            onSubmit={(e) => { e.preventDefault(); tryLogin(email); }}
            className="mt-2 flex items-stretch gap-2"
          >
            <div className="flex-1 flex items-center gap-2 px-3 rounded-xl border focus-within:border-[var(--accent)] transition" style={{ borderColor: "var(--line-2)", background: "var(--surface-2)" }}>
              <Mail size={15} style={{ color: "var(--muted)" }} />
              <input
                type="email"
                autoFocus
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(""); }}
                placeholder="you@company.com"
                className="flex-1 bg-transparent py-3 text-sm outline-none font-body"
                style={{ color: "var(--ink)" }}
              />
            </div>
            <button
              type="submit"
              className="px-4 rounded-xl text-white text-sm font-medium font-body inline-flex items-center gap-1.5 transition hover:brightness-110"
              style={{ background: "var(--accent)" }}
            >
              Enter <ArrowUpRight size={15} />
            </button>
          </form>
          {error && (
            <div className="mt-3 text-xs flex items-center gap-1.5" style={{ color: "var(--danger)" }}>
              <AlertCircle size={13} /> {error}
            </div>
          )}

          <div className="mt-6">
            <div className="text-[11px] uppercase tracking-widest font-semibold mb-2" style={{ color: "var(--ink-2)" }}>
              Quick sign in <span className="font-normal opacity-70">(demo)</span>
            </div>
            <div className="space-y-3">
              <div>
                <div className="text-[10.5px] mb-1.5" style={{ color: "var(--muted)" }}>LEADS</div>
                <div className="flex flex-wrap gap-1.5">
                  {leads.map((l) => (
                    <button
                      key={l.email}
                      onClick={() => tryLogin(l.email)}
                      className="text-xs px-2.5 py-1.5 rounded-lg border inline-flex items-center gap-2 hover:border-[var(--accent)] transition"
                      style={{ borderColor: "var(--line-2)", color: "var(--ink)", background: "var(--surface-2)" }}
                    >
                      <Avatar name={l.name} size={18} />
                      {l.name}
                      <ShieldCheck size={11} style={{ color: "var(--accent)" }} />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-[10.5px] mb-1.5" style={{ color: "var(--muted)" }}>MEMBERS</div>
                <div className="flex flex-wrap gap-1.5">
                  {members.map((m) => (
                    <button
                      key={m.email}
                      onClick={() => tryLogin(m.email)}
                      className="text-xs px-2.5 py-1.5 rounded-lg border inline-flex items-center gap-2 hover:border-[var(--accent)] transition"
                      style={{ borderColor: "var(--line-2)", color: "var(--ink)", background: "var(--surface-2)" }}
                    >
                      <Avatar name={m.name} size={18} />
                      {m.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-5 text-center text-[11px]" style={{ color: "var(--muted)" }}>
          Connected to Supabase
        </p>
      </div>
    </div>
  );
};

export default LoginScreen;

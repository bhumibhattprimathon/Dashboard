import React from "react";
import {
  Calendar, ChevronDown, Check, LogOut, Layers, CircleDot, ShieldCheck, Users,
} from "lucide-react";
import Avatar from "../ui/Avatar";
import Dropdown from "../ui/Dropdown";

const TopBar = ({
  user, sprints, currentSprintId, onSprintChange, activeMembers,
  onLogout, onOpenMobileNav,
}) => {
  const sprint = sprints.find((s) => s.id === currentSprintId);
  return (
    <header
      className="sticky top-0 z-20 border-b"
      style={{ background: "var(--surface)", borderColor: "var(--line)" }}
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-14 flex items-center gap-3">
        <button
          className="lg:hidden -ml-1 p-1.5 rounded-md hover:bg-[var(--surface-2)]"
          onClick={onOpenMobileNav}
          aria-label="Menu"
        >
          <Layers size={18} style={{ color: "var(--ink)" }} />
        </button>

        <button onClick={onLogout} className="flex items-center gap-2 mr-2 cursor-pointer hover:opacity-80 transition" title="Back to login">
          <div className="w-7 h-7 rounded-md flex items-center justify-center" style={{ background: "var(--ink)" }}>
            <CircleDot size={14} color="#F7F4EE" />
          </div>
          <div className="leading-none hidden sm:block">
            <div className="font-display text-[17px] tracking-tight" style={{ color: "var(--ink)" }}>
              <em className="italic font-normal">Goal</em> Tracker
            </div>
          </div>
        </button>

        <div className="flex-1 flex justify-center sm:justify-start">
          <Dropdown
            trigger={
              <button className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-lg border hover:border-[var(--accent)] transition text-[13px] font-body"
                style={{ borderColor: "var(--line-2)", background: "var(--surface-2)", color: "var(--ink)" }}>
                <Calendar size={13} />
                <span className="font-medium">{sprint ? sprint.label : "No sprint"}</span>
                <ChevronDown size={13} />
              </button>
            }
          >
            <div className="py-1">
              {sprints.map((s) => (
                <button
                  key={s.id}
                  onClick={() => onSprintChange(s.id)}
                  className="w-full text-left px-3 py-2 hover:bg-[var(--surface-2)] flex items-center justify-between gap-3"
                >
                  <span className="text-sm" style={{ color: "var(--ink)" }}>{s.label}</span>
                  {s.id === currentSprintId && <Check size={14} style={{ color: "var(--accent)" }} />}
                </button>
              ))}
            </div>
          </Dropdown>
        </div>

        <div className="hidden sm:flex items-center gap-2 mr-2">
          <span className="text-[11px] font-medium tracking-wider uppercase" style={{ color: "var(--muted)" }}>
            Active
          </span>
          <div className="flex -space-x-1.5">
            {activeMembers.map((m) => (
              <div key={m.email} className="relative" title={`${m.name} · editing`}>
                <Avatar name={m.name} size={22} ring />
                <span className="absolute -right-0.5 -bottom-0.5 w-2 h-2 rounded-full ring-2 ring-white" style={{ background: "#10B981" }} />
              </div>
            ))}
          </div>
        </div>

        <Dropdown
          align="right"
          trigger={
            <button className="inline-flex items-center gap-2 pl-1 pr-2 py-1 rounded-full border hover:border-[var(--accent)] transition" style={{ borderColor: "var(--line-2)" }}>
              <Avatar name={user.name} size={24} />
              <span className="text-[13px] font-medium hidden sm:block" style={{ color: "var(--ink)" }}>{user.name}</span>
              {user.role === "admin" && <ShieldCheck size={12} style={{ color: "var(--accent)" }} />}
              <ChevronDown size={12} style={{ color: "var(--muted)" }} />
            </button>
          }
        >
          <div className="py-1 min-w-[200px]">
            <div className="px-3 py-2 border-b" style={{ borderColor: "var(--line)" }}>
              <div className="text-sm font-medium" style={{ color: "var(--ink)" }}>{user.name}</div>
              <div className="text-[11px]" style={{ color: "var(--muted)" }}>{user.email}</div>
              <div className="mt-1 inline-flex items-center gap-1 text-[10.5px] font-medium px-1.5 py-0.5 rounded"
                style={{ background: user.role === "admin" ? "#FFF1EA" : "#F0F0F0", color: user.role === "admin" ? "var(--accent)" : "var(--ink-2)" }}>
                {user.role === "admin" ? <ShieldCheck size={10} /> : <Users size={10} />}
                {user.role === "admin" ? "LEAD" : "MEMBER"}
              </div>
            </div>
            <button onClick={onLogout} className="w-full text-left px-3 py-2 hover:bg-[var(--surface-2)] flex items-center gap-2 text-sm" style={{ color: "var(--ink)" }}>
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </Dropdown>
      </div>
    </header>
  );
};

export default TopBar;

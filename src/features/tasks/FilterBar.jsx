import React from "react";
import { Search, Plus, X, Filter, Eye, EyeOff } from "lucide-react";
import Avatar from "../../components/ui/Avatar";
import PriorityChip from "../../components/ui/PriorityChip";
import Dropdown from "../../components/ui/Dropdown";
import { PRIORITY } from "../../constants";

const FilterBar = ({
  query, setQuery, filters, setFilters, members, pods, statuses, isAdmin,
  showMyToggle, myOnly, setMyOnly, onAdd,
}) => {
  const toggle = (key, val) => {
    setFilters((f) => {
      const cur = new Set(f[key]);
      cur.has(val) ? cur.delete(val) : cur.add(val);
      return { ...f, [key]: [...cur] };
    });
  };
  const reset = () => setFilters({ pods: [], statuses: [], priorities: [], owners: [] });
  const activeCount = filters.pods.length + filters.statuses.length + filters.priorities.length + filters.owners.length;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex-1 min-w-[180px] flex items-center gap-2 px-3 rounded-lg border" style={{ borderColor: "var(--line-2)", background: "var(--surface)" }}>
        <Search size={14} style={{ color: "var(--muted)" }} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search Jira ID, remarks, owner…"
          className="flex-1 bg-transparent py-2 text-sm outline-none"
          style={{ color: "var(--ink)" }}
        />
        {query && (
          <button onClick={() => setQuery("")} className="text-[var(--muted)] hover:text-[var(--ink)]">
            <X size={14} />
          </button>
        )}
      </div>

      {showMyToggle && (
        <button
          onClick={() => setMyOnly((v) => !v)}
          className="px-3 py-2 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition"
          style={{
            borderColor: myOnly ? "var(--accent)" : "var(--line-2)",
            background: myOnly ? "var(--accent-soft)" : "var(--surface)",
            color: myOnly ? "var(--accent)" : "var(--ink-2)",
          }}
        >
          {myOnly ? <Eye size={13} /> : <EyeOff size={13} />}
          {myOnly ? "My tasks" : "All tasks"}
        </button>
      )}

      <Dropdown
        trigger={
          <button className="px-3 py-2 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5"
            style={{ borderColor: "var(--line-2)", background: "var(--surface)", color: "var(--ink-2)" }}>
            <Filter size={13} /> Filter
            {activeCount > 0 && (
              <span className="ml-1 text-[10px] px-1.5 py-0.5 rounded" style={{ background: "var(--accent)", color: "white" }}>{activeCount}</span>
            )}
          </button>
        }
      >
        <div className="w-[260px] max-h-[60vh] overflow-y-auto p-2">
          <div className="px-2 py-1 text-[10.5px] tracking-widest uppercase font-semibold" style={{ color: "var(--muted)" }}>Pod</div>
          {pods.map((p) => (
            <label key={p} className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-[var(--surface-2)] cursor-pointer text-sm">
              <input type="checkbox" checked={filters.pods.includes(p)} onChange={() => toggle("pods", p)} />
              <span style={{ color: "var(--ink)" }}>{p}</span>
            </label>
          ))}
          <div className="mt-2 px-2 py-1 text-[10.5px] tracking-widest uppercase font-semibold" style={{ color: "var(--muted)" }}>Status</div>
          {statuses.map((s) => (
            <label key={s.id} className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-[var(--surface-2)] cursor-pointer text-sm">
              <input type="checkbox" checked={filters.statuses.includes(s.id)} onChange={() => toggle("statuses", s.id)} />
              <span className="px-1.5 py-0.5 rounded text-[11px] font-medium" style={{ background: s.bg, color: s.fg }}>{s.name}</span>
            </label>
          ))}
          <div className="mt-2 px-2 py-1 text-[10.5px] tracking-widest uppercase font-semibold" style={{ color: "var(--muted)" }}>Priority</div>
          {Object.keys(PRIORITY).map((p) => (
            <label key={p} className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-[var(--surface-2)] cursor-pointer text-sm">
              <input type="checkbox" checked={filters.priorities.includes(p)} onChange={() => toggle("priorities", p)} />
              <PriorityChip value={p} />
            </label>
          ))}
          {isAdmin && (
            <>
              <div className="mt-2 px-2 py-1 text-[10.5px] tracking-widest uppercase font-semibold" style={{ color: "var(--muted)" }}>QA</div>
              {members.map((m) => (
                <label key={m.email} className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-[var(--surface-2)] cursor-pointer text-sm">
                  <input type="checkbox" checked={filters.owners.includes(m.email)} onChange={() => toggle("owners", m.email)} />
                  <Avatar name={m.name} size={18} />
                  <span style={{ color: "var(--ink)" }}>{m.name}</span>
                </label>
              ))}
            </>
          )}
          {activeCount > 0 && (
            <button onClick={reset} className="mt-2 w-full text-xs px-2 py-1.5 rounded hover:bg-[var(--surface-2)] text-left" style={{ color: "var(--accent)" }}>
              Clear filters
            </button>
          )}
        </div>
      </Dropdown>

      {isAdmin && (
        <button
          onClick={onAdd}
          className="ml-auto px-3 py-2 rounded-lg text-white text-xs font-medium inline-flex items-center gap-1.5 hover:brightness-110"
          style={{ background: "var(--accent)" }}
        >
          <Plus size={14} /> New task
        </button>
      )}
    </div>
  );
};

export default FilterBar;

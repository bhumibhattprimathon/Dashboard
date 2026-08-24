import React from "react";
import { Search, X, Filter, RefreshCw, ChevronDown } from "lucide-react";
import Dropdown from "../../components/ui/Dropdown";

const SheetFilterBar = ({
  query, setQuery,
  headers, columnTypes, rows,
  filters, setFilters,
  onRefresh, refreshing,
}) => {
  // Build filterable columns: status, priority, assignee, plus any column with < 20 unique values
  const filterableColumns = [];
  headers.forEach((h, i) => {
    const type = columnTypes[h];
    if (type === "status" || type === "priority" || type === "assignee") {
      const values = [...new Set(rows.map((r) => (r[i] || "").trim()).filter(Boolean))].sort();
      if (values.length > 0) filterableColumns.push({ header: h, index: i, values });
    } else if (type === "text") {
      const values = [...new Set(rows.map((r) => (r[i] || "").trim()).filter(Boolean))].sort();
      if (values.length > 1 && values.length <= 20) {
        filterableColumns.push({ header: h, index: i, values });
      }
    }
  });

  const toggle = (header, val) => {
    setFilters((f) => {
      const cur = new Set(f[header] || []);
      cur.has(val) ? cur.delete(val) : cur.add(val);
      return { ...f, [header]: [...cur] };
    });
  };

  const reset = () => setFilters({});
  const activeCount = Object.values(filters).reduce((sum, arr) => sum + arr.length, 0);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex-1 min-w-[180px] flex items-center gap-2 px-3 rounded-lg border" style={{ borderColor: "var(--line-2)", background: "var(--surface)" }}>
        <Search size={14} style={{ color: "var(--muted)" }} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search across all columns..."
          className="flex-1 bg-transparent py-2 text-sm outline-none"
          style={{ color: "var(--ink)" }}
        />
        {query && (
          <button onClick={() => setQuery("")} className="text-[var(--muted)] hover:text-[var(--ink)]">
            <X size={14} />
          </button>
        )}
      </div>

      {filterableColumns.length > 0 && (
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
          <div className="w-[280px] max-h-[60vh] overflow-y-auto p-2">
            {filterableColumns.map((col) => (
              <div key={col.header}>
                <div className="px-2 py-1 mt-1 text-[10.5px] tracking-widest uppercase font-semibold" style={{ color: "var(--muted)" }}>
                  {col.header}
                </div>
                {col.values.map((v) => (
                  <label key={v} className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-[var(--surface-2)] cursor-pointer text-sm">
                    <input type="checkbox" checked={(filters[col.header] || []).includes(v)} onChange={() => toggle(col.header, v)} />
                    <span className="truncate" style={{ color: "var(--ink)" }}>{v}</span>
                  </label>
                ))}
              </div>
            ))}
            {activeCount > 0 && (
              <button onClick={reset} className="mt-2 w-full text-xs px-2 py-1.5 rounded hover:bg-[var(--surface-2)] text-left" style={{ color: "var(--accent)" }}>
                Clear filters
              </button>
            )}
          </div>
        </Dropdown>
      )}

      <button
        onClick={onRefresh}
        disabled={refreshing}
        className="px-3 py-2 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition hover:bg-[var(--surface-2)]"
        style={{ borderColor: "var(--line-2)", background: "var(--surface)", color: "var(--ink-2)" }}
      >
        <RefreshCw size={13} className={refreshing ? "animate-spin" : ""} />
        {refreshing ? "Refreshing..." : "Refresh"}
      </button>
    </div>
  );
};

export default SheetFilterBar;

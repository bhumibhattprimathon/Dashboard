import React, { useState } from "react";
import { ArrowUpDown, ArrowUp, ArrowDown, ExternalLink, ChevronRight } from "lucide-react";
import { colorForValue } from "../../sheets";

const CellRenderer = ({ value, type }) => {
  if (!value) return <span style={{ color: "var(--muted)" }}>—</span>;

  switch (type) {
    case "url":
      return (
        <a
          href={value}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1 text-[11.5px] font-mono hover:underline truncate max-w-[200px]"
          style={{ color: "var(--accent)" }}
        >
          {(() => {
            try { return new URL(value).hostname; } catch { return value; }
          })()}
          <ExternalLink size={10} />
        </a>
      );

    case "email":
      return (
        <span className="text-[12px] font-mono" style={{ color: "var(--ink-2)" }}>
          {value}
        </span>
      );

    case "date": {
      const d = new Date(value);
      if (isNaN(d.getTime())) return <span className="text-[12.5px]" style={{ color: "var(--ink)" }}>{value}</span>;
      return (
        <span className="text-[12.5px]" style={{ color: "var(--ink)" }}>
          {d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
        </span>
      );
    }

    case "status":
    case "priority": {
      const { bg, fg } = colorForValue(value);
      return (
        <span
          className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium"
          style={{ background: bg, color: fg }}
        >
          {value}
        </span>
      );
    }

    case "assignee":
      return (
        <span className="text-[12.5px] font-medium" style={{ color: "var(--ink)" }}>
          {value}
        </span>
      );

    default:
      return (
        <span className="text-[12.5px] line-clamp-2" style={{ color: "var(--ink)" }}>
          {value}
        </span>
      );
  }
};

const SheetTable = ({ headers, rows, columnTypes, onRowClick }) => {
  const [sortCol, setSortCol] = useState(null);
  const [sortDir, setSortDir] = useState("asc");

  const handleSort = (idx) => {
    if (sortCol === idx) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortCol(idx);
      setSortDir("asc");
    }
  };

  const sortedRows = React.useMemo(() => {
    if (sortCol === null) return rows;
    return [...rows].sort((a, b) => {
      const va = (a[sortCol] || "").toLowerCase();
      const vb = (b[sortCol] || "").toLowerCase();
      // try numeric sort
      const na = parseFloat(va);
      const nb = parseFloat(vb);
      if (!isNaN(na) && !isNaN(nb)) {
        return sortDir === "asc" ? na - nb : nb - na;
      }
      // try date sort
      const type = columnTypes[headers[sortCol]];
      if (type === "date") {
        const da = new Date(a[sortCol]).getTime() || 0;
        const db = new Date(b[sortCol]).getTime() || 0;
        return sortDir === "asc" ? da - db : db - da;
      }
      // string sort
      return sortDir === "asc" ? va.localeCompare(vb) : vb.localeCompare(va);
    });
  }, [rows, sortCol, sortDir, columnTypes, headers]);

  if (headers.length === 0) {
    return (
      <div className="text-center py-16" style={{ color: "var(--muted)" }}>
        <p className="text-sm">No data to display</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
      <table className="w-full text-left">
        <thead>
          <tr style={{ borderBottom: "2px solid var(--line)" }}>
            <th className="pl-3 pr-2 py-3 text-[10.5px] tracking-widest uppercase font-semibold" style={{ color: "var(--muted)", width: 36 }}>
              #
            </th>
            {headers.map((h, i) => (
              <th
                key={h + i}
                onClick={() => handleSort(i)}
                className="px-2 py-3 text-[10.5px] tracking-widest uppercase font-semibold cursor-pointer hover:bg-[var(--surface-2)] transition select-none"
                style={{ color: "var(--muted)", minWidth: 100 }}
              >
                <span className="inline-flex items-center gap-1">
                  {h}
                  {sortCol === i ? (
                    sortDir === "asc" ? <ArrowUp size={11} /> : <ArrowDown size={11} />
                  ) : (
                    <ArrowUpDown size={11} className="opacity-30" />
                  )}
                </span>
              </th>
            ))}
            <th style={{ width: 28 }} />
          </tr>
        </thead>
        <tbody>
          {sortedRows.length === 0 ? (
            <tr>
              <td colSpan={headers.length + 2} className="text-center py-12 text-sm" style={{ color: "var(--muted)" }}>
                No matching rows
              </td>
            </tr>
          ) : (
            sortedRows.map((row, ri) => (
              <tr
                key={ri}
                onClick={() => onRowClick && onRowClick(row, ri)}
                className="cursor-pointer group transition hover:bg-[var(--surface-2)]"
                style={{ borderTop: "1px solid var(--line)" }}
              >
                <td className="pl-3 pr-2 py-3 align-top">
                  <span className="text-[10.5px] font-mono" style={{ color: "var(--muted)" }}>{ri + 1}</span>
                </td>
                {headers.map((h, ci) => (
                  <td key={h + ci} className="px-2 py-3 align-top">
                    <CellRenderer value={row[ci]} type={columnTypes[h]} />
                  </td>
                ))}
                <td className="pr-3 pl-2 py-3 align-top">
                  <ChevronRight size={14} style={{ color: "var(--muted)" }} className="opacity-0 group-hover:opacity-100 transition" />
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default SheetTable;

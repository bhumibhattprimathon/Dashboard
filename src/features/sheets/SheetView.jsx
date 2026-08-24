import React, { useState, useMemo } from "react";
import { FileSpreadsheet, AlertCircle } from "lucide-react";
import SheetFilterBar from "./SheetFilterBar";
import SheetTable from "./SheetTable";
import RowDetailPanel from "./RowDetailPanel";

const SheetView = ({ sheet, data, columnTypes, onRefresh, refreshing, error }) => {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState({});
  const [selectedRow, setSelectedRow] = useState(null);

  const { headers, rows } = data || { headers: [], rows: [] };

  const filteredRows = useMemo(() => {
    let result = rows;

    // Apply column filters
    const activeFilters = Object.entries(filters).filter(([, vals]) => vals.length > 0);
    if (activeFilters.length > 0) {
      result = result.filter((row) =>
        activeFilters.every(([header, vals]) => {
          const colIndex = headers.indexOf(header);
          if (colIndex === -1) return true;
          return vals.includes((row[colIndex] || "").trim());
        })
      );
    }

    // Apply search query
    if (query.trim()) {
      const q = query.toLowerCase();
      result = result.filter((row) =>
        row.some((cell) => (cell || "").toLowerCase().includes(q))
      );
    }

    return result;
  }, [rows, filters, query, headers]);

  if (!data && !error) {
    return (
      <div className="text-center py-20" style={{ color: "var(--muted)" }}>
        <FileSpreadsheet size={40} className="mx-auto mb-3 opacity-30" />
        <p className="text-sm font-medium">Loading sheet data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl tracking-tight" style={{ color: "var(--ink)" }}>
            <em className="italic font-normal">{sheet.name}</em>
          </h1>
          <p className="text-[12.5px] mt-1" style={{ color: "var(--muted)" }}>
            {filteredRows.length} of {rows.length} rows &middot; {headers.length} columns
            {sheet.lastFetched && (
              <> &middot; updated {new Date(sheet.lastFetched).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</>
            )}
          </p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl border" style={{ background: "#FEF2F2", borderColor: "#FECACA", color: "#991B1B" }}>
          <AlertCircle size={16} />
          <span className="text-sm">{error}</span>
        </div>
      )}

      {/* Filters */}
      <SheetFilterBar
        query={query}
        setQuery={setQuery}
        headers={headers}
        columnTypes={columnTypes}
        rows={rows}
        filters={filters}
        setFilters={setFilters}
        onRefresh={onRefresh}
        refreshing={refreshing}
      />

      {/* Table */}
      <SheetTable
        headers={headers}
        rows={filteredRows}
        columnTypes={columnTypes}
        onRowClick={(row) => setSelectedRow(row)}
      />

      {/* Row detail panel */}
      <RowDetailPanel
        open={!!selectedRow}
        onClose={() => setSelectedRow(null)}
        row={selectedRow}
        headers={headers}
        columnTypes={columnTypes}
      />
    </div>
  );
};

export default SheetView;

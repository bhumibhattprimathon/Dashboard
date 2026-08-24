import React, { useState, useMemo, useEffect, useCallback } from "react";
import { Search, X, Plus, Inbox, ArrowUpDown, LayoutGrid, List, FileSpreadsheet, RefreshCw, Loader2, AlertCircle, ExternalLink, Download, Trash2, Settings, Upload, Filter } from "lucide-react";
import { getTaskStates, PRIORITIES, MODULES, getUserById, getTaskSLA, exportTasksCSV } from "../../store";
import { parseGoogleSheetUrl, fetchSheet, detectColumnTypes, colorForValue } from "../../sheets";
import { saveDataset, exportAsCSV } from "../../lib/csvDB";
import Dropdown from "../../components/ui/Dropdown";
import Avatar from "../../components/ui/Avatar";
import ConfirmDeleteModal from "../../components/ui/ConfirmDeleteModal";
import StatusManager from "../admin/StatusManager";
import ModalShell from "../../components/ui/ModalShell";

const priorityEntries = Object.entries(PRIORITIES);
const fmtRel = (iso) => {
  if (!iso) return "—";
  const d = (Date.now() - new Date(iso).getTime()) / 1000;
  if (d < 60) return "just now";
  if (d < 3600) return `${Math.floor(d / 60)}m ago`;
  if (d < 86400) return `${Math.floor(d / 3600)}h ago`;
  return `${Math.floor(d / 86400)}d ago`;
};

const SlaChip = ({ task }) => {
  const sla = getTaskSLA(task);
  const color = sla.urgency === "critical" ? "#EF4444" : sla.urgency === "warning" ? "#F59E0B" : "#10B981";
  const hrs = Math.max(0, Math.floor(sla.remaining / 3600000));
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-medium" style={{ color }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
      {sla.breached ? "Breached" : `${hrs}h`}
    </span>
  );
};

const StateBadge = ({ state }) => {
  const allStates = getTaskStates();
  const s = allStates[state];
  if (!s) return null;
  return <span className="px-2 py-0.5 rounded text-[11px] font-medium whitespace-nowrap" style={{ background: s.bg, color: s.fg }}>{s.label}</span>;
};

const PriBadge = ({ pri }) => {
  const p = PRIORITIES[pri];
  if (!p) return null;
  return <span className="px-1.5 py-0.5 rounded text-[10.5px] font-medium whitespace-nowrap" style={{ background: p.bg, color: p.fg }}>{p.label}</span>;
};

// ── Sheet URL persistence ─────────────────────────────────────────────
const SHEET_URL_KEY = "qadash_connected_sheet_url";
function getSavedSheetUrl() {
  try { return localStorage.getItem(SHEET_URL_KEY) || ""; } catch { return ""; }
}
function saveSheetUrl(url) {
  if (url) localStorage.setItem(SHEET_URL_KEY, url);
  else localStorage.removeItem(SHEET_URL_KEY);
}

const TasksView = ({ tasks, currentUser, users, onTransition, onOpenTask, onCreateTask, onImportSheet, onDeleteTask, onImportCSV }) => {
  const [view, setView] = useState(() => {
    const saved = getSavedSheetUrl();
    return saved ? "sheet" : "kanban";
  });
  const [query, setQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showStatusMgr, setShowStatusMgr] = useState(false);
  const [stateFilter, setStateFilter] = useState("");
  const [moduleFilter, setModuleFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [assigneeFilter, setAssigneeFilter] = useState("");
  const [sortCol, setSortCol] = useState("updatedAt");
  const [sortAsc, setSortAsc] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // ── Sheet state ──────────────────────────────────────────────────────
  const [sheetUrl, setSheetUrl] = useState(getSavedSheetUrl);
  const [sheetData, setSheetData] = useState(null);
  const [sheetLoading, setSheetLoading] = useState(false);
  const [sheetError, setSheetError] = useState("");
  const [sheetSearch, setSheetSearch] = useState("");
  const [sheetSortCol, setSheetSortCol] = useState(null);
  const [sheetSortAsc, setSheetSortAsc] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(null);

  const canCreate = currentUser?.role === "pm" || currentUser?.role === "lead";

  // ── Fetch sheet data ─────────────────────────────────────────────────
  const fetchSheetData = useCallback(async (url) => {
    if (!url) return;
    const parsed = parseGoogleSheetUrl(url);
    if (!parsed) { setSheetError("Invalid Google Sheets URL."); return; }
    setSheetLoading(true);
    setSheetError("");
    try {
      const data = await fetchSheet(parsed.spreadsheetId, parsed.gid);
      setSheetData(data);
      setLastRefresh(new Date());
      saveDataset("live_sheet", { headers: data.headers, rows: data.rows, source: "google_sheet", sheetUrl: url });
    } catch (err) {
      setSheetError(err.message || "Failed to fetch sheet.");
    } finally {
      setSheetLoading(false);
    }
  }, []);

  useEffect(() => {
    if (sheetUrl) fetchSheetData(sheetUrl);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const check = () => {
      const current = getSavedSheetUrl();
      if (current && current !== sheetUrl) { setSheetUrl(current); setView("sheet"); fetchSheetData(current); }
      else if (!current && sheetUrl) { setSheetUrl(""); setSheetData(null); setView("kanban"); }
    };
    window.addEventListener("storage", check);
    window.addEventListener("focus", check);
    const id = setInterval(check, 500);
    return () => { window.removeEventListener("storage", check); window.removeEventListener("focus", check); clearInterval(id); };
  }, [sheetUrl, fetchSheetData]);

  // ── Sheet filtering & sorting ─────────────────────────────────────────
  const colTypes = useMemo(() => {
    if (!sheetData) return {};
    return detectColumnTypes(sheetData.headers, sheetData.rows);
  }, [sheetData]);

  const filteredSheetRows = useMemo(() => {
    if (!sheetData) return [];
    let rows = sheetData.rows;
    if (sheetSearch) {
      const q = sheetSearch.toLowerCase();
      rows = rows.filter((row) => row.some((cell) => cell.toLowerCase().includes(q)));
    }
    if (sheetSortCol !== null) {
      rows = [...rows].sort((a, b) => {
        const va = (a[sheetSortCol] || "").toLowerCase();
        const vb = (b[sheetSortCol] || "").toLowerCase();
        if (va < vb) return sheetSortAsc ? -1 : 1;
        if (va > vb) return sheetSortAsc ? 1 : -1;
        return 0;
      });
    }
    return rows;
  }, [sheetData, sheetSearch, sheetSortCol, sheetSortAsc]);

  // ── Task filtering ─────────────────────────────────────────────────
  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      if (stateFilter && t.state !== stateFilter) return false;
      if (moduleFilter && t.module !== moduleFilter) return false;
      if (priorityFilter && t.priority !== priorityFilter) return false;
      if (assigneeFilter && t.assignee !== assigneeFilter) return false;
      if (query) {
        const q = query.toLowerCase();
        const inTitle = t.title?.toLowerCase().includes(q);
        const inJira = t.jiraKeys?.some((j) => j.toLowerCase().includes(q));
        const inModule = t.module?.toLowerCase().includes(q);
        const assigneeName = getUserById(t.assignee)?.name?.toLowerCase() || "";
        if (!(inTitle || inJira || inModule || assigneeName.includes(q))) return false;
      }
      return true;
    });
  }, [tasks, query, stateFilter, moduleFilter, priorityFilter, assigneeFilter]);

  const sorted = useMemo(() => {
    if (view !== "table") return filtered;
    return [...filtered].sort((a, b) => {
      let va = a[sortCol], vb = b[sortCol];
      if (sortCol === "assignee") { va = getUserById(va)?.name || ""; vb = getUserById(vb)?.name || ""; }
      if (sortCol === "sla") { va = getTaskSLA(a).pct; vb = getTaskSLA(b).pct; }
      if (va < vb) return sortAsc ? -1 : 1;
      if (va > vb) return sortAsc ? 1 : -1;
      return 0;
    });
  }, [filtered, sortCol, sortAsc, view]);

  const stateEntries = useMemo(() => Object.entries(getTaskStates()), []);

  const grouped = useMemo(() => {
    const map = {};
    filtered.forEach((t) => { (map[t.state] ||= []).push(t); });
    return stateEntries.map(([key, s]) => ({ key, ...s, items: map[key] || [] }));
  }, [filtered, stateEntries]);

  const toggleSort = (col) => {
    if (sortCol === col) setSortAsc((v) => !v);
    else { setSortCol(col); setSortAsc(true); }
  };

  const toggleSheetSort = (colIdx) => {
    if (sheetSortCol === colIdx) setSheetSortAsc((v) => !v);
    else { setSheetSortCol(colIdx); setSheetSortAsc(true); }
  };

  const thCls = "px-2 py-2.5 font-medium cursor-pointer select-none hover:text-[var(--ink)]";
  const qaUsers = users.filter((u) => u.role === "qa" || u.role === "lead");
  const activeFilterCount = [stateFilter, moduleFilter, priorityFilter, assigneeFilter].filter(Boolean).length;

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h1 className="font-display text-2xl sm:text-4xl tracking-tight" style={{ color: "var(--ink)" }}>
            <em className="italic font-normal">Tasks</em>
          </h1>
          <p className="text-[12px] mt-0.5" style={{ color: "var(--muted)" }}>
            {view === "sheet"
              ? sheetData ? `${filteredSheetRows.length} rows` : "Connect a Google Sheet"
              : `${filtered.length} task${filtered.length !== 1 ? "s" : ""}`}
          </p>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* View toggle — desktop only */}
          <div className="hidden sm:inline-flex rounded-lg border p-0.5" style={{ borderColor: "var(--line-2)" }}>
            {[["kanban", LayoutGrid, "Kanban"], ["table", List, "Table"], ["sheet", FileSpreadsheet, "Sheet"]].map(([v, Icon, label]) => (
              <button key={v} onClick={() => setView(v)}
                className="px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition"
                style={{ background: view === v ? "var(--ink)" : "transparent", color: view === v ? "white" : "var(--ink-2)" }}>
                <Icon size={13} /> {label}
              </button>
            ))}
          </div>
          {view !== "sheet" && (
            <>
              <button onClick={() => {
                  const csv = exportTasksCSV();
                  const blob = new Blob([csv], { type: "text/csv" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url; a.download = `tasks-${new Date().toISOString().slice(0,10)}.csv`;
                  a.click(); URL.revokeObjectURL(url);
                }}
                className="hidden sm:inline-flex px-3 py-2 rounded-lg border text-xs font-medium items-center gap-1.5 hover:bg-[var(--surface-2)] transition"
                style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>
                <Download size={14} /> Export
              </button>
              <button onClick={onImportCSV}
                className="hidden sm:inline-flex px-3 py-2 rounded-lg border text-xs font-medium items-center gap-1.5 hover:bg-[var(--surface-2)] transition"
                style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>
                <Upload size={14} /> Import
              </button>
              <button onClick={onCreateTask}
                className="px-3 py-2 rounded-lg text-white text-xs font-medium inline-flex items-center gap-1.5 hover:brightness-110"
                style={{ background: "var(--accent)" }}>
                <Plus size={14} /> <span className="hidden sm:inline">Submit Task</span><span className="sm:hidden">New</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Search + Filters */}
      {view !== "sheet" && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="flex-1 flex items-center gap-2 px-3 rounded-lg border" style={{ borderColor: "var(--line-2)", background: "var(--surface)" }}>
              <Search size={14} style={{ color: "var(--muted)" }} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tasks..."
                className="flex-1 bg-transparent py-2 text-sm outline-none" style={{ color: "var(--ink)" }} />
              {query && <button onClick={() => setQuery("")} className="text-[var(--muted)]"><X size={14} /></button>}
            </div>
            {/* Filter toggle — mobile */}
            <button
              onClick={() => setShowMobileFilters(v => !v)}
              className="sm:hidden p-2 rounded-lg border relative"
              style={{ borderColor: activeFilterCount > 0 ? "var(--accent)" : "var(--line-2)" }}>
              <Filter size={16} style={{ color: activeFilterCount > 0 ? "var(--accent)" : "var(--ink-2)" }} />
              {activeFilterCount > 0 && (
                <span className="absolute -top-1 -right-1 text-[8px] font-bold w-4 h-4 rounded-full text-white flex items-center justify-center"
                  style={{ background: "var(--accent)" }}>{activeFilterCount}</span>
              )}
            </button>
            {/* Filters — desktop always visible */}
            <div className="hidden sm:flex items-center gap-2">
              {[[stateFilter, setStateFilter, "State", stateEntries.map(([k, v]) => [k, v.label])],
                [moduleFilter, setModuleFilter, "Module", MODULES.map((m) => [m, m])],
                [priorityFilter, setPriorityFilter, "Priority", priorityEntries.map(([k, v]) => [k, v.label])],
                [assigneeFilter, setAssigneeFilter, "Assignee", qaUsers.map((u) => [u.id, u.name])],
              ].map(([val, setter, label, opts]) => (
                <select key={label} value={val} onChange={(e) => setter(e.target.value)}
                  className="px-2 py-2 rounded-lg border text-xs bg-transparent" style={{ borderColor: "var(--line-2)", color: val ? "var(--ink)" : "var(--muted)" }}>
                  <option value="">{label}</option>
                  {opts.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
              ))}
            </div>
          </div>
          {/* Mobile filters — expandable */}
          {showMobileFilters && (
            <div className="sm:hidden grid grid-cols-2 gap-2">
              {[[stateFilter, setStateFilter, "State", stateEntries.map(([k, v]) => [k, v.label])],
                [moduleFilter, setModuleFilter, "Module", MODULES.map((m) => [m, m])],
                [priorityFilter, setPriorityFilter, "Priority", priorityEntries.map(([k, v]) => [k, v.label])],
                [assigneeFilter, setAssigneeFilter, "Assignee", qaUsers.map((u) => [u.id, u.name])],
              ].map(([val, setter, label, opts]) => (
                <select key={label} value={val} onChange={(e) => setter(e.target.value)}
                  className="px-2.5 py-2 rounded-lg border text-xs bg-transparent w-full"
                  style={{ borderColor: "var(--line-2)", color: val ? "var(--ink)" : "var(--muted)" }}>
                  <option value="">{label}</option>
                  {opts.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/*  SHEET VIEW                                                       */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      {view === "sheet" && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex-1 min-w-[140px] flex items-center gap-2 px-3 rounded-lg border" style={{ borderColor: "var(--line-2)", background: "var(--surface)" }}>
              <Search size={14} style={{ color: "var(--muted)" }} />
              <input value={sheetSearch} onChange={(e) => setSheetSearch(e.target.value)} placeholder="Search..."
                className="flex-1 bg-transparent py-2 text-sm outline-none" style={{ color: "var(--ink)" }} />
              {sheetSearch && <button onClick={() => setSheetSearch("")} className="text-[var(--muted)]"><X size={14} /></button>}
            </div>
            {sheetUrl && (
              <button onClick={() => fetchSheetData(sheetUrl)} disabled={sheetLoading}
                className="px-3 py-2 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[var(--surface-2)] transition disabled:opacity-40"
                style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>
                <RefreshCw size={13} className={sheetLoading ? "animate-spin" : ""} /> Refresh
              </button>
            )}
            {sheetData && (
              <button onClick={() => exportAsCSV("live_sheet", "sheet_export.csv")}
                className="hidden sm:inline-flex px-3 py-2 rounded-lg border text-xs font-medium items-center gap-1.5 hover:bg-[var(--surface-2)] transition"
                style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>
                <Download size={13} /> Export
              </button>
            )}
            <button onClick={onImportSheet}
              className="px-3 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 text-white"
              style={{ background: "var(--accent)" }}>
              <FileSpreadsheet size={13} /> {sheetUrl ? "Change" : "Connect"}
            </button>
          </div>
          {lastRefresh && (
            <p className="text-[10.5px]" style={{ color: "var(--muted)" }}>
              Updated: {lastRefresh.toLocaleTimeString()}
              {sheetUrl && (
                <a href={sheetUrl} target="_blank" rel="noopener noreferrer"
                  className="ml-2 inline-flex items-center gap-1 hover:underline" style={{ color: "var(--accent)" }}>
                  Open <ExternalLink size={10} />
                </a>
              )}
            </p>
          )}
          {sheetLoading && !sheetData && (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <Loader2 size={24} className="animate-spin" style={{ color: "var(--accent)" }} />
              <p className="text-sm" style={{ color: "var(--muted)" }}>Fetching sheet data...</p>
            </div>
          )}
          {sheetError && (
            <div className="flex items-start gap-2 p-4 rounded-xl text-[12.5px]" style={{ background: "#FEE2E2", color: "#991B1B" }}>
              <AlertCircle size={16} className="mt-0.5 shrink-0" /> <div><p className="font-semibold mb-1">Could not load sheet</p><p>{sheetError}</p></div>
            </div>
          )}
          {!sheetUrl && !sheetLoading && (
            <div className="flex flex-col items-center justify-center py-16 gap-3 rounded-xl border border-dashed" style={{ borderColor: "var(--line-2)" }}>
              <FileSpreadsheet size={32} style={{ color: "var(--muted)" }} />
              <p className="text-sm font-medium" style={{ color: "var(--ink-2)" }}>No Google Sheet connected</p>
              <button onClick={onImportSheet} className="mt-2 px-4 py-2 rounded-lg text-white text-xs font-medium" style={{ background: "var(--accent)" }}>Connect Sheet</button>
            </div>
          )}
          {sheetData && sheetData.headers.length > 0 && (
            <div className="rounded-xl border overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
              <div className="overflow-x-auto" style={{ maxHeight: "calc(100vh - 280px)" }}>
                <table className="w-full">
                  <thead className="sticky top-0 z-10" style={{ background: "var(--surface)" }}>
                    <tr className="text-left text-[10.5px] uppercase tracking-widest border-b" style={{ color: "var(--muted)", borderColor: "var(--line)" }}>
                      <th className="px-2 py-2.5 font-medium" style={{ minWidth: 36 }}>#</th>
                      {sheetData.headers.map((h, i) => (
                        <th key={i} className="px-2 py-2.5 font-medium cursor-pointer select-none hover:text-[var(--ink)] whitespace-nowrap" onClick={() => toggleSheetSort(i)}>
                          {h} {sheetSortCol === i && <ArrowUpDown size={10} className="inline ml-1 opacity-60" />}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSheetRows.length === 0 && (
                      <tr><td colSpan={sheetData.headers.length + 1} className="py-12 text-center text-sm" style={{ color: "var(--muted)" }}>
                        <Inbox size={20} className="mx-auto mb-2 opacity-50" />{sheetSearch ? "No rows match." : "Sheet is empty."}
                      </td></tr>
                    )}
                    {filteredSheetRows.map((row, ri) => (
                      <tr key={ri} className="border-t hover:bg-[var(--surface-2)] transition" style={{ borderColor: "var(--line)" }}>
                        <td className="px-2 py-2 text-[10.5px] font-mono" style={{ color: "var(--muted)" }}>{ri + 1}</td>
                        {sheetData.headers.map((h, ci) => (
                          <td key={ci} className="px-2 py-2 text-[12px] max-w-[280px]" style={{ color: "var(--ink)" }}>
                            <SheetCell value={row[ci]} type={colTypes[h]} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-3 py-2 text-[11px] border-t flex items-center justify-between" style={{ borderColor: "var(--line)", color: "var(--muted)" }}>
                <span>{filteredSheetRows.length === sheetData.rows.length ? `${sheetData.rows.length} rows` : `${filteredSheetRows.length} of ${sheetData.rows.length}`}</span>
                {sheetLoading && <Loader2 size={12} className="animate-spin" />}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/*  MOBILE COMPACT CARDS (below sm breakpoint)                       */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      {(view === "kanban" || view === "table") && (
        <div className="sm:hidden space-y-2">
          {filtered.length === 0 && (
            <div className="text-center py-12">
              <Inbox size={24} className="mx-auto mb-2 opacity-40" style={{ color: "var(--muted)" }} />
              <p className="text-sm" style={{ color: "var(--muted)" }}>No tasks match filters.</p>
            </div>
          )}
          {filtered.map((t) => {
            const assignee = getUserById(t.assignee);
            return (
              <div key={t.id} onClick={() => onOpenTask(t)}
                className="rounded-xl border p-3 cursor-pointer active:scale-[0.98] transition-transform"
                style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
                {/* Top row: priority + jira + SLA */}
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <PriBadge pri={t.priority} />
                    {t.jiraKeys?.length > 0 && (
                      <span className="text-[10.5px] font-mono truncate" style={{ color: "var(--muted)" }}>{t.jiraKeys[0]}</span>
                    )}
                  </div>
                  <SlaChip task={t} />
                </div>
                {/* Title */}
                <div className="text-[13px] font-medium leading-snug mb-2" style={{ color: "var(--ink)" }}>
                  {t.title || "Untitled"}
                </div>
                {/* Bottom row: assignee + state */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {assignee && (
                      <>
                        <Avatar name={assignee.name} size={20} />
                        <span className="text-[11.5px] truncate" style={{ color: "var(--ink-2)" }}>{assignee.name}</span>
                      </>
                    )}
                    {!assignee && <span className="text-[11px]" style={{ color: "var(--muted)" }}>Unassigned</span>}
                  </div>
                  <StateBadge state={t.state} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/*  KANBAN VIEW — desktop only                                       */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      {view === "kanban" && (
        <div className="hidden sm:flex gap-3 overflow-x-auto pb-2" style={{ minHeight: 300 }}>
          {grouped.map((col) => (
            <div key={col.key} className="min-w-[240px] w-[260px] flex-shrink-0 rounded-xl border flex flex-col"
              style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
              <div className="px-3 py-2.5 border-b" style={{ borderColor: "var(--line)", borderTop: `3px solid ${col.fg}` }}>
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold" style={{ color: col.fg }}>{col.label}</span>
                  <span className="text-[10.5px] px-1.5 py-0.5 rounded-full font-medium" style={{ background: col.bg, color: col.fg }}>{col.items.length}</span>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-2">
                {col.items.length === 0 && <p className="text-[11px] text-center py-4" style={{ color: "var(--muted)" }}>No tasks</p>}
                {col.items.map((t) => {
                  const assignee = getUserById(t.assignee);
                  return (
                    <div key={t.id} onClick={() => onOpenTask(t)}
                      className="group rounded-lg border p-2.5 cursor-pointer hover:border-[var(--accent)] transition relative"
                      style={{ background: "var(--bg)", borderColor: "var(--line)" }}>
                      <button onClick={(e) => { e.stopPropagation(); setDeleteTarget(t); }}
                        className="absolute top-1.5 right-1.5 p-1 rounded hover:bg-red-50 opacity-0 group-hover:opacity-100 transition" title="Delete task">
                        <Trash2 size={12} style={{ color: "#DC2626" }} />
                      </button>
                      <div className="text-[12.5px] font-medium truncate pr-5" style={{ color: "var(--ink)" }}>{t.title || t.jiraKeys?.[0] || "Untitled"}</div>
                      {t.jiraKeys?.length > 0 && <div className="text-[10.5px] font-mono mt-0.5 truncate" style={{ color: "var(--muted)" }}>{t.jiraKeys.join(", ")}</div>}
                      <div className="flex items-center justify-between mt-2 gap-1">
                        <div className="flex items-center gap-1.5">
                          {assignee && <Avatar name={assignee.name} size={18} />}
                          <PriBadge pri={t.priority} />
                        </div>
                        <SlaChip task={t} />
                      </div>
                      {t.module && <div className="text-[10px] mt-1.5 truncate" style={{ color: "var(--muted)" }}>{t.module}</div>}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/*  TABLE VIEW — desktop only                                        */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <ConfirmDeleteModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => { onDeleteTask(deleteTarget.id); setDeleteTarget(null); }}
        title={`Delete "${deleteTarget?.title || deleteTarget?.jiraKeys?.[0] || "Untitled"}"?`}
        message="This task will be permanently deleted. You cannot retrieve it back. Are you sure?"
      />

      {view === "table" && (
        <div className="hidden sm:block rounded-xl border overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-[10.5px] uppercase tracking-widest" style={{ color: "var(--muted)" }}>
                  {[["#", null], ["Title", "title"], ["Module", "module"], ["Assignee", "assignee"],
                    ["Priority", "priority"], ["State", "state"], ["SLA", "sla"], ["Updated", "updatedAt"], ["", null],
                  ].map(([label, col]) => (
                    <th key={label} className={thCls} onClick={col ? () => toggleSort(col) : undefined}
                      style={!col ? { cursor: "default" } : undefined}>
                      {label} {col && sortCol === col && <ArrowUpDown size={10} className="inline ml-0.5" />}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sorted.length === 0 && (
                  <tr><td colSpan={9} className="py-16 text-center text-sm" style={{ color: "var(--muted)" }}>
                    <Inbox size={20} className="mx-auto mb-2 opacity-50" />No tasks match filters.
                  </td></tr>
                )}
                {sorted.map((t, i) => {
                  const assignee = getUserById(t.assignee);
                  return (
                    <tr key={t.id} onClick={() => onOpenTask(t)}
                      className="border-t cursor-pointer hover:bg-[var(--surface-2)] transition" style={{ borderColor: "var(--line)" }}>
                      <td className="pl-3 pr-2 py-2 text-[11px] font-mono" style={{ color: "var(--muted)" }}>{i + 1}</td>
                      <td className="px-2 py-2 text-[12.5px] font-medium max-w-[200px] truncate" style={{ color: "var(--ink)" }}>{t.title || t.jiraKeys?.[0] || "Untitled"}</td>
                      <td className="px-2 py-2 text-[12px]" style={{ color: "var(--ink-2)" }}>{t.module || "—"}</td>
                      <td className="px-2 py-2">
                        {assignee ? <span className="inline-flex items-center gap-1.5"><Avatar name={assignee.name} size={18} /><span className="text-[12px]">{assignee.name}</span></span> : <span className="text-[11px]" style={{ color: "var(--muted)" }}>—</span>}
                      </td>
                      <td className="px-2 py-2"><PriBadge pri={t.priority} /></td>
                      <td className="px-2 py-2"><StateBadge state={t.state} /></td>
                      <td className="px-2 py-2"><SlaChip task={t} /></td>
                      <td className="px-2 py-2 text-[11px]" style={{ color: "var(--muted)" }}>{fmtRel(t.updatedAt)}</td>
                      <td className="px-2 py-2">
                        <button onClick={(e) => { e.stopPropagation(); setDeleteTarget(t); }} className="p-1 rounded hover:bg-red-50 transition" title="Delete task">
                          <Trash2 size={13} style={{ color: "#DC2626" }} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Settings button */}
      <button onClick={() => setShowStatusMgr(true)}
        className="hidden sm:inline-flex p-2 rounded-lg border hover:bg-[var(--surface-2)] transition"
        style={{ borderColor: "var(--line-2)" }} title="Manage statuses">
        <Settings size={14} style={{ color: "var(--ink-2)" }} />
      </button>

      <ModalShell open={showStatusMgr} onClose={() => setShowStatusMgr(false)} side="center" maxWidth="max-w-lg">
        <div className="p-5"><StatusManager onClose={() => setShowStatusMgr(false)} /></div>
      </ModalShell>
    </div>
  );
};

// ── Smart cell renderer for sheet data ──────────────────────────────────
function SheetCell({ value, type }) {
  if (!value) return <span style={{ color: "var(--muted)" }}>—</span>;
  if (type === "url" || /^https?:\/\//i.test(value)) {
    return (
      <a href={value} target="_blank" rel="noopener noreferrer"
        className="text-[12px] hover:underline inline-flex items-center gap-1" style={{ color: "var(--blue)" }}>
        {value.replace(/^https?:\/\/(www\.)?/, "").slice(0, 35)}{value.length > 45 ? "..." : ""} <ExternalLink size={10} />
      </a>
    );
  }
  if (type === "status" || type === "priority") {
    const c = colorForValue(value);
    return <span className="px-1.5 py-0.5 rounded text-[10.5px] font-medium whitespace-nowrap" style={{ background: c.bg, color: c.fg }}>{value}</span>;
  }
  if (type === "assignee") {
    return <span className="inline-flex items-center gap-1.5"><Avatar name={value} size={18} /><span className="text-[12px]">{value}</span></span>;
  }
  if (value.length > 80) return <span title={value}>{value.slice(0, 80)}...</span>;
  return value;
}

export default TasksView;

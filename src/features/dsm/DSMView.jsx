import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import {
  Search, Plus, X, ChevronLeft, ChevronRight, Store, PlusCircle, ArrowUpRight,
  Trash2, CalendarDays, FileText, Grid3X3,
} from "lucide-react";
import { PHASE_COLORS } from "../../constants";
import {
  fetchDsmEntries, upsertDsmEntry,
  fetchMerchants, addMerchant, deleteMerchant,
} from "../../db";
import { parseCSVRow } from "../../utils/parseCSVRow";
import MentionTextarea from "./MentionTextarea";

const DSMView = ({ merchants, members, leads, currentUser, reloadMerchants, isAdmin, onMentionNotify }) => {
  const [entries, setEntries] = useState([]);
  const [saving, setSaving] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMerchant, setMobileMerchant] = useState(0);
  const [importing, setImporting] = useState(false);
  const [importPreview, setImportPreview] = useState(null);
  const debounceTimers = useRef({});
  const fileInputRef = useRef(null);

  // --- Month-wise navigation ---
  const today = new Date();
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth()); // 0-indexed

  // --- View mode: "sheet" or "note" (single date) ---
  const [viewMode, setViewMode] = useState("sheet"); // "sheet" | "note"
  const [selectedDate, setSelectedDate] = useState(today.toISOString().split("T")[0]);

  // --- Add merchant modal ---
  const [showAddMerchant, setShowAddMerchant] = useState(false);
  const [newMerchantName, setNewMerchantName] = useState("");
  const [addingMerchant, setAddingMerchant] = useState(false);

  // --- Delete merchant confirm ---
  const [deletingMerchantId, setDeletingMerchantId] = useState(null);

  const allUsers = useMemo(() => [...leads, ...members], [leads, members]);

  const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // dates for selected month
  const dates = useMemo(() => {
    const arr = [];
    const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
    for (let d = daysInMonth; d >= 1; d--) {
      const iso = `${selectedYear}-${String(selectedMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      arr.push(iso);
    }
    return arr; // newest first
  }, [selectedYear, selectedMonth]);

  // load entries for selected month
  const loadEntries = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchDsmEntries(dates[dates.length - 1], dates[0]);
      setEntries(data);
    } catch (err) {
      console.error("Failed to load DSM entries:", err);
    }
    setLoading(false);
  }, [dates]);

  useEffect(() => { loadEntries(); }, [loadEntries]);

  const getNote = (merchantId, date) => {
    const e = entries.find((x) => x.merchantId === merchantId && x.entryDate === date);
    return e?.notes || "";
  };

  // track mentions already notified to avoid re-sending on each keystroke
  const sentMentions = useRef({});

  const handleNoteChange = (merchantId, date, value) => {
    if (!isAdmin) return;
    const oldNote = getNote(merchantId, date);

    setEntries((prev) => {
      const idx = prev.findIndex((x) => x.merchantId === merchantId && x.entryDate === date);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], notes: value };
        return updated;
      }
      return [...prev, { merchantId, entryDate: date, notes: value, createdBy: currentUser.email }];
    });

    const key = `${merchantId}-${date}`;
    clearTimeout(debounceTimers.current[key]);
    debounceTimers.current[key] = setTimeout(async () => {
      setSaving((s) => ({ ...s, [key]: true }));
      try {
        await upsertDsmEntry({ merchantId, entryDate: date, notes: value, createdBy: currentUser.email });

        // detect new @mentions and notify
        if (onMentionNotify) {
          const oldMentions = (oldNote.match(/@(\w+)/g) || []).map((m) => m.slice(1).toLowerCase());
          const newMentions = (value.match(/@(\w+)/g) || []).map((m) => m.slice(1).toLowerCase());
          const added = newMentions.filter((m) => !oldMentions.includes(m));
          const merchant = merchants.find((mx) => mx.id === merchantId);
          const notifs = [];
          for (const mention of added) {
            const mentionKey = `${key}-${mention}`;
            if (sentMentions.current[mentionKey]) continue;
            const matchedUser = allUsers.find((u) =>
              u.name.toLowerCase() === mention || u.name.split(" ")[0].toLowerCase() === mention
            );
            if (matchedUser && matchedUser.email !== currentUser.email) {
              sentMentions.current[mentionKey] = true;
              notifs.push({
                userEmail: matchedUser.email,
                type: "dsm_mention",
                title: `${currentUser.name} tagged you in DSM`,
                message: `${merchant?.name || "Unknown"} — ${date}: "${value.slice(0, 120)}"`,
                metadata: { merchantId, merchantName: merchant?.name, entryDate: date, mentionedBy: currentUser.name },
                createdBy: currentUser.email,
              });
            }
          }
          if (notifs.length) onMentionNotify(notifs);
        }
      } catch (err) {
        console.error("Failed to save DSM entry:", err);
      }
      setSaving((s) => ({ ...s, [key]: false }));
    }, 800);
  };

  const fmtShortDate = (iso) => {
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  };

  const fmtDayName = (iso) => {
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("en-GB", { weekday: "short" });
  };

  const fmtFullDate = (iso) => {
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  };

  const isTodayDate = (iso) => iso === new Date().toISOString().split("T")[0];

  // filtered merchants
  const filtered = merchants.filter((m) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    if (m.name.toLowerCase().includes(q)) return true;
    return entries.some((e) => e.merchantId === m.id && e.notes.toLowerCase().includes(q));
  });

  // --- Add merchant ---
  const handleAddMerchant = async () => {
    if (!newMerchantName.trim()) return;
    setAddingMerchant(true);
    try {
      await addMerchant(newMerchantName.trim());
      await reloadMerchants();
      setNewMerchantName("");
      setShowAddMerchant(false);
    } catch (err) {
      console.error("Failed to add merchant:", err);
    }
    setAddingMerchant(false);
  };

  // --- Delete merchant ---
  const handleDeleteMerchant = async (id) => {
    try {
      await deleteMerchant(id);
      await reloadMerchants();
      setDeletingMerchantId(null);
    } catch (err) {
      console.error("Failed to delete merchant:", err);
    }
  };

  // --- Month navigation ---
  const goToPrevMonth = () => {
    if (selectedMonth === 0) { setSelectedMonth(11); setSelectedYear((y) => y - 1); }
    else setSelectedMonth((m) => m - 1);
  };
  const goToNextMonth = () => {
    if (selectedMonth === 11) { setSelectedMonth(0); setSelectedYear((y) => y + 1); }
    else setSelectedMonth((m) => m + 1);
  };

  // --- CSV IMPORT ---
  const parseDsmDate = (raw) => {
    if (!raw) return null;
    const s = raw.trim();
    const months = { jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06", jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12" };
    const match = s.match(/^(\d{1,2})[- ]([A-Za-z]{3})(?:[- ](\d{2,4}))?$/);
    if (match) {
      const day = match[1].padStart(2, "0");
      const mon = months[match[2].toLowerCase()];
      if (!mon) return null;
      let year = match[3];
      if (!year) year = new Date().getFullYear().toString();
      if (year.length === 2) year = "20" + year;
      return `${year}-${mon}-${day}`;
    }
    const d = new Date(s);
    if (!isNaN(d.getTime())) return d.toISOString().split("T")[0];
    return null;
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target.result;
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      if (lines.length < 2) return;

      const headers = parseCSVRow(lines[0]);
      const merchantNames = headers.slice(1).map((h) => h.trim()).filter(Boolean);

      const rows = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = parseCSVRow(lines[i]);
        const date = parseDsmDate(cols[0]);
        if (!date) continue;
        const cells = {};
        merchantNames.forEach((name, idx) => {
          const val = (cols[idx + 1] || "").trim();
          if (val) cells[name] = val;
        });
        if (Object.keys(cells).length) rows.push({ date, cells });
      }

      setImportPreview({ merchantNames, rows, totalCells: rows.reduce((a, r) => a + Object.keys(r.cells).length, 0) });
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const doImport = async () => {
    if (!importPreview) return;
    setImporting(true);
    try {
      const existingNames = merchants.map((m) => m.name.toLowerCase());
      const newMerchantNames = importPreview.merchantNames.filter((n) => !existingNames.includes(n.toLowerCase()));
      for (const name of newMerchantNames) {
        await addMerchant(name);
      }
      if (newMerchantNames.length) await reloadMerchants();

      const allMerchants = await fetchMerchants();
      const nameToId = {};
      allMerchants.forEach((m) => { nameToId[m.name.toLowerCase()] = m.id; });

      const dedupMap = {};
      for (const row of importPreview.rows) {
        for (const [name, notes] of Object.entries(row.cells)) {
          const mid = nameToId[name.toLowerCase()];
          if (!mid) continue;
          const key = `${mid}|${row.date}`;
          if (dedupMap[key]) {
            dedupMap[key].notes += "\n" + notes;
          } else {
            dedupMap[key] = { merchantId: mid, entryDate: row.date, notes, createdBy: currentUser.email };
          }
        }
      }
      const batch = Object.values(dedupMap);
      for (const entry of batch) {
        await upsertDsmEntry(entry);
      }

      await reloadMerchants();
      await loadEntries();
      setImportPreview(null);
    } catch (err) {
      console.error("CSV import failed:", err);
    }
    setImporting(false);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl tracking-tight" style={{ color: "var(--ink)" }}>
            <em className="italic font-normal">Daily</em> standup
          </h1>
          <p className="text-[12.5px] mt-1" style={{ color: "var(--muted)" }}>
            {filtered.length} merchant{filtered.length !== 1 ? "s" : ""} &middot; {MONTH_NAMES[selectedMonth]} {selectedYear}
            {!isAdmin && <span className="ml-1">&middot; view only</span>}
          </p>
        </div>
        {isAdmin && (
          <div className="flex items-center gap-2">
            <button onClick={() => setShowAddMerchant(true)}
              className="px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5"
              style={{ borderColor: "var(--line-2)", color: "var(--ink-2)", background: "var(--surface)" }}>
              <PlusCircle size={13} /> Add Merchant
            </button>
            <button onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5"
              style={{ borderColor: "var(--line-2)", color: "var(--ink-2)", background: "var(--surface)" }}>
              <ArrowUpRight size={13} className="rotate-180" /> Import CSV
            </button>
            <input ref={fileInputRef} type="file" accept=".csv" className="hidden" onChange={handleFileSelect} />
          </div>
        )}
      </div>

      {/* Month tabs + View toggle */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Month navigation */}
        <div className="flex items-center gap-1">
          <button onClick={goToPrevMonth} className="p-1.5 rounded-lg border hover:bg-[var(--surface-2)] transition"
            style={{ borderColor: "var(--line-2)" }}>
            <ChevronLeft size={14} style={{ color: "var(--ink-2)" }} />
          </button>
          <div className="flex gap-0.5 overflow-x-auto px-1">
            {MONTH_SHORT.map((m, i) => (
              <button key={i} onClick={() => setSelectedMonth(i)}
                className="px-2 py-1.5 rounded-md text-[11px] font-medium whitespace-nowrap transition"
                style={{
                  background: i === selectedMonth ? "var(--ink)" : "transparent",
                  color: i === selectedMonth ? "white" : "var(--ink-2)",
                }}>
                {m}
              </button>
            ))}
          </div>
          <button onClick={goToNextMonth} className="p-1.5 rounded-lg border hover:bg-[var(--surface-2)] transition"
            style={{ borderColor: "var(--line-2)" }}>
            <ChevronRight size={14} style={{ color: "var(--ink-2)" }} />
          </button>
          {/* Year selector */}
          <select value={selectedYear} onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="ml-1 px-2 py-1.5 rounded-lg border text-[11px] font-medium bg-[var(--surface)]"
            style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>
            {[selectedYear - 1, selectedYear, selectedYear + 1].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* View mode toggle */}
        <div className="inline-flex rounded-lg border p-0.5" style={{ borderColor: "var(--line-2)", background: "var(--surface)" }}>
          <button onClick={() => setViewMode("sheet")}
            className="px-2.5 py-1 rounded-md text-[11px] font-medium inline-flex items-center gap-1"
            style={{ background: viewMode === "sheet" ? "var(--ink)" : "transparent", color: viewMode === "sheet" ? "white" : "var(--ink-2)" }}>
            <Grid3X3 size={12} /> Sheet
          </button>
          <button onClick={() => setViewMode("note")}
            className="px-2.5 py-1 rounded-md text-[11px] font-medium inline-flex items-center gap-1"
            style={{ background: viewMode === "note" ? "var(--ink)" : "transparent", color: viewMode === "note" ? "white" : "var(--ink-2)" }}>
            <FileText size={12} /> Note
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[160px] max-w-xs relative">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: "var(--muted)" }} />
          <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search merchants or notes..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg border text-sm bg-[var(--surface)]"
            style={{ borderColor: "var(--line-2)" }} />
        </div>
        {viewMode === "note" && (
          <div className="flex items-center gap-2">
            <CalendarDays size={14} style={{ color: "var(--muted)" }} />
            <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)}
              className="px-2 py-1.5 rounded-lg border text-[12px] bg-[var(--surface)]"
              style={{ borderColor: "var(--line-2)", color: "var(--ink)" }} />
            <button onClick={() => setSelectedDate(new Date().toISOString().split("T")[0])}
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium"
              style={{ background: "var(--accent-soft)", color: "var(--accent)" }}>
              Today
            </button>
          </div>
        )}
      </div>

      {/* Add Merchant Modal */}
      {showAddMerchant && isAdmin && (
        <div className="rounded-xl border p-4 space-y-3" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold" style={{ color: "var(--ink)" }}>Add New Merchant Column</h3>
            <button onClick={() => setShowAddMerchant(false)} className="p-1 rounded hover:bg-[var(--surface-2)]">
              <X size={14} style={{ color: "var(--ink-2)" }} />
            </button>
          </div>
          <div className="flex gap-2">
            <input value={newMerchantName} onChange={(e) => setNewMerchantName(e.target.value)}
              placeholder="Merchant name..."
              onKeyDown={(e) => e.key === "Enter" && handleAddMerchant()}
              className="flex-1 px-3 py-1.5 rounded-lg border text-sm bg-[var(--surface)]"
              style={{ borderColor: "var(--line-2)" }} />
            <button onClick={handleAddMerchant} disabled={addingMerchant || !newMerchantName.trim()}
              className="px-4 py-1.5 rounded-lg text-white text-xs font-medium"
              style={{ background: addingMerchant || !newMerchantName.trim() ? "var(--muted)" : "var(--accent)" }}>
              {addingMerchant ? "Adding..." : "Add"}
            </button>
          </div>
        </div>
      )}

      {/* Delete Merchant Confirmation */}
      {deletingMerchantId && isAdmin && (
        <div className="rounded-xl border p-4 space-y-3" style={{ background: "#FEF2F2", borderColor: "#FECACA" }}>
          <p className="text-sm" style={{ color: "var(--danger)" }}>
            Delete <strong>{merchants.find((m) => m.id === deletingMerchantId)?.name}</strong>? This will remove all DSM entries for this merchant.
          </p>
          <div className="flex gap-2">
            <button onClick={() => handleDeleteMerchant(deletingMerchantId)}
              className="px-3 py-1.5 rounded-lg text-white text-xs font-medium"
              style={{ background: "var(--danger)" }}>
              Delete
            </button>
            <button onClick={() => setDeletingMerchantId(null)}
              className="px-3 py-1.5 rounded-lg border text-xs font-medium"
              style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* CSV Import Preview Modal */}
      {importPreview && (
        <div className="rounded-xl border p-4 space-y-3" style={{ background: "#FFFBEB", borderColor: "#FCD34D" }}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold" style={{ color: "var(--ink)" }}>CSV Import Preview</h3>
            <button onClick={() => setImportPreview(null)} className="p-1 rounded hover:bg-white">
              <X size={14} style={{ color: "var(--ink-2)" }} />
            </button>
          </div>
          <div className="text-[12.5px] space-y-1" style={{ color: "var(--ink-2)" }}>
            <p><strong>{importPreview.merchantNames.length}</strong> merchants: {importPreview.merchantNames.join(", ")}</p>
            <p><strong>{importPreview.rows.length}</strong> dates with data</p>
            <p><strong>{importPreview.totalCells}</strong> total cells to import</p>
            {importPreview.merchantNames.filter((n) => !merchants.find((m) => m.name.toLowerCase() === n.toLowerCase())).length > 0 && (
              <p style={{ color: "#B45309" }}>
                New merchants will be created: {importPreview.merchantNames.filter((n) => !merchants.find((m) => m.name.toLowerCase() === n.toLowerCase())).join(", ")}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <button onClick={doImport} disabled={importing}
              className="px-3 py-1.5 rounded-lg text-white text-xs font-medium inline-flex items-center gap-1.5"
              style={{ background: importing ? "var(--muted)" : "var(--accent)" }}>
              {importing ? "Importing..." : "Import"}
            </button>
            <button onClick={() => setImportPreview(null)} className="px-3 py-1.5 rounded-lg border text-xs font-medium"
              style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* ========= NOTE VIEW (single date) ========= */}
      {viewMode === "note" && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 px-1">
            <CalendarDays size={16} style={{ color: "var(--accent)" }} />
            <h2 className="text-lg font-semibold" style={{ color: "var(--ink)" }}>{fmtFullDate(selectedDate)}</h2>
            {isTodayDate(selectedDate) && (
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full" style={{ background: "#D1FAE5", color: "#065F46" }}>Today</span>
            )}
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-12" style={{ color: "var(--muted)" }}>
              <Store size={32} className="mx-auto mb-2 opacity-40" />
              <p className="text-sm">{merchants.length === 0 ? "No merchants yet. Add them in Settings." : "No matches."}</p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {filtered.map((m) => {
                const pc = PHASE_COLORS[m.phase] || PHASE_COLORS.Development;
                const note = getNote(m.id, selectedDate);
                const key = `${m.id}-${selectedDate}`;
                return (
                  <div key={m.id} className="rounded-xl border p-4 space-y-2"
                    style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Store size={14} style={{ color: "var(--accent)" }} />
                        <span className="text-sm font-semibold" style={{ color: "var(--ink)" }}>{m.name}</span>
                        <span className="text-[9px] font-medium px-1.5 py-0.5 rounded-full" style={{ background: pc.bg, color: pc.fg }}>{m.phase}</span>
                      </div>
                      {saving[key] && <span className="text-[9px]" style={{ color: "var(--muted)" }}>saving...</span>}
                    </div>
                    <MentionTextarea
                      value={note}
                      onChange={(val) => handleNoteChange(m.id, selectedDate, val)}
                      placeholder={isAdmin ? "Add notes... (type @ to mention)" : "No notes for this date"}
                      rows={3}
                      allUsers={allUsers}
                      readOnly={!isAdmin}
                      className="w-full text-[13px] leading-relaxed px-3 py-2 rounded-lg bg-[var(--surface-2)] border resize-none focus:outline-none focus:ring-1"
                      style={{ borderColor: "var(--line-2)", color: "var(--ink)" }}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ========= SHEET VIEW ========= */}
      {viewMode === "sheet" && (
        <>
          {/* DESKTOP: spreadsheet grid */}
          <div className="hidden md:block rounded-xl border overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse" style={{ minWidth: Math.max(600, filtered.length * 180 + 100) }}>
                <thead>
                  <tr>
                    <th className="sticky left-0 z-10 px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider border-b border-r"
                      style={{ background: "var(--surface-2)", color: "var(--muted)", borderColor: "var(--line)", width: 90 }}>
                      Date
                    </th>
                    {filtered.map((m) => {
                      const pc = PHASE_COLORS[m.phase] || PHASE_COLORS.Development;
                      return (
                        <th key={m.id} className="px-2 py-2.5 text-left text-[11.5px] font-semibold border-b border-r"
                          style={{ background: "var(--surface-2)", color: "var(--ink)", borderColor: "var(--line)", minWidth: 170 }}>
                          <div className="flex items-center gap-1.5">
                            {m.name}
                            <span className="text-[9px] font-medium px-1 py-0.5 rounded-full" style={{ background: pc.bg, color: pc.fg }}>{m.phase}</span>
                            {isAdmin && (
                              <button onClick={() => setDeletingMerchantId(m.id)}
                                className="ml-auto p-0.5 rounded hover:bg-red-50 opacity-0 group-hover:opacity-100 transition"
                                title="Remove merchant column">
                                <X size={11} style={{ color: "var(--danger)" }} />
                              </button>
                            )}
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {dates.map((date) => (
                    <tr key={date} className="group" style={{ background: isTodayDate(date) ? "#FFFBEB" : "transparent" }}>
                      <td className="sticky left-0 z-10 px-3 py-1 border-b border-r align-top"
                        style={{ background: isTodayDate(date) ? "#FFFBEB" : "var(--surface)", borderColor: "var(--line)" }}>
                        <div className="text-[12px] font-semibold whitespace-nowrap" style={{ color: isTodayDate(date) ? "var(--accent)" : "var(--ink)" }}>
                          {fmtShortDate(date)}
                        </div>
                        <div className="text-[10px]" style={{ color: "var(--muted)" }}>{fmtDayName(date)}</div>
                      </td>
                      {filtered.map((m) => {
                        const key = `${m.id}-${date}`;
                        return (
                          <td key={key} className="px-1 py-1 border-b border-r align-top" style={{ borderColor: "var(--line)" }}>
                            <MentionTextarea
                              value={getNote(m.id, date)}
                              onChange={(val) => handleNoteChange(m.id, date, val)}
                              placeholder="—"
                              rows={2}
                              allUsers={allUsers}
                              readOnly={!isAdmin}
                              className="w-full text-[12px] leading-relaxed px-2 py-1.5 rounded border-transparent bg-transparent resize-none focus:outline-none focus:bg-[var(--surface-2)] focus:border-[var(--line-2)] hover:bg-[var(--surface-2)] transition"
                              style={{ color: "var(--ink)", border: "1px solid transparent" }}
                            />
                            {saving[key] && (
                              <span className="text-[9px] px-1" style={{ color: "var(--muted)" }}>saving...</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* MOBILE: card layout — one merchant at a time */}
          <div className="md:hidden space-y-3">
            {/* Merchant swiper */}
            <div className="flex items-center gap-2">
              <button onClick={() => setMobileMerchant((p) => Math.max(0, p - 1))}
                disabled={mobileMerchant === 0}
                className="p-1.5 rounded-lg border"
                style={{ borderColor: "var(--line-2)", opacity: mobileMerchant === 0 ? 0.3 : 1 }}>
                <ChevronLeft size={16} style={{ color: "var(--ink-2)" }} />
              </button>

              <div className="flex-1 overflow-x-auto">
                <div className="flex gap-1.5 px-1">
                  {filtered.map((m, i) => (
                    <button key={m.id} onClick={() => setMobileMerchant(i)}
                      className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 transition"
                      style={{
                        background: i === mobileMerchant ? "var(--ink)" : "var(--surface)",
                        color: i === mobileMerchant ? "white" : "var(--ink-2)",
                        border: `1px solid ${i === mobileMerchant ? "var(--ink)" : "var(--line-2)"}`,
                      }}>
                      {m.name}
                    </button>
                  ))}
                </div>
              </div>

              <button onClick={() => setMobileMerchant((p) => Math.min(filtered.length - 1, p + 1))}
                disabled={mobileMerchant >= filtered.length - 1}
                className="p-1.5 rounded-lg border"
                style={{ borderColor: "var(--line-2)", opacity: mobileMerchant >= filtered.length - 1 ? 0.3 : 1 }}>
                <ChevronRight size={16} style={{ color: "var(--ink-2)" }} />
              </button>
            </div>

            {/* Active merchant phase */}
            {filtered[mobileMerchant] && (() => {
              const m = filtered[mobileMerchant];
              const pc = PHASE_COLORS[m.phase] || PHASE_COLORS.Development;
              return (
                <div className="flex items-center gap-2 px-1">
                  <Store size={14} style={{ color: "var(--accent)" }} />
                  <span className="text-sm font-semibold" style={{ color: "var(--ink)" }}>{m.name}</span>
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full" style={{ background: pc.bg, color: pc.fg }}>{m.phase}</span>
                  {isAdmin && (
                    <button onClick={() => setDeletingMerchantId(m.id)} className="ml-auto p-1 rounded hover:bg-red-50"
                      title="Remove merchant">
                      <Trash2 size={13} style={{ color: "var(--danger)" }} />
                    </button>
                  )}
                </div>
              );
            })()}

            {/* Date rows for active merchant */}
            {filtered[mobileMerchant] && (
              <div className="space-y-1.5">
                {dates.map((date) => {
                  const m = filtered[mobileMerchant];
                  const key = `${m.id}-${date}`;
                  return (
                    <div key={date} className="rounded-lg border px-3 py-2"
                      style={{ background: isTodayDate(date) ? "#FFFBEB" : "var(--surface)", borderColor: "var(--line)" }}>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-[12px] font-semibold" style={{ color: isTodayDate(date) ? "var(--accent)" : "var(--ink)" }}>
                            {fmtShortDate(date)}
                          </span>
                          <span className="text-[10px]" style={{ color: "var(--muted)" }}>{fmtDayName(date)}</span>
                          {isTodayDate(date) && (
                            <span className="text-[9px] font-medium px-1.5 py-0.5 rounded-full" style={{ background: "#D1FAE5", color: "#065F46" }}>Today</span>
                          )}
                        </div>
                        {saving[key] && <span className="text-[9px]" style={{ color: "var(--muted)" }}>saving...</span>}
                      </div>
                      <MentionTextarea
                        value={getNote(m.id, date)}
                        onChange={(val) => handleNoteChange(m.id, date, val)}
                        placeholder={isAdmin ? "Add notes... (type @ to mention)" : "No notes"}
                        rows={2}
                        allUsers={allUsers}
                        readOnly={!isAdmin}
                        className="w-full text-[13px] leading-relaxed px-2 py-1.5 rounded-lg bg-[var(--surface-2)] border resize-none focus:outline-none focus:ring-1"
                        style={{ borderColor: "var(--line-2)", color: "var(--ink)" }}
                      />
                    </div>
                  );
                })}
              </div>
            )}

            {filtered.length === 0 && (
              <div className="text-center py-12" style={{ color: "var(--muted)" }}>
                <Store size={32} className="mx-auto mb-2 opacity-40" />
                <p className="text-sm">{merchants.length === 0 ? "No merchants yet. Add them in Settings." : "No matches."}</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default DSMView;

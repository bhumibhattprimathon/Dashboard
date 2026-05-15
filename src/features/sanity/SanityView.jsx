import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Plus, X, ChevronRight, ChevronDown, Check, ExternalLink,
  AlertCircle, ShieldCheck, Clock, Activity, FileText, Copy,
  LayoutGrid, Target, MinusCircle, AlertTriangle, CheckCircle2, XCircle,
} from "lucide-react";
import Dropdown from "../../components/ui/Dropdown";
import {
  fetchChecklistTemplates, fetchChecklistRuns, createChecklistRun,
  fetchChecklistItems, createChecklistItemsFromTemplates,
  updateChecklistItem, bulkUpdateChecklistItems,
} from "../../db";
import {
  SANITY_CATEGORIES, CATEGORY_COLORS, PRIORITY_COLORS,
  STATUS_LABELS, STATUS_COLORS, linkifyJira, parseMinutes,
} from "./constants";
import MiniDonut from "./MiniDonut";
import RingProgress from "./RingProgress";

const SanityView = ({ merchants, currentUser, isAdmin }) => {
  const [templates, setTemplates] = useState([]);
  const [runs, setRuns] = useState([]);
  const [items, setItems] = useState([]);
  const [selectedMerchant, setSelectedMerchant] = useState("");
  const [selectedRunId, setSelectedRunId] = useState("");
  const [liveType, setLiveType] = useState("after_live");
  const [applicableFilter, setApplicableFilter] = useState("All");
  const [collapsed, setCollapsed] = useState({});
  const [saving, setSaving] = useState({});
  const [showReport, setShowReport] = useState(false);
  const [reportText, setReportText] = useState("");
  const [compareMode, setCompareMode] = useState(false);
  const [compareRunId, setCompareRunId] = useState("");
  const [compareItems, setCompareItems] = useState([]);
  const [focusedRow, setFocusedRow] = useState(-1);
  const debounceTimers = useRef({});
  const rowRefs = useRef({});

  // Load templates on mount
  useEffect(() => { fetchChecklistTemplates().then(setTemplates).catch(console.error); }, []);

  // Load runs when merchant changes
  useEffect(() => {
    if (!selectedMerchant) { setRuns([]); setSelectedRunId(""); return; }
    fetchChecklistRuns(selectedMerchant).then((r) => { setRuns(r); if (r.length) setSelectedRunId(r[0].id); else setSelectedRunId(""); }).catch(console.error);
  }, [selectedMerchant]);

  // Load items when run changes
  useEffect(() => {
    if (!selectedRunId) { setItems([]); return; }
    fetchChecklistItems(selectedRunId).then(setItems).catch(console.error);
  }, [selectedRunId]);

  // Load compare items
  useEffect(() => {
    if (!compareRunId) { setCompareItems([]); return; }
    fetchChecklistItems(compareRunId).then(setCompareItems).catch(console.error);
  }, [compareRunId]);

  // Auto-select first merchant
  useEffect(() => {
    if (!selectedMerchant && merchants.length) setSelectedMerchant(merchants[0].id);
  }, [merchants, selectedMerchant]);

  const currentRun = runs.find((r) => r.id === selectedRunId);
  const merchantName = merchants.find((m) => m.id === selectedMerchant)?.name || "";

  // Filter items by liveType toggle and applicable_to filter
  const filtered = useMemo(() => {
    return items.filter((it) => {
      if (it.liveType !== liveType) return false;
      const appMatch = applicableFilter === "All" || it.applicableTo === "Both" || it.applicableTo === applicableFilter;
      return appMatch;
    });
  }, [items, applicableFilter, liveType]);

  // Group by category
  const grouped = useMemo(() => {
    const map = {};
    SANITY_CATEGORIES.forEach((c) => { map[c] = []; });
    filtered.forEach((it) => { if (map[it.category]) map[it.category].push(it); });
    return map;
  }, [filtered]);

  // Stats
  const stats = useMemo(() => {
    const s = { pass: 0, fail: 0, blocked: 0, na: 0, pending: 0, total: filtered.length };
    filtered.forEach((it) => { s[it.status] = (s[it.status] || 0) + 1; });
    return s;
  }, [filtered]);

  const estimatedMinutes = useMemo(() => {
    return filtered.filter((it) => it.status === "pending").reduce((acc, it) => acc + parseMinutes(it.estimatedTime), 0);
  }, [filtered]);

  const lastUpdated = useMemo(() => {
    if (!items.length) return null;
    let latest = items[0];
    items.forEach((it) => { if (it.updatedAt > latest.updatedAt) latest = it; });
    return latest;
  }, [items]);

  // Create new run — copies ALL templates (before + after), duplicating "both" items
  const handleNewRun = async () => {
    if (!selectedMerchant) return;
    const m = merchants.find((x) => x.id === selectedMerchant);
    const label = `${m?.name || "Merchant"} - Sanity - ${new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}`;
    try {
      const run = await createChecklistRun({ merchantId: selectedMerchant, runLabel: label, createdBy: currentUser.email });
      await createChecklistItemsFromTemplates(run.id, templates);
      const newRuns = await fetchChecklistRuns(selectedMerchant);
      setRuns(newRuns);
      setSelectedRunId(run.id);
    } catch (e) { console.error(e); }
  };

  // Update item with debounce
  const handleItemUpdate = (id, patch) => {
    setItems((prev) => prev.map((it) => it.id === id ? { ...it, ...patch, updatedBy: currentUser.email, updatedAt: new Date().toISOString() } : it));
    clearTimeout(debounceTimers.current[id]);
    debounceTimers.current[id] = setTimeout(async () => {
      setSaving((s) => ({ ...s, [id]: true }));
      await updateChecklistItem(id, { ...patch, updatedBy: currentUser.email }).catch(console.error);
      setSaving((s) => ({ ...s, [id]: false }));
    }, 600);
  };

  const handleStatusToggle = (item, newStatus) => {
    const status = item.status === newStatus ? "pending" : newStatus;
    handleItemUpdate(item.id, { status });
  };

  // Bulk actions
  const handleBulkNa = async (category) => {
    const catItems = grouped[category] || [];
    const ids = catItems.map((it) => it.id);
    setItems((prev) => prev.map((it) => ids.includes(it.id) ? { ...it, status: "na", updatedBy: currentUser.email } : it));
    await bulkUpdateChecklistItems(ids, { status: "na", updatedBy: currentUser.email }).catch(console.error);
  };

  const handleResetCategory = async (category) => {
    const catItems = grouped[category] || [];
    const ids = catItems.map((it) => it.id);
    setItems((prev) => prev.map((it) => ids.includes(it.id) ? { ...it, status: "pending", remarksQa: "", updatedBy: currentUser.email } : it));
    await bulkUpdateChecklistItems(ids, { status: "pending", remarksQa: "", updatedBy: currentUser.email }).catch(console.error);
  };

  // Generate report
  const generateReport = () => {
    const m = merchants.find((x) => x.id === selectedMerchant);
    const date = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    const typeLabel = liveType === "before_live" ? "Before Live" : "After Live";

    const passItems = filtered.filter((it) => it.status === "pass");
    const failItems = filtered.filter((it) => it.status === "fail");
    const blockedItems = filtered.filter((it) => it.status === "blocked");

    let report = `${m?.name || "Merchant"} — ${typeLabel} Sanity Status (${date})\n`;
    report += `~${stats.pass} Pass · ${stats.fail} Fail · ~${stats.blocked} Blocked · ${stats.na} N/A · ${stats.pending} Pending\n`;

    if (passItems.length) {
      report += `\nPass — Core Flow Stable:\n\n`;
      // Group pass items by category, summarize
      const passByCat = {};
      passItems.forEach((it) => { if (!passByCat[it.category]) passByCat[it.category] = []; passByCat[it.category].push(it); });
      Object.entries(passByCat).forEach(([, catItems]) => {
        if (catItems.length <= 3) {
          catItems.forEach((it) => { report += `  ${it.task}\n`; });
        } else {
          // Summarize: list first few, then combine related ones
          const names = catItems.map((it) => it.task);
          // Try to fit on fewer lines by joining short names
          let line = "  ";
          const lines = [];
          names.forEach((n, i) => {
            const short = n.length > 60 ? n.slice(0, 57) + "..." : n;
            if (line.length + short.length > 100) {
              lines.push(line);
              line = "  " + short + (i < names.length - 1 ? ", " : "");
            } else {
              line += short + (i < names.length - 1 ? ", " : "");
            }
          });
          if (line.trim()) lines.push(line);
          report += lines.join("\n") + "\n";
        }
      });
    }

    if (failItems.length) {
      report += `\n\nFail:\n\n`;
      failItems.forEach((it) => {
        const remarks = it.remarksQa ? ` — ${it.remarksQa}` : "";
        report += `  ${it.task}${remarks}\n`;
      });
    }

    if (blockedItems.length) {
      report += `\n\nBlocked:\n\n`;
      // Group blocked items by shared remarks
      const remarksMap = {};
      blockedItems.forEach((it) => {
        const key = it.remarksQa || "__none__";
        if (!remarksMap[key]) remarksMap[key] = [];
        remarksMap[key].push(it);
      });
      Object.entries(remarksMap).forEach(([remark, items]) => {
        if (items.length > 1 && remark !== "__none__") {
          report += `  ${items.map((it) => it.task).join(", ")} — ${remark}\n`;
        } else {
          items.forEach((it) => {
            const remarks = it.remarksQa ? ` — ${it.remarksQa}` : "";
            report += `  ${it.task}${remarks}\n`;
          });
        }
      });
    }

    setReportText(report);
    setShowReport(true);
  };

  // Keyboard navigation
  const flatItems = useMemo(() => {
    const result = [];
    SANITY_CATEGORIES.forEach((cat) => {
      if (!collapsed[cat] && grouped[cat]?.length) {
        grouped[cat].forEach((it) => result.push(it));
      }
    });
    return result;
  }, [grouped, collapsed]);

  useEffect(() => {
    const handler = (e) => {
      if (focusedRow < 0 || focusedRow >= flatItems.length) return;
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT") return;
      const item = flatItems[focusedRow];
      if (!item) return;
      if (e.key === "p" || e.key === "P") { e.preventDefault(); handleStatusToggle(item, "pass"); }
      else if (e.key === "f" || e.key === "F") { e.preventDefault(); handleStatusToggle(item, "fail"); }
      else if (e.key === "b" || e.key === "B") { e.preventDefault(); handleStatusToggle(item, "blocked"); }
      else if (e.key === "n" || e.key === "N") { e.preventDefault(); handleStatusToggle(item, "na"); }
      else if (e.key === "ArrowDown") { e.preventDefault(); setFocusedRow((r) => Math.min(r + 1, flatItems.length - 1)); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setFocusedRow((r) => Math.max(r - 1, 0)); }
      else if (e.key === "Escape") { setFocusedRow(-1); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [focusedRow, flatItems]);

  // Scroll focused row into view
  useEffect(() => {
    if (focusedRow >= 0 && flatItems[focusedRow]) {
      const el = rowRefs.current[flatItems[focusedRow].id];
      if (el) el.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [focusedRow, flatItems]);

  // Failed + blocked items for summary
  const failedItems = useMemo(() => filtered.filter((it) => it.status === "fail"), [filtered]);
  const blockedItemsList = useMemo(() => filtered.filter((it) => it.status === "blocked"), [filtered]);

  const failedGrouped = useMemo(() => {
    const map = {};
    failedItems.forEach((it) => { if (!map[it.category]) map[it.category] = []; map[it.category].push(it); });
    return map;
  }, [failedItems]);

  const copyFailedSummary = () => {
    let text = `SANITY CHECKLIST — FAILED ITEMS\nMerchant: ${merchantName} | ${liveType === "before_live" ? "Before" : "After"} Go-Live | ${new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}\nRun by: ${currentUser.email}\n${"─".repeat(40)}\n`;
    Object.entries(failedGrouped).forEach(([cat, items]) => {
      text += `\n${cat} (${items.length} failed)\n`;
      items.forEach((it) => { text += `  #${it.sNo}  ${it.task}${it.remarksQa ? ` — ${it.remarksQa}` : ""}\n`; });
    });
    text += `${"─".repeat(40)}\nTotal: ${stats.fail} failed / ${stats.total} items | ${stats.pass} passed | ${stats.na} N/A | ${stats.pending} pending`;
    navigator.clipboard.writeText(text);
  };

  // Compare logic
  const compareData = useMemo(() => {
    if (!compareItems.length || !items.length) return [];
    return items.map((itemB) => {
      const itemA = compareItems.find((a) => a.templateId === itemB.templateId);
      let change = "unchanged";
      if (itemA) {
        const wasGood = itemA.status === "pass";
        const wasBad = itemA.status === "fail" || itemA.status === "blocked" || itemA.status === "pending";
        const isGood = itemB.status === "pass";
        const isBad = itemB.status === "fail" || itemB.status === "blocked";
        if (wasBad && isGood) change = "improved";
        else if (wasGood && isBad) change = "regressed";
        else if ((itemA.status === "fail" || itemA.status === "blocked") && (itemB.status === "fail" || itemB.status === "blocked")) change = "still_failing";
      }
      return { ...itemB, statusA: itemA?.status || "pending", change };
    });
  }, [items, compareItems]);

  const [compareFilter, setCompareFilter] = useState("all");
  const [viewMode, setViewMode] = useState("category"); // "category" or "priority"
  const [statusFilter, setStatusFilter] = useState("all"); // "all", "pending", "pass", "fail", "blocked", "na"
  const [expandedRemarks, setExpandedRemarks] = useState({});

  // Priority stats
  const priorityStats = useMemo(() => {
    const ps = { P0: { total: 0, done: 0, fail: 0, blocked: 0, pass: 0, pending: 0, na: 0, items: [] }, P1: { total: 0, done: 0, fail: 0, blocked: 0, pass: 0, pending: 0, na: 0, items: [] }, P2: { total: 0, done: 0, fail: 0, blocked: 0, pass: 0, pending: 0, na: 0, items: [] } };
    filtered.forEach((it) => {
      const p = ps[it.priority] || ps.P2;
      p.total++;
      p[it.status] = (p[it.status] || 0) + 1;
      if (it.status !== "pending") p.done++;
      p.items.push(it);
    });
    return ps;
  }, [filtered]);

  // Status-filtered items for rendering
  const statusFiltered = useMemo(() => {
    if (statusFilter === "all") return filtered;
    return filtered.filter((it) => it.status === statusFilter);
  }, [filtered, statusFilter]);

  // Grouped for status-filtered
  const groupedFiltered = useMemo(() => {
    const map = {};
    SANITY_CATEGORIES.forEach((c) => { map[c] = []; });
    statusFiltered.forEach((it) => { if (map[it.category]) map[it.category].push(it); });
    return map;
  }, [statusFiltered]);

  // Sort categories by failures first
  const sortedCategories = useMemo(() => {
    return [...SANITY_CATEGORIES].sort((a, b) => {
      const aItems = grouped[a] || [];
      const bItems = grouped[b] || [];
      const aFail = aItems.filter((it) => it.status === "fail" || it.status === "blocked").length;
      const bFail = bItems.filter((it) => it.status === "fail" || it.status === "blocked").length;
      if (bFail !== aFail) return bFail - aFail;
      const aPending = aItems.filter((it) => it.status === "pending").length;
      const bPending = bItems.filter((it) => it.status === "pending").length;
      return bPending - aPending;
    });
  }, [grouped]);

  if (!merchants.length) {
    return (
      <div className="space-y-4">
        <h1 className="font-display text-3xl sm:text-4xl tracking-tight" style={{ color: "var(--ink)" }}>
          <em className="italic font-normal">Sanity</em> checklist
        </h1>
        <div className="text-center py-16" style={{ color: "var(--muted)" }}>
          <ShieldCheck size={40} className="mx-auto mb-3 opacity-40" />
          <p className="text-sm">No merchants yet. Add merchants in Settings or DSM first.</p>
        </div>
      </div>
    );
  }

  // Shared status button renderer for both desktop and mobile
  const renderStatusButtons = (item, size = "normal") => {
    const btns = [
      { key: "pass", label: "Pass", icon: Check, color: "#22C55E", activeBg: "#D1FAE5", activeBorder: "#86EFAC" },
      { key: "fail", label: "Fail", icon: X, color: "#EF4444", activeBg: "#FEE2E2", activeBorder: "#FCA5A5" },
      { key: "na", label: "N/A", icon: MinusCircle, color: "#9CA3AF", activeBg: "#F3F4F6", activeBorder: "#D1D5DB" },
      { key: "blocked", label: "Blocked", icon: AlertTriangle, color: "#F59E0B", activeBg: "#FEF3C7", activeBorder: "#FDE68A" },
    ];
    const isSmall = size === "small";
    return (
      <div className="flex gap-1.5">
        {btns.map((s) => {
          const active = item.status === s.key;
          const Icon = s.icon;
          return (
            <button key={s.key}
              onClick={(e) => { e.stopPropagation(); handleStatusToggle(item, s.key); }}
              className={`inline-flex items-center gap-1 rounded-full font-semibold transition-all ${isSmall ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]"}`}
              style={{
                background: active ? s.activeBg : "var(--surface-2)",
                color: active ? s.color : "var(--muted)",
                border: `1.5px solid ${active ? s.activeBorder : "transparent"}`,
                transform: active ? "scale(1.05)" : "scale(1)",
              }}
              title={s.label}
            >
              <Icon size={isSmall ? 10 : 12} />
              {s.label}
            </button>
          );
        })}
      </div>
    );
  };

  // Render a single item row (desktop)
  const renderItemRow = (item, showCategory = false) => {
    const globalIdx = flatItems.findIndex((fi) => fi.id === item.id);
    const isFocused = globalIdx === focusedRow;
    const rowBg = item.status === "fail" ? "#FEF2F2"
      : item.status === "blocked" ? "#FFFBEB"
      : item.status === "pass" ? "#F0FDF4"
      : item.status === "na" ? "#FAFAFA"
      : "transparent";
    const rowOpacity = item.status === "na" ? 0.55 : 1;
    const pc = PRIORITY_COLORS[item.priority] || PRIORITY_COLORS.P2;
    const isExpanded = expandedRemarks[item.id];

    return (
      <React.Fragment key={item.id}>
        <tr
          ref={(el) => { rowRefs.current[item.id] = el; }}
          onClick={() => setFocusedRow(globalIdx)}
          className="border-t cursor-pointer transition-all group"
          style={{
            borderColor: "var(--line)",
            background: rowBg,
            opacity: rowOpacity,
            boxShadow: isFocused ? "inset 3px 0 0 var(--accent)" : "none",
          }}
        >
          <td className="py-2.5 px-3 text-xs font-mono" style={{ color: "var(--muted)" }}>{item.sNo}</td>
          <td className="py-2.5 px-3">
            <div className="flex items-start gap-2">
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 mt-0.5" style={{ background: pc.bg, color: pc.fg }}>{item.priority}</span>
              <div>
                <div className="text-[13px] leading-snug" style={{ color: "var(--ink)" }}>{item.task}</div>
                {showCategory && <span className="text-[10px] mt-0.5 inline-block" style={{ color: "var(--muted)" }}>{item.category}</span>}
              </div>
            </div>
          </td>
          <td className="py-2.5 px-3 text-center">
            <select value={item.owner} onChange={(e) => { e.stopPropagation(); handleItemUpdate(item.id, { owner: e.target.value }); }}
              className="text-[11px] font-medium rounded-full px-2 py-0.5 border cursor-pointer" style={{ borderColor: "var(--line-2)", color: "var(--ink-2)", background: "var(--surface-2)" }}>
              <option value="QA">QA</option>
              <option value="FE Tech Lead">FE Lead</option>
              <option value="Product">Product</option>
            </select>
          </td>
          <td className="py-2.5 px-3">
            {renderStatusButtons(item)}
          </td>
          <td className="py-2.5 px-3">
            <div className="relative flex items-center gap-1">
              <input
                value={item.remarksQa}
                onChange={(e) => handleItemUpdate(item.id, { remarksQa: e.target.value })}
                onClick={(e) => e.stopPropagation()}
                onFocus={() => setExpandedRemarks((r) => ({ ...r, [item.id]: true }))}
                onBlur={() => setTimeout(() => setExpandedRemarks((r) => ({ ...r, [item.id]: false })), 200)}
                placeholder={item.status === "fail" ? "Required — add remarks..." : ""}
                className="w-full text-[12px] border rounded-lg px-2.5 py-1.5 outline-none focus:ring-2 transition-all"
                style={{
                  borderColor: item.status === "fail" && !item.remarksQa ? "#FCA5A5" : "var(--line-2)",
                  color: "var(--ink)",
                  background: "var(--surface-2)",
                  "--tw-ring-color": item.status === "fail" && !item.remarksQa ? "#FCA5A5" : "var(--accent)",
                }}
              />
              {item.status === "fail" && !item.remarksQa && (
                <span className="absolute -right-1 -top-1 w-2 h-2 rounded-full" style={{ background: "#EF4444" }} />
              )}
              {saving[item.id] && <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-medium" style={{ color: "var(--accent)" }}>saving...</span>}
            </div>
          </td>
          <td className="py-2.5 px-3 text-center">
            <Dropdown
              trigger={<button className="p-1.5 rounded-lg hover:bg-[var(--surface-2)] opacity-50 group-hover:opacity-100 transition-opacity"><AlertCircle size={14} style={{ color: "var(--muted)" }} /></button>}
              align="right"
            >
              <div className="p-3 max-w-[320px] text-xs space-y-2" style={{ color: "var(--ink)" }}>
                <div className="font-semibold">What to check:</div>
                <div style={{ color: "var(--ink-2)" }}>{item.remarksDefine || "No description available."}</div>
                {item.estimatedTime && <div className="flex items-center gap-1" style={{ color: "var(--muted)" }}><Clock size={10} /> Est. {item.estimatedTime}</div>}
                {item.toolsUrl && (
                  <a href={item.toolsUrl} target="_blank" rel="noopener noreferrer" className="text-xs underline flex items-center gap-1 font-medium" style={{ color: "var(--accent)" }}>
                    Open tool <ExternalLink size={10} />
                  </a>
                )}
              </div>
            </Dropdown>
          </td>
        </tr>
      </React.Fragment>
    );
  };

  // Render a single item card (mobile)
  const renderItemCard = (item, showCategory = false) => {
    const pc = PRIORITY_COLORS[item.priority] || PRIORITY_COLORS.P2;
    return (
      <div key={item.id} className="rounded-xl border p-3.5 space-y-2.5 transition-all"
        style={{
          background: item.status === "fail" ? "#FEF2F2" : item.status === "blocked" ? "#FFFBEB" : item.status === "pass" ? "#F0FDF4" : "var(--surface)",
          borderColor: item.status === "fail" ? "#FECACA" : item.status === "blocked" ? "#FDE68A" : "var(--line)",
          opacity: item.status === "na" ? 0.55 : 1,
        }}>
        <div className="flex items-start gap-2">
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 mt-0.5" style={{ background: pc.bg, color: pc.fg }}>{item.priority}</span>
          <div className="flex-1">
            <div className="text-[13px] leading-snug" style={{ color: "var(--ink)" }}>
              <span className="font-mono text-[11px] mr-1" style={{ color: "var(--muted)" }}>#{item.sNo}</span>
              {item.task}
            </div>
            {showCategory && <span className="text-[10px] mt-0.5 inline-block" style={{ color: "var(--muted)" }}>{item.category}</span>}
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <select value={item.owner} onChange={(e) => handleItemUpdate(item.id, { owner: e.target.value })}
            className="text-[11px] font-medium rounded-full px-2 py-1 border" style={{ borderColor: "var(--line-2)", color: "var(--ink-2)", background: "var(--surface-2)" }}>
            <option value="QA">QA</option>
            <option value="FE Tech Lead">FE Lead</option>
            <option value="Product">Product</option>
          </select>
          {renderStatusButtons(item, "small")}
          {saving[item.id] && <span className="text-[9px] font-medium" style={{ color: "var(--accent)" }}>saving...</span>}
        </div>
        <div className="relative">
          <input
            value={item.remarksQa}
            onChange={(e) => handleItemUpdate(item.id, { remarksQa: e.target.value })}
            placeholder={item.status === "fail" ? "Required — add remarks..." : "Remarks"}
            className="w-full text-[12px] border rounded-lg px-2.5 py-1.5 outline-none focus:ring-2"
            style={{
              borderColor: item.status === "fail" && !item.remarksQa ? "#FCA5A5" : "var(--line-2)",
              color: "var(--ink)",
              background: "var(--surface-2)",
            }}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl sm:text-4xl tracking-tight" style={{ color: "var(--ink)" }}>
          <em className="italic font-normal">Sanity</em> checklist
        </h1>
        <p className="text-[12.5px] mt-1" style={{ color: "var(--muted)" }}>Go-live sanity checks for merchants <span className="font-mono text-[10px] opacity-60 ml-2">P=Pass F=Fail B=Blocked N=N/A ↑↓=Nav</span></p>
      </div>

      {/* Controls row */}
      <div className="flex flex-wrap items-center gap-2">
        <select value={selectedMerchant} onChange={(e) => setSelectedMerchant(e.target.value)}
          className="bg-[var(--surface)] border rounded-lg px-3 py-2 text-sm font-medium" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }}>
          {merchants.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>

        {runs.length > 0 && (
          <select value={selectedRunId} onChange={(e) => setSelectedRunId(e.target.value)}
            className="bg-[var(--surface)] border rounded-lg px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }}>
            {runs.map((r) => <option key={r.id} value={r.id}>{r.runLabel} {r.status === "completed" ? "✓" : ""}</option>)}
          </select>
        )}

        <button onClick={handleNewRun}
          className="px-3 py-2 rounded-lg text-white text-xs font-medium inline-flex items-center gap-1.5" style={{ background: "var(--accent)" }}>
          <Plus size={13} /> New Run
        </button>

        {runs.length > 1 && (
          <button onClick={() => setCompareMode(!compareMode)}
            className="px-3 py-2 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5"
            style={{ borderColor: compareMode ? "var(--accent)" : "var(--line-2)", color: compareMode ? "var(--accent)" : "var(--ink-2)", background: compareMode ? "var(--accent-soft)" : "var(--surface)" }}>
            <Activity size={13} /> Compare
          </button>
        )}
      </div>

      {/* Filter bar: Before/After + Platform + Status tabs + View toggle */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Before/After toggle */}
        <div className="inline-flex rounded-lg border p-0.5" style={{ borderColor: "var(--line-2)", background: "var(--surface)" }}>
          {[{ id: "before_live", label: "Before Go-Live" }, { id: "after_live", label: "After Go-Live" }].map((t) => (
            <button key={t.id} onClick={() => setLiveType(t.id)}
              className="px-3 py-1.5 rounded-md text-xs font-medium transition-all"
              style={{ background: liveType === t.id ? "var(--ink)" : "transparent", color: liveType === t.id ? "white" : "var(--ink-2)" }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Platform filter */}
        <div className="inline-flex rounded-lg border p-0.5" style={{ borderColor: "var(--line-2)", background: "var(--surface)" }}>
          {["All", "Both", "Shopify", "Custom BE"].map((f) => (
            <button key={f} onClick={() => setApplicableFilter(f)}
              className="px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-all"
              style={{ background: applicableFilter === f ? "var(--accent)" : "transparent", color: applicableFilter === f ? "white" : "var(--ink-2)" }}>
              {f}
            </button>
          ))}
        </div>

        {/* View mode toggle */}
        <div className="inline-flex rounded-lg border p-0.5 ml-auto" style={{ borderColor: "var(--line-2)", background: "var(--surface)" }}>
          <button onClick={() => setViewMode("category")}
            className="px-2.5 py-1.5 rounded-md text-[11px] font-medium inline-flex items-center gap-1 transition-all"
            style={{ background: viewMode === "category" ? "var(--ink)" : "transparent", color: viewMode === "category" ? "white" : "var(--ink-2)" }}>
            <LayoutGrid size={11} /> Category
          </button>
          <button onClick={() => setViewMode("priority")}
            className="px-2.5 py-1.5 rounded-md text-[11px] font-medium inline-flex items-center gap-1 transition-all"
            style={{ background: viewMode === "priority" ? "var(--ink)" : "transparent", color: viewMode === "priority" ? "white" : "var(--ink-2)" }}>
            <Target size={11} /> Priority
          </button>
        </div>
      </div>

      {/* Status filter tabs with counts */}
      {items.length > 0 && !compareMode && (
        <div className="flex flex-wrap gap-2">
          {[
            { key: "all", label: "All", count: stats.total, color: "var(--ink)", bg: "var(--surface-2)" },
            { key: "pending", label: "Pending", count: stats.pending, color: "#6B7280", bg: "#F3F4F6" },
            { key: "pass", label: "Pass", count: stats.pass, color: "#065F46", bg: "#D1FAE5" },
            { key: "fail", label: "Fail", count: stats.fail, color: "#991B1B", bg: "#FEE2E2" },
            { key: "blocked", label: "Blocked", count: stats.blocked, color: "#92400E", bg: "#FEF3C7" },
            { key: "na", label: "N/A", count: stats.na, color: "#6B7280", bg: "#F3F4F6" },
          ].map((tab) => (
            <button key={tab.key} onClick={() => setStatusFilter(tab.key)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all"
              style={{
                background: statusFilter === tab.key ? tab.bg : "var(--surface)",
                color: statusFilter === tab.key ? tab.color : "var(--muted)",
                border: statusFilter === tab.key ? `1.5px solid ${tab.color}30` : "1.5px solid transparent",
                fontWeight: statusFilter === tab.key ? 700 : 500,
              }}>
              {tab.label}
              <span className="text-[10px] font-bold px-1.5 py-0 rounded-full" style={{
                background: statusFilter === tab.key ? `${tab.color}18` : "var(--surface-2)",
                color: tab.count > 0 ? tab.color : "var(--muted)",
              }}>{tab.count}</span>
            </button>
          ))}
        </div>
      )}

      {/* Compare mode */}
      {compareMode && (
        <div className="rounded-xl border p-4 space-y-3" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-sm font-medium" style={{ color: "var(--ink)" }}>Compare:</span>
            <select value={compareRunId} onChange={(e) => setCompareRunId(e.target.value)}
              className="bg-[var(--surface-2)] border rounded-lg px-3 py-1.5 text-sm" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }}>
              <option value="">Select run to compare...</option>
              {runs.filter((r) => r.id !== selectedRunId).map((r) => <option key={r.id} value={r.id}>{r.runLabel}</option>)}
            </select>
            <span className="text-xs" style={{ color: "var(--muted)" }}>vs current run</span>
          </div>

          {compareItems.length > 0 && (
            <>
              <div className="flex gap-2 text-xs">
                {(() => {
                  const improved = compareData.filter((d) => d.change === "improved").length;
                  const regressed = compareData.filter((d) => d.change === "regressed").length;
                  const still = compareData.filter((d) => d.change === "still_failing").length;
                  return (
                    <>
                      <span className="px-2 py-1 rounded" style={{ background: "#D1FAE5", color: "#065F46" }}>↑ {improved} Fixed</span>
                      <span className="px-2 py-1 rounded" style={{ background: "#FEE2E2", color: "#991B1B" }}>↓ {regressed} Regressed</span>
                      <span className="px-2 py-1 rounded" style={{ background: "#FEF3C7", color: "#92400E" }}>⚠ {still} Still Failing</span>
                    </>
                  );
                })()}
              </div>

              <div className="flex gap-1.5 mb-2">
                {["all", "improved", "regressed", "still_failing"].map((f) => (
                  <button key={f} onClick={() => setCompareFilter(f)}
                    className="px-2 py-1 rounded text-[11px] font-medium"
                    style={{ background: compareFilter === f ? "var(--ink)" : "var(--surface-2)", color: compareFilter === f ? "white" : "var(--ink-2)" }}>
                    {f === "all" ? "All" : f === "improved" ? "↑ Fixed" : f === "regressed" ? "↓ Regressed" : "⚠ Still Failing"}
                  </button>
                ))}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-[11px] uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                      <th className="text-left py-1.5 px-2">#</th>
                      <th className="text-left py-1.5 px-2">Task</th>
                      <th className="text-center py-1.5 px-2">Previous</th>
                      <th className="text-center py-1.5 px-2">Current</th>
                      <th className="text-center py-1.5 px-2">Change</th>
                    </tr>
                  </thead>
                  <tbody>
                    {compareData.filter((d) => compareFilter === "all" || d.change === compareFilter).map((d) => (
                      <tr key={d.id} className="border-t" style={{ borderColor: "var(--line)" }}>
                        <td className="py-1.5 px-2 text-xs font-mono" style={{ color: "var(--muted)" }}>{d.sNo}</td>
                        <td className="py-1.5 px-2" style={{ color: "var(--ink)" }}>{d.task}</td>
                        <td className="py-1.5 px-2 text-center">
                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded" style={{ ...STATUS_COLORS[d.statusA] }}>{STATUS_LABELS[d.statusA]}</span>
                        </td>
                        <td className="py-1.5 px-2 text-center">
                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded" style={{ ...STATUS_COLORS[d.status] }}>{STATUS_LABELS[d.status]}</span>
                        </td>
                        <td className="py-1.5 px-2 text-center text-xs font-medium" style={{ color: d.change === "improved" ? "#065F46" : d.change === "regressed" ? "#991B1B" : d.change === "still_failing" ? "#92400E" : "var(--muted)" }}>
                          {d.change === "improved" ? "↑ Fixed" : d.change === "regressed" ? "↓ Regressed" : d.change === "still_failing" ? "⚠ Still" : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* ============ DASHBOARD HEADER with Ring Progress ============ */}
      {items.length > 0 && !compareMode && (
        <div className="rounded-2xl border p-5" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Ring chart */}
            <RingProgress stats={stats} />

            {/* Stats grid */}
            <div className="flex-1 space-y-4 w-full">
              {/* Main progress bar */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-semibold" style={{ color: "var(--ink)" }}>Overall Progress</span>
                  {estimatedMinutes > 0 && (
                    <span className="text-xs font-medium inline-flex items-center gap-1" style={{ color: "var(--accent)" }}>
                      <Clock size={11} />~{estimatedMinutes} min remaining
                    </span>
                  )}
                </div>
                <div className="h-3 rounded-full overflow-hidden flex" style={{ background: "var(--surface-2)" }}>
                  {stats.pass > 0 && <div className="transition-all duration-500" style={{ width: `${(stats.pass / stats.total) * 100}%`, background: "#22C55E" }} />}
                  {stats.fail > 0 && <div className="transition-all duration-500" style={{ width: `${(stats.fail / stats.total) * 100}%`, background: "#EF4444" }} />}
                  {stats.blocked > 0 && <div className="transition-all duration-500" style={{ width: `${(stats.blocked / stats.total) * 100}%`, background: "#F59E0B" }} />}
                  {stats.na > 0 && <div className="transition-all duration-500" style={{ width: `${(stats.na / stats.total) * 100}%`, background: "#D1D5DB" }} />}
                </div>
              </div>

              {/* Status legend */}
              <div className="flex flex-wrap gap-3">
                {[
                  { label: "Pass", count: stats.pass, color: "#22C55E", bg: "#D1FAE5" },
                  { label: "Fail", count: stats.fail, color: "#EF4444", bg: "#FEE2E2" },
                  { label: "Blocked", count: stats.blocked, color: "#F59E0B", bg: "#FEF3C7" },
                  { label: "N/A", count: stats.na, color: "#9CA3AF", bg: "#F3F4F6" },
                  { label: "Pending", count: stats.pending, color: "#6B7280", bg: "#F3F4F6" },
                ].map((s) => (
                  <div key={s.label} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium" style={{ background: s.bg, color: s.color }}>
                    <span className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                    {s.count} {s.label}
                  </div>
                ))}
              </div>

              {/* Priority breakdown */}
              <div className="flex flex-wrap gap-3">
                {["P0", "P1", "P2"].map((p) => {
                  const ps = priorityStats[p];
                  const pColor = PRIORITY_COLORS[p];
                  const donePct = ps.total ? Math.round((ps.done / ps.total) * 100) : 0;
                  return (
                    <div key={p} className="flex items-center gap-2 px-3 py-1.5 rounded-lg border" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded" style={{ background: pColor.bg, color: pColor.fg }}>{p}</span>
                      <div className="w-16 h-1.5 rounded-full overflow-hidden" style={{ background: "var(--surface-2)" }}>
                        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${donePct}%`, background: pColor.fg }} />
                      </div>
                      <span className="text-[11px] font-mono" style={{ color: "var(--ink-2)" }}>{ps.done}/{ps.total}</span>
                      {ps.fail > 0 && <span className="text-[10px] font-bold" style={{ color: "#EF4444" }}>{ps.fail}F</span>}
                    </div>
                  );
                })}
              </div>

              {/* Last updated */}
              <div className="flex items-center justify-between">
                {lastUpdated && (
                  <span className="text-[11px]" style={{ color: "var(--muted)" }}>
                    Last updated {(() => {
                      const diff = Date.now() - new Date(lastUpdated.updatedAt).getTime();
                      const mins = Math.floor(diff / 60000);
                      if (mins < 1) return "just now";
                      if (mins < 60) return `${mins} min ago`;
                      return `${Math.floor(mins / 60)}h ago`;
                    })()} {lastUpdated.updatedBy && `by ${lastUpdated.updatedBy.split("@")[0]}`}
                  </span>
                )}
                <button onClick={generateReport}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5" style={{ background: "var(--accent)", color: "white" }}>
                  <FileText size={12} /> Generate Report
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============ PRIORITY VIEW ============ */}
      {!compareMode && viewMode === "priority" && items.length > 0 && (
        <div className="space-y-4">
          {["P0", "P1", "P2"].map((p) => {
            const ps = priorityStats[p];
            if (!ps.total) return null;
            const pColor = PRIORITY_COLORS[p];
            const priorityLabel = p === "P0" ? "Must Fix" : p === "P1" ? "Should Fix" : "Nice to Have";
            const pItems = ps.items.filter((it) => statusFilter === "all" || it.status === statusFilter);
            if (!pItems.length) return null;
            const donePct = ps.total ? Math.round((ps.done / ps.total) * 100) : 0;

            return (
              <div key={p} className="rounded-xl border overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
                {/* Priority group header */}
                <div className="px-4 py-3 flex items-center gap-3" style={{ background: `${pColor.bg}60`, borderBottom: `2px solid ${pColor.fg}30` }}>
                  <span className="text-sm font-bold px-2.5 py-1 rounded-lg" style={{ background: pColor.bg, color: pColor.fg }}>{p}</span>
                  <span className="text-sm font-semibold" style={{ color: pColor.fg }}>{priorityLabel}</span>
                  <span className="text-xs" style={{ color: "var(--muted)" }}>{pItems.length} items</span>
                  <div className="ml-auto flex items-center gap-2">
                    <div className="w-24 h-2 rounded-full overflow-hidden" style={{ background: "var(--surface-2)" }}>
                      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${donePct}%`, background: pColor.fg }} />
                    </div>
                    <span className="text-xs font-mono font-medium" style={{ color: pColor.fg }}>{donePct}%</span>
                  </div>
                </div>

                {/* Desktop table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-[10px] uppercase tracking-wider border-b" style={{ color: "var(--muted)", borderColor: "var(--line)" }}>
                        <th className="text-left py-2 px-3 w-[50px]">#</th>
                        <th className="text-left py-2 px-3">Task</th>
                        <th className="text-center py-2 px-3 w-[90px]">Owner</th>
                        <th className="text-left py-2 px-3 w-[260px]">Status</th>
                        <th className="text-left py-2 px-3 w-[200px]">Remarks</th>
                        <th className="text-center py-2 px-3 w-[40px]"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {pItems.map((item) => renderItemRow(item, true))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile cards */}
                <div className="md:hidden space-y-2 p-3">
                  {pItems.map((item) => renderItemCard(item, true))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ============ CATEGORY VIEW ============ */}
      {!compareMode && viewMode === "category" && sortedCategories.map((cat) => {
        const catItems = groupedFiltered[cat] || [];
        const allCatItems = grouped[cat] || [];
        if (!allCatItems.length) return null;
        if (!catItems.length && statusFilter !== "all") return null;
        const catCounts = { pass: 0, fail: 0, blocked: 0, na: 0, pending: 0 };
        allCatItems.forEach((it) => { catCounts[it.status] = (catCounts[it.status] || 0) + 1; });
        const cc = CATEGORY_COLORS[cat] || { bg: "#F3F4F6", fg: "#374151", icon: "📋" };
        const isCollapsed = collapsed[cat];
        const catDone = catCounts.pass + catCounts.fail + catCounts.blocked + catCounts.na;
        const catTotal = allCatItems.length;
        const catPct = catTotal ? Math.round((catDone / catTotal) * 100) : 0;
        const hasFails = catCounts.fail > 0 || catCounts.blocked > 0;

        return (
          <div key={cat} className="rounded-xl border overflow-hidden transition-all" style={{
            background: "var(--surface)",
            borderColor: hasFails ? "#FECACA" : "var(--line)",
            borderLeftWidth: hasFails ? "3px" : "1px",
            borderLeftColor: hasFails ? "#EF4444" : undefined,
          }}>
            {/* Category header - redesigned with inline progress */}
            <button
              onClick={() => setCollapsed((c) => ({ ...c, [cat]: !c[cat] }))}
              className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-[var(--surface-2)] transition-all"
            >
              <span className="w-8 h-8 rounded-lg flex items-center justify-center text-base" style={{ background: cc.bg }}>{cc.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold truncate" style={{ color: "var(--ink)" }}>{cat}</span>
                  <span className="text-[10px] font-mono shrink-0" style={{ color: "var(--muted)" }}>{catItems.length}{statusFilter !== "all" ? `/${catTotal}` : ""}</span>
                </div>
                {/* Inline progress bar */}
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 h-1.5 rounded-full overflow-hidden flex" style={{ background: "var(--surface-2)" }}>
                    {catCounts.pass > 0 && <div style={{ width: `${(catCounts.pass / catTotal) * 100}%`, background: "#22C55E", transition: "width 0.4s" }} />}
                    {catCounts.fail > 0 && <div style={{ width: `${(catCounts.fail / catTotal) * 100}%`, background: "#EF4444", transition: "width 0.4s" }} />}
                    {catCounts.blocked > 0 && <div style={{ width: `${(catCounts.blocked / catTotal) * 100}%`, background: "#F59E0B", transition: "width 0.4s" }} />}
                    {catCounts.na > 0 && <div style={{ width: `${(catCounts.na / catTotal) * 100}%`, background: "#D1D5DB", transition: "width 0.4s" }} />}
                  </div>
                  <span className="text-[10px] font-mono shrink-0" style={{ color: "var(--muted)" }}>{catPct}%</span>
                </div>
              </div>

              {/* Status badges */}
              <div className="flex items-center gap-1 shrink-0">
                {catCounts.pass > 0 && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: "#D1FAE5", color: "#22C55E" }}>{catCounts.pass}</span>}
                {catCounts.fail > 0 && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: "#FEE2E2", color: "#EF4444" }}>{catCounts.fail}</span>}
                {catCounts.blocked > 0 && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: "#FEF3C7", color: "#F59E0B" }}>{catCounts.blocked}</span>}
                {catCounts.pending > 0 && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: "#F3F4F6", color: "#6B7280" }}>{catCounts.pending}</span>}
              </div>

              {isCollapsed ? <ChevronRight size={16} style={{ color: "var(--muted)" }} /> : <ChevronDown size={16} style={{ color: "var(--muted)" }} />}
            </button>

            {/* Category table */}
            {!isCollapsed && (
              <div className="border-t" style={{ borderColor: "var(--line)" }}>
                {catItems.length === 0 ? (
                  <div className="py-6 text-center text-xs" style={{ color: "var(--muted)" }}>No {statusFilter} items in this category</div>
                ) : (
                  <>
                    {/* Desktop table */}
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-[10px] uppercase tracking-wider border-b" style={{ color: "var(--muted)", borderColor: "var(--line)" }}>
                            <th className="text-left py-2 px-3 w-[50px]">#</th>
                            <th className="text-left py-2 px-3">Task</th>
                            <th className="text-center py-2 px-3 w-[90px]">Owner</th>
                            <th className="text-left py-2 px-3 w-[260px]">Status</th>
                            <th className="text-left py-2 px-3 w-[200px]">Remarks</th>
                            <th className="text-center py-2 px-3 w-[40px]"></th>
                          </tr>
                        </thead>
                        <tbody>
                          {catItems.map((item) => renderItemRow(item))}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile cards */}
                    <div className="md:hidden space-y-2 p-3">
                      {catItems.map((item) => renderItemCard(item))}
                    </div>
                  </>
                )}

                {/* Bulk actions */}
                <div className="flex items-center gap-2 px-4 py-2 border-t" style={{ borderColor: "var(--line)", background: "var(--surface-2)" }}>
                  <button onClick={() => { if (confirm(`Mark all ${allCatItems.length} items in ${cat} as N/A?`)) handleBulkNa(cat); }}
                    className="text-[11px] font-medium px-2.5 py-1 rounded-lg border hover:bg-[var(--surface)] transition-colors" style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>
                    Mark All N/A
                  </button>
                  <button onClick={() => { if (confirm(`Reset all ${allCatItems.length} items in ${cat}?`)) handleResetCategory(cat); }}
                    className="text-[11px] font-medium px-2.5 py-1 rounded-lg border hover:bg-[var(--surface)] transition-colors" style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>
                    Reset Category
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* Empty state */}
      {items.length === 0 && selectedMerchant && !compareMode && (
        <div className="text-center py-16" style={{ color: "var(--muted)" }}>
          <ShieldCheck size={40} className="mx-auto mb-3 opacity-40" />
          <p className="text-sm mb-2">{runs.length ? "No items in this run." : "No runs yet for this merchant."}</p>
          <p className="text-xs">Click <strong>"New Run"</strong> to create a {liveType === "before_live" ? "Before" : "After"} Go-Live checklist.</p>
        </div>
      )}

      {/* ============ STICKY BOTTOM BAR ============ */}
      {items.length > 0 && !compareMode && (stats.fail > 0 || stats.blocked > 0 || stats.pending === 0) && (
        <div className="fixed bottom-0 left-0 right-0 z-40 border-t shadow-lg" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
          <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center gap-4 flex-wrap">
            {/* Status summary pills */}
            <div className="flex items-center gap-2">
              {stats.fail > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold" style={{ background: "#FEE2E2", color: "#DC2626" }}>
                  <XCircle size={12} /> {stats.fail} Failed
                </span>
              )}
              {stats.blocked > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold" style={{ background: "#FEF3C7", color: "#D97706" }}>
                  <AlertTriangle size={12} /> {stats.blocked} Blocked
                </span>
              )}
              {stats.pending === 0 && stats.fail === 0 && stats.blocked === 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold" style={{ background: "#D1FAE5", color: "#059669" }}>
                  <CheckCircle2 size={12} /> All Clear
                </span>
              )}
            </div>

            {/* Mini progress */}
            <div className="flex items-center gap-2 flex-1">
              <div className="flex-1 max-w-xs h-2 rounded-full overflow-hidden flex" style={{ background: "var(--surface-2)" }}>
                {stats.pass > 0 && <div style={{ width: `${(stats.pass / stats.total) * 100}%`, background: "#22C55E" }} />}
                {stats.fail > 0 && <div style={{ width: `${(stats.fail / stats.total) * 100}%`, background: "#EF4444" }} />}
                {stats.blocked > 0 && <div style={{ width: `${(stats.blocked / stats.total) * 100}%`, background: "#F59E0B" }} />}
                {stats.na > 0 && <div style={{ width: `${(stats.na / stats.total) * 100}%`, background: "#D1D5DB" }} />}
              </div>
              <span className="text-[11px] font-mono font-medium" style={{ color: "var(--ink-2)" }}>
                {stats.pass + stats.fail + stats.blocked + stats.na}/{stats.total}
              </span>
            </div>

            {/* Quick actions */}
            <div className="flex items-center gap-2">
              {(stats.fail > 0 || stats.blocked > 0) && (
                <button onClick={copyFailedSummary}
                  className="px-3 py-1.5 rounded-lg text-[11px] font-medium border inline-flex items-center gap-1.5 hover:bg-[var(--surface-2)] transition-colors"
                  style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>
                  <Copy size={11} /> Copy Issues
                </button>
              )}
              <button onClick={generateReport}
                className="px-3 py-1.5 rounded-lg text-[11px] font-medium text-white inline-flex items-center gap-1.5"
                style={{ background: "var(--accent)" }}>
                <FileText size={11} /> Report
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report modal */}
      {showReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.4)" }}>
          <div className="rounded-xl border max-w-2xl w-full max-h-[80vh] flex flex-col" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
            <div className="flex items-center justify-between px-5 py-3 border-b" style={{ borderColor: "var(--line)" }}>
              <h3 className="font-display text-lg" style={{ color: "var(--ink)" }}>Stakeholder Report</h3>
              <button onClick={() => setShowReport(false)} className="p-1 rounded hover:bg-[var(--surface-2)]"><X size={18} style={{ color: "var(--muted)" }} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <textarea
                value={reportText}
                onChange={(e) => setReportText(e.target.value)}
                className="w-full h-[400px] text-[13px] leading-relaxed bg-[var(--surface-2)] border rounded-lg px-4 py-3 resize-none outline-none focus:ring-1 font-mono"
                style={{ borderColor: "var(--line-2)", color: "var(--ink)" }}
              />
            </div>
            <div className="flex items-center justify-end gap-2 px-5 py-3 border-t" style={{ borderColor: "var(--line)" }}>
              <button onClick={() => setShowReport(false)} className="px-3 py-1.5 rounded-lg text-xs font-medium border" style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>Close</button>
              <button onClick={() => { navigator.clipboard.writeText(reportText); }}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-white" style={{ background: "var(--accent)" }}>
                Copy to Clipboard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SanityView;

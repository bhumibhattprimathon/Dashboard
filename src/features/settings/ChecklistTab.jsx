import React, { useState, useEffect } from "react";
import { Plus, Trash2, Search, Upload, FileText } from "lucide-react";
import { fetchChecklistTemplates, addChecklistTemplate, updateChecklistTemplate, deleteChecklistTemplate } from "../../db";
import { SANITY_CATEGORIES, CATEGORY_COLORS, PRIORITY_COLORS } from "../sanity/constants";
import { parseCSVRow } from "../../utils/parseCSVRow";

const ChecklistTab = () => {
  const [templates, setTemplates] = useState([]);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [adding, setAdding] = useState(false);
  const [newItem, setNewItem] = useState({ sNo: 0, category: "USER EXPERIENCE", task: "", type: "after_live", defaultOwner: "QA", remarksDefine: "", priority: "P0", applicableTo: "Both", toolsUrl: "", estimatedTime: "", sortOrder: 0 });

  useEffect(() => { fetchChecklistTemplates().then(setTemplates).catch(console.error); }, []);

  const filtered = templates.filter((t) => {
    if (catFilter !== "All" && t.category !== catFilter) return false;
    if (typeFilter !== "All" && t.type !== typeFilter && t.type !== "both") return false;
    if (search && !t.task.toLowerCase().includes(search.toLowerCase()) && !t.category.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleAdd = async () => {
    if (!newItem.task.trim()) return;
    const maxSort = templates.reduce((max, t) => Math.max(max, t.sortOrder || 0), 0);
    const maxSno = templates.reduce((max, t) => Math.max(max, t.sNo || 0), 0);
    await addChecklistTemplate({ ...newItem, sNo: maxSno + 1, sortOrder: maxSort + 1 });
    const data = await fetchChecklistTemplates();
    setTemplates(data);
    setNewItem({ ...newItem, task: "", remarksDefine: "" });
    setAdding(false);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this checklist item?")) return;
    await deleteChecklistTemplate(id);
    setTemplates((t) => t.filter((x) => x.id !== id));
  };

  const handleInlineEdit = async (id, field, value) => {
    setTemplates((ts) => ts.map((t) => t.id === id ? { ...t, [field]: value } : t));
    await updateChecklistTemplate(id, { [field]: value }).catch(console.error);
  };

  const handleCsvImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const text = await file.text();
    const lines = text.split("\n").slice(1).filter((l) => l.trim());
    let count = 0;
    const maxSort = templates.reduce((max, t) => Math.max(max, t.sortOrder || 0), 0);
    for (let i = 0; i < lines.length; i++) {
      const cols = parseCSVRow(lines[i]);
      if (cols.length < 4 || !cols[2]?.trim()) continue;
      const typeRaw = (cols[3] || "").trim().toLowerCase();
      const type = typeRaw.includes("before") ? "before_live" : typeRaw.includes("after") ? "after_live" : "both";
      await addChecklistTemplate({
        sNo: parseInt(cols[0]) || (i + 1),
        category: (cols[1] || "USER EXPERIENCE").trim(),
        task: cols[2].trim(),
        type, defaultOwner: (cols[4] || "QA").trim(),
        remarksDefine: (cols[12] || "").trim(),
        priority: (cols[15] || "P0").trim(),
        applicableTo: (cols[16] || "Both").trim(),
        toolsUrl: (cols[13] || "").trim(),
        estimatedTime: (cols[14] || "").trim(),
        sortOrder: maxSort + i + 1,
      });
      count++;
    }
    const data = await fetchChecklistTemplates();
    setTemplates(data);
    alert(`Imported ${count} items.`);
  };

  const handleCsvExport = () => {
    const header = "S.No,Category,Task,Type,Owner,Remarks Define,Priority,Applicable To,Tools URL,Estimated Time\n";
    const rows = templates.map((t) =>
      `${t.sNo},"${(t.category || "").replace(/"/g, '""')}","${(t.task || "").replace(/"/g, '""')}",${t.type},${t.defaultOwner},"${(t.remarksDefine || "").replace(/"/g, '""')}",${t.priority},${t.applicableTo},"${(t.toolsUrl || "").replace(/"/g, '""')}",${t.estimatedTime}`
    ).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "checklist-templates.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-xl border" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
      <div className="p-4 border-b space-y-3" style={{ borderColor: "var(--line)" }}>
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={() => setAdding(!adding)}
            className="px-3 py-1.5 rounded-lg text-white text-xs font-medium inline-flex items-center gap-1.5" style={{ background: "var(--accent)" }}>
            <Plus size={13} /> Add Item
          </button>
          <label className="px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer hover:bg-[var(--surface-2)]" style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>
            <Upload size={13} /> Import CSV
            <input type="file" accept=".csv" onChange={handleCsvImport} className="hidden" />
          </label>
          <button onClick={handleCsvExport}
            className="px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5" style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>
            <FileText size={13} /> Export CSV
          </button>
          <span className="text-xs ml-auto" style={{ color: "var(--muted)" }}>{templates.length} items</span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex-1 min-w-[150px] flex items-center gap-2 px-2.5 rounded-lg border" style={{ borderColor: "var(--line-2)", background: "var(--surface-2)" }}>
            <Search size={13} style={{ color: "var(--muted)" }} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="flex-1 bg-transparent py-1.5 text-xs outline-none" style={{ color: "var(--ink)" }} />
          </div>
          <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="text-xs bg-[var(--surface-2)] border rounded-lg px-2 py-1.5" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }}>
            <option value="All">All Categories</option>
            {SANITY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="text-xs bg-[var(--surface-2)] border rounded-lg px-2 py-1.5" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }}>
            <option value="All">All Types</option>
            <option value="before_live">Before Live</option>
            <option value="after_live">After Live</option>
          </select>
        </div>

        {adding && (
          <div className="p-3 rounded-lg border space-y-2" style={{ borderColor: "var(--line-2)", background: "var(--surface-2)" }}>
            <div className="flex gap-2 flex-wrap">
              <select value={newItem.category} onChange={(e) => setNewItem({ ...newItem, category: e.target.value })} className="text-xs bg-white border rounded px-2 py-1.5" style={{ borderColor: "var(--line-2)" }}>
                {SANITY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={newItem.type} onChange={(e) => setNewItem({ ...newItem, type: e.target.value })} className="text-xs bg-white border rounded px-2 py-1.5" style={{ borderColor: "var(--line-2)" }}>
                <option value="before_live">Before Live</option>
                <option value="after_live">After Live</option>
                <option value="both">Both</option>
              </select>
              <select value={newItem.defaultOwner} onChange={(e) => setNewItem({ ...newItem, defaultOwner: e.target.value })} className="text-xs bg-white border rounded px-2 py-1.5" style={{ borderColor: "var(--line-2)" }}>
                <option>QA</option><option>FE Tech Lead</option><option>Product</option>
              </select>
              <select value={newItem.priority} onChange={(e) => setNewItem({ ...newItem, priority: e.target.value })} className="text-xs bg-white border rounded px-2 py-1.5" style={{ borderColor: "var(--line-2)" }}>
                <option>P0</option><option>P1</option><option>P2</option>
              </select>
            </div>
            <input value={newItem.task} onChange={(e) => setNewItem({ ...newItem, task: e.target.value })} placeholder="Task description..." className="w-full text-xs bg-white border rounded px-2 py-1.5" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }} />
            <input value={newItem.remarksDefine} onChange={(e) => setNewItem({ ...newItem, remarksDefine: e.target.value })} placeholder="Default remarks / explanation..." className="w-full text-xs bg-white border rounded px-2 py-1.5" style={{ borderColor: "var(--line-2)", color: "var(--ink)" }} />
            <div className="flex gap-2">
              <button onClick={handleAdd} className="px-3 py-1.5 rounded text-xs font-medium text-white" style={{ background: "var(--accent)" }}>Add</button>
              <button onClick={() => setAdding(false)} className="px-3 py-1.5 rounded text-xs font-medium border" style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>Cancel</button>
            </div>
          </div>
        )}
      </div>

      <div className="max-h-[500px] overflow-y-auto">
        <table className="w-full text-xs">
          <thead className="sticky top-0" style={{ background: "var(--surface)" }}>
            <tr className="text-[10px] uppercase tracking-wider border-b" style={{ color: "var(--muted)", borderColor: "var(--line)" }}>
              <th className="text-left py-2 px-3 w-[40px]">#</th>
              <th className="text-left py-2 px-3 w-[130px]">Category</th>
              <th className="text-left py-2 px-3">Task</th>
              <th className="text-center py-2 px-3 w-[70px]">Type</th>
              <th className="text-center py-2 px-3 w-[60px]">Owner</th>
              <th className="text-center py-2 px-3 w-[40px]">P</th>
              <th className="text-center py-2 px-3 w-[40px]"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => (
              <tr key={t.id} className="border-t hover:bg-[var(--surface-2)]" style={{ borderColor: "var(--line)" }}>
                <td className="py-1.5 px-3 font-mono" style={{ color: "var(--muted)" }}>{t.sNo}</td>
                <td className="py-1.5 px-3">
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded" style={{ background: CATEGORY_COLORS[t.category]?.bg || "#F3F4F6", color: CATEGORY_COLORS[t.category]?.fg || "#374151" }}>
                    {t.category}
                  </span>
                </td>
                <td className="py-1.5 px-3" style={{ color: "var(--ink)" }}>{t.task}</td>
                <td className="py-1.5 px-3 text-center">
                  <select value={t.type} onChange={(e) => handleInlineEdit(t.id, "type", e.target.value)}
                    className="text-[10px] bg-transparent border-none cursor-pointer" style={{ color: "var(--ink-2)" }}>
                    <option value="before_live">Before</option>
                    <option value="after_live">After</option>
                    <option value="both">Both</option>
                  </select>
                </td>
                <td className="py-1.5 px-3 text-center">
                  <select value={t.defaultOwner} onChange={(e) => handleInlineEdit(t.id, "defaultOwner", e.target.value)}
                    className="text-[10px] bg-transparent border-none cursor-pointer" style={{ color: "var(--ink-2)" }}>
                    <option>QA</option><option>FE Tech Lead</option><option>Product</option>
                  </select>
                </td>
                <td className="py-1.5 px-3 text-center">
                  <span className="text-[10px] font-semibold px-1 py-0.5 rounded" style={{ ...(PRIORITY_COLORS[t.priority] || PRIORITY_COLORS.P2) }}>{t.priority}</span>
                </td>
                <td className="py-1.5 px-3 text-center">
                  <button onClick={() => handleDelete(t.id)} className="p-0.5 rounded hover:bg-red-50"><Trash2 size={12} style={{ color: "var(--danger)" }} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div className="text-center py-8 text-xs" style={{ color: "var(--muted)" }}>No items match your filters.</div>}
      </div>
    </div>
  );
};

export default ChecklistTab;

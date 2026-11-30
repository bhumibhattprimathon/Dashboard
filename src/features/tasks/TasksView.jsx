import React, { useState, useMemo, useCallback, useEffect } from "react";
import { Download, ClipboardList } from "lucide-react";
import ViewToggle from "../../components/ui/ViewToggle";
import EmptyState from "../../components/ui/EmptyState";
import NewTaskModal from "./NewTaskModal";
import TaskCard from "./TaskCard";
import TaskDetailDrawer from "./TaskDetailDrawer";
import TaskTable from "./TaskTable";
import TaskBoard from "./TaskBoard";
import BulkActionsBar from "./BulkActionsBar";

// Persist filters to sessionStorage so they survive re-renders/remounts
const FILTER_KEY = "qadash_filters";
function loadFilters() {
  try { return JSON.parse(sessionStorage.getItem(FILTER_KEY)) || {}; } catch { return {}; }
}
function saveFilters(f) {
  try { sessionStorage.setItem(FILTER_KEY, JSON.stringify(f)); } catch {}
}

export default function TasksView({
  tasks, users, settings, currentUser,
  onCreateTask, onUpdateTask, onDeleteTask, onReload,
}) {
  const saved = loadFilters();
  const [viewMode, setViewMode] = useState(() => {
    try { return localStorage.getItem("qadash_viewMode") || "table"; } catch { return "table"; }
  });
  const [creating, setCreating] = useState(false);
  const [viewTask, setViewTask] = useState(null);
  const [search, setSearch] = useState(saved.search || "");
  const [filterCategory, setFilterCategory] = useState(saved.category || "");
  const [filterStatus, setFilterStatus] = useState(saved.status || "");
  const [filterAssignee, setFilterAssignee] = useState(saved.assignee || "");
  const [filterPM, setFilterPM] = useState(saved.pm || "");
  const [selected, setSelected] = useState(new Set());

  const canCreate = ["pm", "lead", "admin", "product"].includes(currentUser.role);
  const canDelete = ["pm", "lead", "admin", "product"].includes(currentUser.role);

  const handleViewMode = (mode) => {
    setViewMode(mode);
    setSelected(new Set());
    try { localStorage.setItem("qadash_viewMode", mode); } catch {}
  };

  // Unique values for filters
  const assigneeOptions = useMemo(() => {
    const set = new Set();
    tasks.forEach((t) => { if (t["QA Assignee"]) set.add(t["QA Assignee"]); });
    return Array.from(set).sort();
  }, [tasks]);

  const pmOptions = useMemo(() => {
    const set = new Set();
    tasks.forEach((t) => { if (t["PM Name"]) set.add(t["PM Name"]); });
    return Array.from(set).sort();
  }, [tasks]);

  // Filtered tasks
  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      if (filterCategory && t.Category !== filterCategory) return false;
      if (filterStatus && t.Status !== filterStatus) return false;
      if (filterAssignee && !(t["QA Assignee"] || "").includes(filterAssignee)) return false;
      if (filterPM && !(t["PM Name"] || "").includes(filterPM)) return false;
      if (search) {
        const q = search.toLowerCase();
        const haystack = [
          t.Task, t.Category, t.Jira, t["QA Assignee"],
          t["Dev Assignee"], t["PM Name"], t.Status, t.Notes,
        ].join(" ").toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [tasks, filterCategory, filterStatus, filterAssignee, filterPM, search]);

  // Persist filters on every change
  useEffect(() => {
    saveFilters({ search, category: filterCategory, status: filterStatus, assignee: filterAssignee, pm: filterPM });
  }, [search, filterCategory, filterStatus, filterAssignee, filterPM]);

  const clearFilters = () => {
    setSearch(""); setFilterCategory(""); setFilterStatus(""); setFilterAssignee(""); setFilterPM("");
    saveFilters({});
  };
  const hasFilters = search || filterCategory || filterStatus || filterAssignee || filterPM;

  // Selection
  const handleSelect = useCallback((id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    setSelected((prev) => {
      if (prev.size === filtered.length) return new Set();
      return new Set(filtered.map((t) => t.id));
    });
  }, [filtered]);

  // Bulk actions - optimistic, no reload needed
  const handleBulkStatus = async (status) => {
    const ids = [...selected];
    for (const id of ids) onUpdateTask(id, { Status: status });
    setSelected(new Set());
  };
  const handleBulkAssign = async (name) => {
    const ids = [...selected];
    for (const id of ids) onUpdateTask(id, { "QA Assignee": name });
    setSelected(new Set());
  };
  const handleBulkDelete = async () => {
    const ids = [...selected];
    for (const id of ids) onDeleteTask(id);
    setSelected(new Set());
  };

  // Export CSV
  const handleExport = () => {
    const headers = ["Task", "Category", "Jira", "QA Assignee", "Status", "Week", "ETA", "PM Name", "Notes"];
    const rows = filtered.map((t) =>
      headers.map((h) => `"${(t[h] || "").replace(/"/g, '""')}"`)
    );
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "tasks_export.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-xs" style={{ color: "var(--muted)" }}>
            {filtered.length} of {tasks.length} tasks
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ViewToggle value={viewMode} onChange={handleViewMode} />
          <button className="btn-secondary btn-sm flex items-center gap-1.5" onClick={handleExport} title="Export CSV">
            <Download size={14} />
            <span className="hidden sm:inline">Export</span>
          </button>
          {canCreate && (
            <button className="btn-primary" onClick={() => setCreating(true)}>+ New Task</button>
          )}
        </div>
      </div>

      {/* Filters - all dropdowns, clean row */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <div className="relative flex-1 min-w-[180px] max-w-[240px]">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          <input
            type="text" placeholder="Search tasks..." value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input pl-9 text-sm w-full" style={{ height: 34 }}
          />
        </div>
        <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}
          className="form-select text-sm" style={{ maxWidth: 150, height: 34 }}>
          <option value="">All Categories</option>
          {settings.categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
          className="form-select text-sm" style={{ maxWidth: 170, height: 34 }}>
          <option value="">All Statuses</option>
          {settings.statuses.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={filterAssignee} onChange={(e) => setFilterAssignee(e.target.value)}
          className="form-select text-sm" style={{ maxWidth: 150, height: 34 }}>
          <option value="">All Assignees</option>
          {assigneeOptions.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
        <select value={filterPM} onChange={(e) => setFilterPM(e.target.value)}
          className="form-select text-sm" style={{ maxWidth: 140, height: 34 }}>
          <option value="">All PMs</option>
          {pmOptions.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        {hasFilters && (
          <button className="btn-secondary btn-sm" onClick={clearFilters}>Clear</button>
        )}
      </div>

      {/* Content */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={tasks.length === 0 ? "No tasks yet" : "No tasks match your filters"}
          description={tasks.length === 0 ? "Create your first task to get started." : "Try adjusting your filters."}
        />
      ) : viewMode === "table" ? (
        <TaskTable
          tasks={filtered}
          users={users}
          settings={settings}
          currentUser={currentUser}
          selected={selected}
          onSelect={handleSelect}
          onSelectAll={handleSelectAll}
          onClickTask={(task) => setViewTask(task)}
          onUpdateTask={onUpdateTask}
          onDeleteTask={onDeleteTask}
        />
      ) : viewMode === "board" ? (
        <TaskBoard tasks={filtered} settings={settings} onClickTask={(task) => setViewTask(task)} />
      ) : (
        <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))" }}>
          {filtered.map((task) => (
            <TaskCard key={task.id} task={task} onClick={() => setViewTask(task)} />
          ))}
        </div>
      )}

      {/* Bulk Actions */}
      {selected.size > 0 && (
        <BulkActionsBar
          count={selected.size} settings={settings} users={users} canDelete={canDelete}
          onChangeStatus={handleBulkStatus} onAssign={handleBulkAssign}
          onDelete={handleBulkDelete} onClear={() => setSelected(new Set())}
        />
      )}

      {/* Task Detail Drawer - opens for any view mode */}
      {viewTask && (
        <TaskDetailDrawer
          task={viewTask}
          settings={settings}
          users={users}
          currentUser={currentUser}
          onUpdate={(id, patch) => { onUpdateTask(id, patch); }}
          onDelete={(id) => { onDeleteTask(id); setViewTask(null); }}
          onClose={() => setViewTask(null)}
        />
      )}

      {/* New Task Modal */}
      {creating && (
        <NewTaskModal
          settings={settings} users={users} currentUser={currentUser}
          onClose={() => setCreating(false)}
          onCreate={async (data) => { await onCreateTask(data); setCreating(false); }}
        />
      )}
    </div>
  );
}

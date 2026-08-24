import React, { useState, useRef } from "react";
import { Upload, FileSpreadsheet, CheckCircle, AlertCircle, X, Download } from "lucide-react";
import ModalShell from "../../components/ui/ModalShell";
import { importUsersFromCSV, importTasksFromCSV, generateCredentialsCSV } from "../../store";
import { parseCSVRow } from "../../utils/parseCSVRow";

function parseCSVText(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length === 0) return [];
  const headers = parseCSVRow(lines[0]).map((h) => h.trim());
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCSVRow(lines[i]);
    if (cells.every((c) => !c.trim())) continue;
    const obj = {};
    headers.forEach((h, idx) => { obj[h] = (cells[idx] || "").trim(); });
    rows.push(obj);
  }
  return rows;
}

const CSVImportModal = ({ open, onClose, mode, currentUser, onReload }) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null); // parsed rows
  const [result, setResult] = useState(null); // { count, credentials? }
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef();

  const isUsers = mode === "users";
  const title = isUsers ? "Import Users" : "Import Tasks";

  const handleFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setError("");
    setResult(null);
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const rows = parseCSVText(ev.target.result);
        if (rows.length === 0) { setError("CSV is empty or has no data rows."); return; }
        setPreview(rows);
      } catch (err) {
        setError("Failed to parse CSV: " + err.message);
      }
    };
    reader.readAsText(f);
  };

  const handleImport = async () => {
    if (!preview || preview.length === 0) return;
    setLoading(true);
    setError("");
    try {
      if (isUsers) {
        const results = await importUsersFromCSV(preview);
        const newCreds = results.filter((r) => r.plainPassword).map((r) => ({
          name: r.user.name, email: r.user.email, role: r.user.role, password: r.plainPassword,
        }));
        setResult({ count: results.length, credentials: newCreds });
      } else {
        const imported = importTasksFromCSV(preview, currentUser?.id);
        setResult({ count: imported.length });
      }
      onReload?.();
    } catch (err) {
      setError("Import failed: " + err.message);
    }
    setLoading(false);
  };

  const handleDownloadCreds = () => {
    if (!result?.credentials?.length) return;
    const csv = generateCredentialsCSV(result.credentials);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `credentials-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClose = () => {
    setFile(null); setPreview(null); setResult(null); setError("");
    onClose();
  };

  const expectedCols = isUsers
    ? ["Name", "Email", "Role", "Password"]
    : ["Title", "Module", "Jira Keys", "Task Type", "Priority", "State", "Assignee Email", "Expected QA Date", "Notes"];

  return (
    <ModalShell open={open} onClose={handleClose} side="center" maxWidth="max-w-2xl">
      <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: "var(--line)" }}>
        <h3 className="font-display text-lg" style={{ color: "var(--ink)" }}>{title}</h3>
        <button onClick={handleClose} className="p-1.5 rounded hover:bg-[var(--surface-2)]"><X size={16} /></button>
      </div>

      <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
        {/* Format hint */}
        <div className="rounded-lg border p-3 text-[12px]" style={{ borderColor: "var(--line)", background: "var(--surface-2)" }}>
          <p className="font-semibold mb-1" style={{ color: "var(--ink)" }}>Expected CSV columns:</p>
          <code className="text-[11px] font-mono" style={{ color: "var(--accent)" }}>
            {expectedCols.join(", ")}
          </code>
          {!isUsers && (
            <div className="mt-2 text-[11px] space-y-0.5" style={{ color: "var(--muted)" }}>
              <p><b>Priority:</b> p1_critical, p2_high, p3_medium, p4_low</p>
              <p><b>State:</b> not_received, not_started, in_progress, blocked, qa_signoff, done, reopened</p>
              <p><b>Assignee Email:</b> must match a registered user's email</p>
            </div>
          )}
          {isUsers && (
            <div className="mt-2 text-[11px]" style={{ color: "var(--muted)" }}>
              <p><b>Role:</b> qa, pm, lead, dev, admin</p>
              <p><b>Password:</b> optional — if blank, defaults to <b>Firstname@prima</b></p>
            </div>
          )}
        </div>

        {/* Upload */}
        {!result && (
          <div>
            <input ref={inputRef} type="file" accept=".csv" onChange={handleFile} className="hidden" />
            <button onClick={() => inputRef.current?.click()}
              className="w-full py-8 rounded-xl border-2 border-dashed flex flex-col items-center gap-2 hover:bg-[var(--surface-2)] transition cursor-pointer"
              style={{ borderColor: file ? "var(--accent)" : "var(--line-2)" }}>
              {file ? <FileSpreadsheet size={24} style={{ color: "var(--accent)" }} /> : <Upload size={24} style={{ color: "var(--muted)" }} />}
              <span className="text-[13px] font-medium" style={{ color: file ? "var(--accent)" : "var(--muted)" }}>
                {file ? file.name : "Click to select CSV file"}
              </span>
            </button>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg text-[12px]" style={{ background: "#FEE2E2", color: "#991B1B" }}>
            <AlertCircle size={14} className="shrink-0" /> {error}
          </div>
        )}

        {/* Preview */}
        {preview && !result && (
          <div>
            <p className="text-[12px] font-medium mb-2" style={{ color: "var(--ink)" }}>
              Preview — {preview.length} row{preview.length !== 1 ? "s" : ""} found
            </p>
            <div className="rounded-lg border overflow-x-auto" style={{ borderColor: "var(--line)", maxHeight: 240 }}>
              <table className="w-full text-[11px]">
                <thead className="sticky top-0" style={{ background: "var(--surface)" }}>
                  <tr className="border-b" style={{ borderColor: "var(--line)" }}>
                    <th className="px-2 py-1.5 text-left font-medium" style={{ color: "var(--muted)" }}>#</th>
                    {Object.keys(preview[0]).map((h) => (
                      <th key={h} className="px-2 py-1.5 text-left font-medium whitespace-nowrap" style={{ color: "var(--muted)" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {preview.slice(0, 20).map((row, i) => (
                    <tr key={i} className="border-t" style={{ borderColor: "var(--line)" }}>
                      <td className="px-2 py-1 font-mono" style={{ color: "var(--muted)" }}>{i + 1}</td>
                      {Object.values(row).map((v, j) => (
                        <td key={j} className="px-2 py-1 max-w-[200px] truncate" style={{ color: "var(--ink)" }}>{v || "—"}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {preview.length > 20 && (
              <p className="text-[10px] mt-1" style={{ color: "var(--muted)" }}>Showing first 20 of {preview.length} rows</p>
            )}
          </div>
        )}

        {/* Result */}
        {result && (
          <div className="rounded-lg border p-4 space-y-3" style={{ borderColor: "#10B981", background: "#ECFDF5" }}>
            <div className="flex items-center gap-2">
              <CheckCircle size={18} style={{ color: "#065F46" }} />
              <span className="text-[14px] font-semibold" style={{ color: "#065F46" }}>
                {result.count} {isUsers ? "user" : "task"}{result.count !== 1 ? "s" : ""} imported successfully!
              </span>
            </div>
            {result.credentials?.length > 0 && (
              <div>
                <p className="text-[12px] mb-2" style={{ color: "#065F46" }}>
                  Download credentials now — passwords won't be shown again.
                </p>
                <button onClick={handleDownloadCreds}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-white inline-flex items-center gap-1.5 hover:brightness-110"
                  style={{ background: "#065F46" }}>
                  <Download size={13} /> Download Credentials CSV
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      {!result && (
        <div className="px-5 py-4 border-t flex items-center justify-end gap-2" style={{ borderColor: "var(--line)" }}>
          <button onClick={handleClose}
            className="px-4 py-2 rounded-lg text-xs font-medium border hover:bg-[var(--surface-2)]"
            style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>
            Cancel
          </button>
          <button onClick={handleImport} disabled={!preview || loading}
            className="px-4 py-2 rounded-lg text-xs font-medium text-white hover:brightness-110 disabled:opacity-40"
            style={{ background: "var(--accent)" }}>
            {loading ? "Importing…" : `Import ${preview?.length || 0} ${isUsers ? "Users" : "Tasks"}`}
          </button>
        </div>
      )}
    </ModalShell>
  );
};

export default CSVImportModal;

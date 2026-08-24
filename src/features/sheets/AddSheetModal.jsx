import React, { useState } from "react";
import { X, Link, Upload, FileSpreadsheet } from "lucide-react";
import ModalShell from "../../components/ui/ModalShell";
import { parseGoogleSheetUrl, parseCSVFile } from "../../sheets";

const AddSheetModal = ({ open, onClose, onAdd }) => {
  const [mode, setMode] = useState("url"); // "url" | "file"
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const reset = () => {
    setName("");
    setUrl("");
    setError("");
    setLoading(false);
    setMode("url");
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleAddUrl = async () => {
    if (!name.trim()) { setError("Enter a name for this sheet"); return; }
    if (!url.trim()) { setError("Paste the Google Sheet URL"); return; }

    const parsed = parseGoogleSheetUrl(url.trim());
    if (!parsed) {
      setError("Invalid Google Sheets URL. Use a URL like:\nhttps://docs.google.com/spreadsheets/d/...");
      return;
    }

    setError("");
    setLoading(true);

    const sheet = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: name.trim(),
      type: "google",
      spreadsheetId: parsed.spreadsheetId,
      gid: parsed.gid,
      url: url.trim(),
      lastFetched: null,
    };

    onAdd(sheet);
    handleClose();
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const sheetName = name.trim() || file.name.replace(/\.csv$/i, "");
    setLoading(true);

    try {
      const data = await parseCSVFile(file);
      const sheet = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        name: sheetName,
        type: "csv",
        cachedData: data,
        lastFetched: Date.now(),
      };
      onAdd(sheet);
      handleClose();
    } catch (err) {
      setError("Failed to parse CSV: " + err.message);
      setLoading(false);
    }
  };

  return (
    <ModalShell open={open} onClose={handleClose} side="center" maxWidth="max-w-md">
      <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: "var(--line)" }}>
        <h2 className="font-display text-lg" style={{ color: "var(--ink)" }}>
          <em className="italic font-normal">Add</em> Sheet
        </h2>
        <button onClick={handleClose} className="p-1.5 rounded-md hover:bg-[var(--surface-2)] transition">
          <X size={18} style={{ color: "var(--ink-2)" }} />
        </button>
      </div>

      <div className="p-5 space-y-4">
        {/* Mode toggle */}
        <div className="inline-flex rounded-lg border p-0.5" style={{ borderColor: "var(--line-2)", background: "var(--surface)" }}>
          <button
            onClick={() => { setMode("url"); setError(""); }}
            className="px-3 py-1.5 rounded-md text-[12px] font-medium transition inline-flex items-center gap-1.5"
            style={{ background: mode === "url" ? "var(--ink)" : "transparent", color: mode === "url" ? "white" : "var(--ink-2)" }}
          >
            <Link size={12} /> Google Sheet URL
          </button>
          <button
            onClick={() => { setMode("file"); setError(""); }}
            className="px-3 py-1.5 rounded-md text-[12px] font-medium transition inline-flex items-center gap-1.5"
            style={{ background: mode === "file" ? "var(--ink)" : "transparent", color: mode === "file" ? "white" : "var(--ink-2)" }}
          >
            <Upload size={12} /> Upload CSV
          </button>
        </div>

        {/* Name input */}
        <div>
          <label className="text-[11px] tracking-widest uppercase font-semibold" style={{ color: "var(--muted)" }}>
            Sheet Name
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Weekly QA Intake"
            className="mt-1 w-full px-3 py-2 rounded-lg border text-sm outline-none focus:border-[var(--accent)] transition"
            style={{ borderColor: "var(--line-2)", background: "var(--surface)", color: "var(--ink)" }}
          />
        </div>

        {mode === "url" ? (
          <>
            <div>
              <label className="text-[11px] tracking-widest uppercase font-semibold" style={{ color: "var(--muted)" }}>
                Google Sheet URL
              </label>
              <input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/..."
                className="mt-1 w-full px-3 py-2 rounded-lg border text-sm outline-none focus:border-[var(--accent)] transition"
                style={{ borderColor: "var(--line-2)", background: "var(--surface)", color: "var(--ink)" }}
              />
              <div className="mt-2 rounded-lg px-3 py-2" style={{ background: "var(--surface-2)" }}>
                <p className="text-[11px] font-semibold" style={{ color: "var(--ink-2)" }}>Required: Share the sheet publicly</p>
                <ol className="text-[11px] mt-1 space-y-0.5 list-decimal list-inside" style={{ color: "var(--muted)" }}>
                  <li>Open your Google Sheet</li>
                  <li>Click <strong>Share</strong> (top right)</li>
                  <li>Under General Access, select <strong>"Anyone with the link"</strong></li>
                  <li>Set role to <strong>Viewer</strong></li>
                </ol>
              </div>
            </div>

            {error && (
              <p className="text-[12px] whitespace-pre-wrap" style={{ color: "var(--danger)" }}>{error}</p>
            )}

            <button
              onClick={handleAddUrl}
              disabled={loading}
              className="w-full px-4 py-2.5 rounded-lg text-white text-sm font-medium hover:brightness-110 transition inline-flex items-center justify-center gap-2"
              style={{ background: "var(--accent)" }}
            >
              <FileSpreadsheet size={15} />
              {loading ? "Connecting..." : "Connect Sheet"}
            </button>
          </>
        ) : (
          <>
            <div>
              <label className="text-[11px] tracking-widest uppercase font-semibold block mb-1" style={{ color: "var(--muted)" }}>
                CSV File
              </label>
              <label
                className="flex flex-col items-center justify-center py-8 rounded-xl border-2 border-dashed cursor-pointer hover:border-[var(--accent)] transition"
                style={{ borderColor: "var(--line-2)", background: "var(--surface-2)" }}
              >
                <Upload size={24} style={{ color: "var(--muted)" }} />
                <span className="text-sm mt-2 font-medium" style={{ color: "var(--ink-2)" }}>
                  Click to select CSV file
                </span>
                <input type="file" accept=".csv" onChange={handleFile} className="hidden" />
              </label>
            </div>

            {error && (
              <p className="text-[12px]" style={{ color: "var(--danger)" }}>{error}</p>
            )}
          </>
        )}
      </div>
    </ModalShell>
  );
};

export default AddSheetModal;

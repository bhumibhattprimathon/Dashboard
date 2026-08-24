import React, { useState } from "react";
import { X, FileSpreadsheet, Link2, Loader2, AlertCircle, ExternalLink } from "lucide-react";
import ModalShell from "../../components/ui/ModalShell";

/**
 * Simple modal to connect a Google Sheet URL.
 * Saves the URL to localStorage so the Tasks view can fetch live data on refresh.
 */
export default function ConnectSheetModal({ open, onClose, onConnect, currentUrl }) {
  const [url, setUrl] = useState(currentUrl || "");
  const [testing, setTesting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleConnect = async () => {
    const trimmed = url.trim();
    if (!trimmed) {
      setError("Please enter a Google Sheet URL.");
      return;
    }
    // Basic validation
    if (!trimmed.includes("docs.google.com/spreadsheets")) {
      setError("This doesn't look like a Google Sheets URL.");
      return;
    }
    setError("");
    setTesting(true);
    setSuccess(false);
    try {
      // Test the connection
      await onConnect(trimmed);
      // Save URL so TasksView can auto-fetch on mount/refresh
      localStorage.setItem("qadash_connected_sheet_url", trimmed);
      setSuccess(true);
      setTimeout(() => onClose(), 600);
    } catch (err) {
      setError(err.message || "Failed to connect to sheet.");
    } finally {
      setTesting(false);
    }
  };

  const handleDisconnect = () => {
    setUrl("");
    localStorage.removeItem("qadash_connected_sheet_url");
    onConnect("");
    onClose();
  };

  if (!open) return null;

  return (
    <ModalShell open={open} onClose={onClose} side="center" maxWidth="max-w-lg">
      <div className="flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: "var(--line)" }}>
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet size={20} style={{ color: "var(--accent)" }} />
            <h2 className="text-base font-semibold" style={{ color: "var(--ink)" }}>
              Connect Google Sheet
            </h2>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-[var(--surface-2)]">
            <X size={18} style={{ color: "var(--muted)" }} />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-4 space-y-4">
          <p className="text-[12px]" style={{ color: "var(--muted)" }}>
            Connect a Google Sheet to display live data in the Tasks tab. Data refreshes every time you reload the page.
          </p>

          {/* Instructions */}
          <div className="p-3 rounded-lg text-[11.5px] space-y-1" style={{ background: "var(--surface-2)", color: "var(--ink-2)" }}>
            <p className="font-semibold" style={{ color: "var(--ink)" }}>Setup:</p>
            <p>1. Open your Google Sheet</p>
            <p>2. Click <strong>Share</strong> → Under General Access, set <strong>"Anyone with the link"</strong> → <strong>Viewer</strong></p>
            <p>3. Copy the URL from the browser address bar and paste below</p>
          </div>

          {/* URL Input */}
          <div>
            <label className="text-[12px] font-semibold block mb-1.5" style={{ color: "var(--ink)" }}>
              Sheet URL
            </label>
            <div className="flex gap-2">
              <div className="flex-1 flex items-center gap-2 px-3 rounded-lg border"
                style={{ borderColor: error ? "var(--danger)" : success ? "var(--success)" : "var(--line-2)", background: "var(--surface)" }}>
                <Link2 size={14} style={{ color: "var(--muted)", flexShrink: 0 }} />
                <input
                  value={url}
                  onChange={(e) => { setUrl(e.target.value); setError(""); setSuccess(false); }}
                  placeholder="https://docs.google.com/spreadsheets/d/..."
                  className="flex-1 bg-transparent py-2.5 text-sm outline-none"
                  style={{ color: "var(--ink)" }}
                  onKeyDown={(e) => e.key === "Enter" && handleConnect()}
                />
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-start gap-2 p-3 rounded-lg text-[12px]" style={{ background: "#FEE2E2", color: "#991B1B" }}>
              <AlertCircle size={14} className="mt-0.5 shrink-0" />
              <span style={{ whiteSpace: "pre-wrap" }}>{error}</span>
            </div>
          )}

          {/* Success */}
          {success && (
            <div className="flex items-center gap-2 p-3 rounded-lg text-[12px]" style={{ background: "#D1FAE5", color: "#065F46" }}>
              <span>Connected! Loading sheet data...</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3 border-t" style={{ borderColor: "var(--line)" }}>
          <div>
            {currentUrl && (
              <button onClick={handleDisconnect}
                className="text-[12px] font-medium px-3 py-1.5 rounded-lg hover:bg-[var(--surface-2)]"
                style={{ color: "var(--danger)" }}>
                Disconnect Sheet
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button onClick={onClose}
              className="text-[12px] font-medium px-4 py-2 rounded-lg border"
              style={{ borderColor: "var(--line-2)", color: "var(--ink-2)" }}>
              Cancel
            </button>
            <button onClick={handleConnect} disabled={testing || !url.trim()}
              className="text-[12px] font-medium px-4 py-2 rounded-lg text-white inline-flex items-center gap-1.5 disabled:opacity-40"
              style={{ background: "var(--accent)" }}>
              {testing ? <Loader2 size={14} className="animate-spin" /> : <ExternalLink size={14} />}
              {currentUrl ? "Reconnect" : "Connect"}
            </button>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}

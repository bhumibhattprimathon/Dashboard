// ═══════════════════════════════════════════════════════════════════════════
//  CSV DB — localStorage-backed CSV data store
//  Stores imported sheet data as CSV strings in localStorage
//  Supports multiple datasets (sheets), export, and CRUD
// ═══════════════════════════════════════════════════════════════════════════

const PREFIX = "qadash_csvdb_";

// ── Core Storage ─────────────────────────────────────────────────────────

/** Get list of all stored dataset keys */
export function listDatasets() {
  const keys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k.startsWith(PREFIX) && k.endsWith("_meta")) {
      keys.push(k.slice(PREFIX.length, -5));
    }
  }
  return keys;
}

/** Save a dataset (headers + rows) with metadata */
export function saveDataset(key, { headers, rows, source = "", sheetUrl = "" }) {
  const meta = {
    key,
    headers,
    rowCount: rows.length,
    source,
    sheetUrl,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(PREFIX + key + "_meta", JSON.stringify(meta));
  localStorage.setItem(PREFIX + key + "_data", JSON.stringify(rows));
  return meta;
}

/** Load dataset metadata */
export function getDatasetMeta(key) {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + key + "_meta")) || null;
  } catch {
    return null;
  }
}

/** Load full dataset (headers + rows) */
export function getDataset(key) {
  const meta = getDatasetMeta(key);
  if (!meta) return null;
  try {
    const rows = JSON.parse(localStorage.getItem(PREFIX + key + "_data")) || [];
    return { headers: meta.headers, rows, meta };
  } catch {
    return null;
  }
}

/** Delete a dataset */
export function deleteDataset(key) {
  localStorage.removeItem(PREFIX + key + "_meta");
  localStorage.removeItem(PREFIX + key + "_data");
}

/** Update specific rows in a dataset */
export function updateDatasetRows(key, rows) {
  const meta = getDatasetMeta(key);
  if (!meta) return null;
  meta.rowCount = rows.length;
  meta.updatedAt = new Date().toISOString();
  localStorage.setItem(PREFIX + key + "_meta", JSON.stringify(meta));
  localStorage.setItem(PREFIX + key + "_data", JSON.stringify(rows));
  return meta;
}

// ── CSV Export ────────────────────────────────────────────────────────────

/** Escape a value for CSV */
function escapeCSV(val) {
  const s = String(val ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

/** Convert headers + rows to a CSV string */
export function toCSVString(headers, rows) {
  const lines = [headers.map(escapeCSV).join(",")];
  for (const row of rows) {
    lines.push(row.map(escapeCSV).join(","));
  }
  return lines.join("\n");
}

/** Export a dataset as a downloadable CSV file */
export function exportAsCSV(key, filename) {
  const data = getDataset(key);
  if (!data) return;
  const csv = toCSVString(data.headers, data.rows);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename || `${key}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/** Get all datasets with their metadata */
export function getAllDatasets() {
  return listDatasets().map(getDatasetMeta).filter(Boolean);
}

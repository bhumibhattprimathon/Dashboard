import { parseCSVRow } from "./utils/parseCSVRow";

/**
 * Extract spreadsheet ID and GID from various Google Sheets URL formats.
 */
export function parseGoogleSheetUrl(url) {
  // Format: https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/...
  const idMatch = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  if (!idMatch) return null;

  const spreadsheetId = idMatch[1];

  // Try to extract gid from the URL
  const gidMatch = url.match(/[#&?]gid=(\d+)/);
  const gid = gidMatch ? gidMatch[1] : "0";

  return { spreadsheetId, gid };
}

/**
 * Fetch and parse a Google Sheet.
 * Tries multiple approaches in order:
 *   1. Google Sheets API v4 (if API key configured — most reliable)
 *   2. Google Visualization API (/gviz/tq?tqx=out:csv)
 *   3. Direct CSV export (/export?format=csv)
 *   4. Published-to-web CSV (/pub?output=csv)
 *
 * Returns { headers: string[], rows: string[][] }
 */
export async function fetchSheet(spreadsheetId, gid = "0") {
  const apiKey = getApiKey();
  if (apiKey) {
    try { return await fetchViaApi(spreadsheetId, gid, apiKey); } catch {}
  }

  // Try multiple public endpoints — some work depending on sheet sharing settings
  const attempts = [
    () => fetchViaGviz(spreadsheetId, gid),
    () => fetchViaExport(spreadsheetId, gid),
    () => fetchViaPub(spreadsheetId, gid),
  ];

  let lastErr;
  for (const attempt of attempts) {
    try {
      return await attempt();
    } catch (err) {
      lastErr = err;
    }
  }

  throw new Error(
    lastErr?.message?.includes("Access denied")
      ? lastErr.message
      : "Could not fetch the sheet. Make sure the sheet is shared:\n\n" +
        "Option A: Share → \"Anyone with the link\" → Viewer\n" +
        "Option B: File → Share → Publish to web → CSV → Publish"
  );
}

const ACCESS_DENIED_MSG =
  "Access denied. The sheet must be shared as \"Anyone with the link can view\".\n\n" +
  "To fix: Open the Google Sheet → Click Share → Under General Access, select \"Anyone with the link\" → Set to \"Viewer\".";

function isHtmlResponse(text) {
  const t = text.trim();
  return t.startsWith("<!") || t.startsWith("<html") || t.startsWith("<HTML");
}

/**
 * Fetch via Google Visualization API (no API key needed).
 */
async function fetchViaGviz(spreadsheetId, gid) {
  const url = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=out:csv&gid=${gid}`;
  const res = await fetch(url, { redirect: "follow" });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    if (res.status === 401 || res.status === 403 || text.includes("ServiceLogin")) {
      throw new Error(ACCESS_DENIED_MSG);
    }
    throw new Error(`gviz failed (${res.status})`);
  }

  const text = await res.text();
  if (isHtmlResponse(text)) throw new Error(ACCESS_DENIED_MSG);
  return parseCSV(text);
}

/**
 * Fetch via direct CSV export URL.
 */
async function fetchViaExport(spreadsheetId, gid) {
  const url = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv&gid=${gid}`;
  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) throw new Error(`export failed (${res.status})`);
  const text = await res.text();
  if (isHtmlResponse(text)) throw new Error(ACCESS_DENIED_MSG);
  return parseCSV(text);
}

/**
 * Fetch via "published to web" URL (sheet must be published).
 */
async function fetchViaPub(spreadsheetId, gid) {
  const url = `https://docs.google.com/spreadsheets/d/e/${spreadsheetId}/pub?gid=${gid}&single=true&output=csv`;
  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) throw new Error(`pub failed (${res.status})`);
  const text = await res.text();
  if (isHtmlResponse(text)) throw new Error(ACCESS_DENIED_MSG);
  return parseCSV(text);
}

/**
 * Fetch via Google Sheets API v4 (requires API key, most reliable).
 */
async function fetchViaApi(spreadsheetId, gid, apiKey) {
  // First get sheet name from gid
  const metaUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}?key=${apiKey}&fields=sheets.properties`;
  const metaRes = await fetch(metaUrl);
  if (!metaRes.ok) {
    throw new Error("Failed to fetch sheet metadata. Check your API key and sheet sharing settings.");
  }
  const meta = await metaRes.json();
  const sheetMeta = meta.sheets?.find((s) => String(s.properties.sheetId) === String(gid));
  const sheetName = sheetMeta?.properties?.title || meta.sheets?.[0]?.properties?.title || "Sheet1";

  // Fetch values
  const valuesUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(sheetName)}?key=${apiKey}&valueRenderOption=FORMATTED_VALUE`;
  const res = await fetch(valuesUrl);
  if (!res.ok) {
    throw new Error(`Failed to fetch sheet data (${res.status}).`);
  }
  const data = await res.json();
  const values = data.values || [];
  if (values.length === 0) return { headers: [], rows: [] };

  const headers = values[0].map((h) => String(h || "").trim());
  const rows = values.slice(1)
    .map((row) => headers.map((_, i) => String(row[i] ?? "")))
    .filter((row) => row.some((c) => c.trim() !== ""));
  return { headers, rows };
}

// ── API Key management (optional, stored in localStorage) ──────────────────
export function getApiKey() {
  try { return localStorage.getItem("qadash_google_api_key") || ""; } catch { return ""; }
}
export function setApiKey(key) {
  if (key) localStorage.setItem("qadash_google_api_key", key);
  else localStorage.removeItem("qadash_google_api_key");
}

/**
 * Parse raw CSV text into { headers, rows }.
 */
export function parseCSV(text) {
  const lines = text.split(/\r?\n/);
  if (lines.length === 0) return { headers: [], rows: [] };

  const headers = parseCSVRow(lines[0]).map((h) => h.trim());
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const cells = parseCSVRow(line);
    // Pad or trim to match header count
    while (cells.length < headers.length) cells.push("");
    const trimmed = cells.slice(0, headers.length);
    // Skip rows where all cells are empty
    if (trimmed.every((c) => !c.trim())) continue;
    rows.push(trimmed);
  }
  return { headers, rows };
}

/**
 * Parse a local CSV file (from file input).
 */
export function parseCSVFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        resolve(parseCSV(e.target.result));
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsText(file);
  });
}

/**
 * Detect column types for smart rendering.
 */
export function detectColumnTypes(headers, rows) {
  const types = {};
  const sample = rows.slice(0, 20);

  headers.forEach((h, i) => {
    const values = sample.map((r) => r[i]).filter(Boolean);
    const headerLower = h.toLowerCase();

    // Check header name hints first
    if (/date|time|timestamp/i.test(h)) {
      types[h] = "date";
      return;
    }
    if (/url|link|href/i.test(h)) {
      types[h] = "url";
      return;
    }
    if (/email/i.test(h)) {
      types[h] = "email";
      return;
    }

    // Check values
    const urlCount = values.filter((v) => /^https?:\/\//i.test(v)).length;
    if (urlCount > values.length * 0.5) {
      types[h] = "url";
      return;
    }

    const emailCount = values.filter((v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)).length;
    if (emailCount > values.length * 0.5) {
      types[h] = "email";
      return;
    }

    const dateCount = values.filter((v) => !isNaN(Date.parse(v)) && v.length > 4).length;
    if (dateCount > values.length * 0.5) {
      types[h] = "date";
      return;
    }

    // Detect assignee-like columns
    if (/assign|owner|qa\s*(assignee|lead|name)|person|member|responsible/i.test(headerLower)) {
      types[h] = "assignee";
      return;
    }

    // Detect status-like columns
    if (/status|state|progress/i.test(headerLower)) {
      types[h] = "status";
      return;
    }

    // Detect priority-like columns
    if (/priority|severity|urgency/i.test(headerLower)) {
      types[h] = "priority";
      return;
    }

    types[h] = "text";
  });

  return types;
}

/**
 * Get unique values for a column (for filter dropdowns).
 */
export function getUniqueValues(rows, colIndex) {
  const set = new Set();
  rows.forEach((r) => {
    const v = (r[colIndex] || "").trim();
    if (v) set.add(v);
  });
  return [...set].sort();
}

/**
 * Generate a deterministic color for a status/category value.
 */
const STATUS_PALETTE = [
  { bg: "#DBEAFE", fg: "#1E40AF" },
  { bg: "#D1FAE5", fg: "#065F46" },
  { bg: "#FEF3C7", fg: "#92400E" },
  { bg: "#EDE9FE", fg: "#5B21B6" },
  { bg: "#FCE7F3", fg: "#9D174D" },
  { bg: "#FED7AA", fg: "#9A3412" },
  { bg: "#E0F2FE", fg: "#0C4A6E" },
  { bg: "#F3E8FF", fg: "#6B21A8" },
  { bg: "#FEE2E2", fg: "#991B1B" },
  { bg: "#F3F4F6", fg: "#374151" },
];

export function colorForValue(value) {
  let h = 0;
  const s = String(value);
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return STATUS_PALETTE[Math.abs(h) % STATUS_PALETTE.length];
}

/**
 * Detect which columns are "assignee" type for notifications.
 */
export function detectAssigneeColumns(headers, types) {
  return headers.filter((h) => types[h] === "assignee");
}

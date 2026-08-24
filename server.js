const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// ── Data directory — lives outside dist/, survives deploys ──────────────
const DATA_DIR = path.join(__dirname, "data");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const TASKS_FILE = path.join(DATA_DIR, "tasks.csv");
const USERS_FILE = path.join(DATA_DIR, "users.csv");

// ── CSV Parsing / Writing ───────────────────────────────────────────────

function parseCSVRow(line) {
  const cells = [];
  let cur = "", inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else cur += ch;
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === ',') { cells.push(cur); cur = ""; }
      else cur += ch;
    }
  }
  cells.push(cur);
  return cells;
}

function readCSV(filePath) {
  if (!fs.existsSync(filePath)) return { headers: [], rows: [] };
  const text = fs.readFileSync(filePath, "utf-8");
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length === 0) return { headers: [], rows: [] };
  const headers = parseCSVRow(lines[0]).map((h) => h.trim());
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCSVRow(lines[i]);
    if (cells.every((c) => !c.trim())) continue;
    const obj = {};
    headers.forEach((h, idx) => { obj[h] = (cells[idx] || "").trim(); });
    rows.push(obj);
  }
  return { headers, rows };
}

function escapeCSV(val) {
  const s = String(val || "").replace(/"/g, '""');
  return `"${s}"`;
}

function writeCSV(filePath, headers, rows) {
  const headerLine = headers.join(",");
  const dataLines = rows.map((row) =>
    headers.map((h) => escapeCSV(row[h] || "")).join(",")
  );
  fs.writeFileSync(filePath, headerLine + "\n" + dataLines.join("\n") + "\n", "utf-8");
}

// ── File locking (simple — prevents concurrent write corruption) ────────
const locks = {};
function withLock(file, fn) {
  return new Promise((resolve, reject) => {
    const tryAcquire = () => {
      if (!locks[file]) {
        locks[file] = true;
        Promise.resolve(fn())
          .then((result) => { locks[file] = false; resolve(result); })
          .catch((err) => { locks[file] = false; reject(err); });
      } else {
        setTimeout(tryAcquire, 10);
      }
    };
    tryAcquire();
  });
}

// ── Ensure CSV files exist with headers ─────────────────────────────────
const TASK_HEADERS = ["id", "Timestamp", "PM Email", "PM Name", "Module", "Jira Ticket Key", "Ticket Title", "Task Type", "Priority", "Expected Ready-for-QA Date", "Notes / Dependencies", "Assignee Name", "Ticket Status", "QA Assignee", "QA Status", "QA Lead Notes", "State History", "SLA Start", "Blocker Reason"];
const USER_HEADERS = ["id", "Name", "Email", "Role", "Password"];
const QUERY_HEADERS = ["id", "title", "message", "fromUserId", "toUserId", "taskId", "status", "answer", "answeredBy", "createdAt", "answeredAt", "closedAt"];
const NOTIF_HEADERS = ["id", "toUserId", "type", "title", "message", "metadata", "isRead", "createdAt"];

const QUERIES_FILE = path.join(DATA_DIR, "queries.csv");
const NOTIFS_FILE = path.join(DATA_DIR, "notifications.csv");

if (!fs.existsSync(TASKS_FILE)) writeCSV(TASKS_FILE, TASK_HEADERS, []);
if (!fs.existsSync(USERS_FILE)) writeCSV(USERS_FILE, USER_HEADERS, []);
if (!fs.existsSync(QUERIES_FILE)) writeCSV(QUERIES_FILE, QUERY_HEADERS, []);
if (!fs.existsSync(NOTIFS_FILE)) writeCSV(NOTIFS_FILE, NOTIF_HEADERS, []);

// Migrate: rename old columns and add missing ones
(function migrateTaskColumns() {
  const { headers, rows } = readCSV(TASKS_FILE);
  if (headers.length === 0) return;

  // Column renames: old → new
  const renames = {
    "Title": "Ticket Title",
    "Jira Keys": "Jira Ticket Key",
    "State": "QA Status",
    "Assignee Email": "QA Assignee",
    "Expected QA Date": "Expected Ready-for-QA Date",
    "Notes": "Notes / Dependencies",
    "Created By": "PM Email",
    "Created At": "Timestamp",
  };

  let changed = false;

  // Rename headers and migrate row data
  const renamedHeaders = headers.map((h) => {
    if (renames[h]) { changed = true; return renames[h]; }
    return h;
  });

  if (changed) {
    rows.forEach((r) => {
      Object.entries(renames).forEach(([oldKey, newKey]) => {
        if (r[oldKey] !== undefined && r[newKey] === undefined) {
          r[newKey] = r[oldKey];
          delete r[oldKey];
        }
      });
      if (!r.id) r.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    });
  }

  // Add any still-missing columns
  const missing = TASK_HEADERS.filter((h) => !renamedHeaders.includes(h));
  const finalHeaders = missing.length > 0 ? [...renamedHeaders, ...missing] : renamedHeaders;
  if (missing.length > 0) {
    changed = true;
    rows.forEach((r) => {
      missing.forEach((h) => { if (!r[h]) r[h] = ""; });
    });
  }

  if (changed) {
    writeCSV(TASKS_FILE, finalHeaders, rows);
    console.log(`Migrated tasks.csv — renamed/added columns.`);
  }
})();

// ── Deterministic user ID from email (same email → same ID on every device) ──
function emailToUserId(email) {
  const e = (email || "").toLowerCase().trim();
  let h = 5381;
  for (let i = 0; i < e.length; i++) h = ((h << 5) + h + e.charCodeAt(i)) >>> 0;
  return "u" + h.toString(36).padStart(7, "0");
}

// Migrate users.csv: add stable IDs
(function migrateUserIds() {
  const { headers, rows } = readCSV(USERS_FILE);
  if (rows.length === 0) return;

  let changed = false;

  // Add id column if missing
  if (!headers.includes("id")) {
    headers.unshift("id");
    changed = true;
  }

  // Assign deterministic IDs to users without one
  rows.forEach((r) => {
    if (!r.id && r.Email) {
      r.id = emailToUserId(r.Email);
      changed = true;
    }
  });

  if (changed) {
    writeCSV(USERS_FILE, USER_HEADERS, rows);
    console.log(`Migrated users.csv — assigned stable IDs to ${rows.length} users.`);
  }

  // Build old-ID → new-ID mapping and fix references in queries & notifications
  // The old IDs were random per device; we can't map them automatically.
  // But we CAN fix queries/notifications that use user names by re-matching.
})();

// Backfill empty IDs
(function backfillIds() {
  const { headers, rows } = readCSV(TASKS_FILE);
  let fixed = 0;
  rows.forEach((r) => {
    if (!r.id) { r.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7); fixed++; }
  });
  if (fixed > 0) {
    writeCSV(TASKS_FILE, headers, rows);
    console.log(`Backfilled ${fixed} task IDs.`);
  }

  // Clean junk rows: remove rows without valid ID or empty title
  const clean = rows.filter((r) => r.id && /^[a-z0-9]{10,}$/.test(r.id) && (r["Ticket Title"] || "").trim().length > 0);
  if (clean.length < rows.length) {
    writeCSV(TASKS_FILE, headers, clean);
    console.log(`Cleaned ${rows.length - clean.length} invalid rows from tasks.csv`);
  }
})();

// ═══════════════════════════════════════════════════════════════════════
//  TASKS API
// ═══════════════════════════════════════════════════════════════════════

// A valid task must have a proper generated ID and a non-empty title
function isValidTask(row) {
  return row.id && /^[a-z0-9]{10,}$/.test(row.id) && (row["Ticket Title"] || "").trim().length > 0;
}

// GET /api/tasks — read all tasks
app.get("/api/tasks", (req, res) => {
  try {
    const { rows } = readCSV(TASKS_FILE);
    res.json(rows.filter(isValidTask));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/tasks — create a new task
app.post("/api/tasks", async (req, res) => {
  try {
    await withLock(TASKS_FILE, () => {
      const { headers, rows } = readCSV(TASKS_FILE);
      const h = headers.length > 0 ? headers : TASK_HEADERS;
      const id = req.body.id || (Date.now().toString(36) + Math.random().toString(36).slice(2, 7));
      const newRow = { id, ...req.body };
      rows.push(newRow);
      writeCSV(TASKS_FILE, h, rows);
      res.json(newRow);
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/tasks/:id — update a task
app.put("/api/tasks/:id", async (req, res) => {
  try {
    await withLock(TASKS_FILE, () => {
      const { headers, rows } = readCSV(TASKS_FILE);
      const idx = rows.findIndex((r) => r.id === req.params.id);
      if (idx === -1) return res.status(404).json({ error: "Task not found" });
      rows[idx] = { ...rows[idx], ...req.body };
      writeCSV(TASKS_FILE, headers, rows);
      res.json(rows[idx]);
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/tasks/:id — delete a task
app.delete("/api/tasks/:id", async (req, res) => {
  try {
    await withLock(TASKS_FILE, () => {
      const { headers, rows } = readCSV(TASKS_FILE);
      const filtered = rows.filter((r) => r.id !== req.params.id);
      if (filtered.length === rows.length) return res.status(404).json({ error: "Task not found" });
      writeCSV(TASKS_FILE, headers, filtered);
      res.json({ ok: true });
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/tasks/bulk — replace all tasks (for import)
app.post("/api/tasks/bulk", async (req, res) => {
  try {
    await withLock(TASKS_FILE, () => {
      const tasks = req.body.tasks || [];
      // Auto-generate IDs for tasks without one
      tasks.forEach((t) => {
        if (!t.id) t.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      });
      writeCSV(TASKS_FILE, TASK_HEADERS, tasks);
      res.json({ count: tasks.length });
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════
//  USERS API
// ═══════════════════════════════════════════════════════════════════════

// GET /api/users — read all users
app.get("/api/users", (req, res) => {
  try {
    const { rows } = readCSV(USERS_FILE);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/users — add a user
app.post("/api/users", async (req, res) => {
  try {
    await withLock(USERS_FILE, () => {
      const { headers, rows } = readCSV(USERS_FILE);
      const h = headers.length > 0 ? headers : USER_HEADERS;
      const existing = rows.find((r) => r.Email?.toLowerCase() === req.body.Email?.toLowerCase());
      if (existing) {
        Object.assign(existing, req.body);
        if (!existing.id) existing.id = emailToUserId(existing.Email);
        writeCSV(USERS_FILE, h, rows);
        return res.json(existing);
      }
      const newUser = { ...req.body };
      if (!newUser.id) newUser.id = emailToUserId(newUser.Email);
      rows.push(newUser);
      writeCSV(USERS_FILE, h, rows);
      res.json(newUser);
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/users/:email — delete a user
app.delete("/api/users/:email", async (req, res) => {
  try {
    await withLock(USERS_FILE, () => {
      const { headers, rows } = readCSV(USERS_FILE);
      const filtered = rows.filter((r) => r.Email?.toLowerCase() !== req.params.email.toLowerCase());
      writeCSV(USERS_FILE, headers, filtered);
      res.json({ ok: true });
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/users/bulk — replace all users
app.post("/api/users/bulk", async (req, res) => {
  try {
    await withLock(USERS_FILE, () => {
      const users = req.body.users || [];
      users.forEach((u) => { if (!u.id && u.Email) u.id = emailToUserId(u.Email); });
      writeCSV(USERS_FILE, USER_HEADERS, users);
      res.json({ count: users.length });
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════
//  QUERIES API
// ═══════════════════════════════════════════════════════════════════════

// GET /api/queries — read all queries
app.get("/api/queries", (req, res) => {
  try {
    const { rows } = readCSV(QUERIES_FILE);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/queries — create a query
app.post("/api/queries", async (req, res) => {
  try {
    await withLock(QUERIES_FILE, () => {
      const { headers, rows } = readCSV(QUERIES_FILE);
      const h = headers.length > 0 ? headers : QUERY_HEADERS;
      const id = req.body.id || (Date.now().toString(36) + Math.random().toString(36).slice(2, 7));
      const newRow = { id, ...req.body };
      rows.push(newRow);
      writeCSV(QUERIES_FILE, h, rows);
      res.json(newRow);
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/queries/:id — update a query (answer, close, etc.)
app.put("/api/queries/:id", async (req, res) => {
  try {
    await withLock(QUERIES_FILE, () => {
      const { headers, rows } = readCSV(QUERIES_FILE);
      const idx = rows.findIndex((r) => r.id === req.params.id);
      if (idx === -1) return res.status(404).json({ error: "Query not found" });
      rows[idx] = { ...rows[idx], ...req.body };
      writeCSV(QUERIES_FILE, headers, rows);
      res.json(rows[idx]);
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════
//  NOTIFICATIONS API
// ═══════════════════════════════════════════════════════════════════════

// GET /api/notifications — read all notifications
app.get("/api/notifications", (req, res) => {
  try {
    const { rows } = readCSV(NOTIFS_FILE);
    // Parse metadata JSON string back to object
    rows.forEach((r) => {
      try { r.metadata = JSON.parse(r.metadata || "{}"); } catch { r.metadata = {}; }
      r.isRead = r.isRead === "true" || r.isRead === true;
    });
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/notifications — create a notification
app.post("/api/notifications", async (req, res) => {
  try {
    await withLock(NOTIFS_FILE, () => {
      const { headers, rows } = readCSV(NOTIFS_FILE);
      const h = headers.length > 0 ? headers : NOTIF_HEADERS;
      const id = req.body.id || (Date.now().toString(36) + Math.random().toString(36).slice(2, 7));
      const newRow = {
        ...req.body,
        id,
        metadata: typeof req.body.metadata === "object" ? JSON.stringify(req.body.metadata) : (req.body.metadata || "{}"),
      };
      rows.unshift(newRow);
      // keep last 500
      if (rows.length > 500) rows.length = 500;
      writeCSV(NOTIFS_FILE, h, rows);
      res.json({ ...newRow, metadata: req.body.metadata || {} });
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/notifications/read-all/:userId — mark all as read for a user
// (must be before :id route so Express doesn't match "read-all" as an id)
app.put("/api/notifications/read-all/:userId", async (req, res) => {
  try {
    await withLock(NOTIFS_FILE, () => {
      const { headers, rows } = readCSV(NOTIFS_FILE);
      let count = 0;
      rows.forEach((r) => {
        if (r.toUserId === req.params.userId) { r.isRead = "true"; count++; }
      });
      writeCSV(NOTIFS_FILE, headers, rows);
      res.json({ ok: true, count });
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/notifications/:id — mark read, etc.
app.put("/api/notifications/:id", async (req, res) => {
  try {
    await withLock(NOTIFS_FILE, () => {
      const { headers, rows } = readCSV(NOTIFS_FILE);
      const idx = rows.findIndex((r) => r.id === req.params.id);
      if (idx === -1) return res.status(404).json({ error: "Notification not found" });
      rows[idx] = { ...rows[idx], ...req.body };
      writeCSV(NOTIFS_FILE, headers, rows);
      res.json(rows[idx]);
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════
//  Serve frontend (production)
// ═══════════════════════════════════════════════════════════════════════
const DIST = path.join(__dirname, "dist");
if (fs.existsSync(DIST)) {
  app.use(express.static(DIST));
  app.use((req, res, next) => {
    if (!req.path.startsWith("/api")) {
      res.sendFile(path.join(DIST, "index.html"));
    } else {
      next();
    }
  });
}

const PORT = process.env.PORT || 3001;
const server = app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
  console.log(`Data directory: ${DATA_DIR}`);
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`ERROR: Port ${PORT} is already in use. Kill the other process or use a different port.`);
  } else {
    console.error("Server error:", err);
  }
  process.exit(1);
});

process.on("uncaughtException", (err) => {
  console.error("Uncaught exception:", err);
});

process.on("unhandledRejection", (err) => {
  console.error("Unhandled rejection:", err);
});

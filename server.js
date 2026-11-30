const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
app.use(cors());
app.use(express.json({ limit: "5mb" }));

// ═══════════════════════════════════════════════════════════════════════════
//  DATA DIRECTORY & FILE PATHS
// ═══════════════════════════════════════════════════════════════════════════

const DATA_DIR = path.join(__dirname, "data");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const TASKS_FILE = path.join(DATA_DIR, "tasks.csv");
const USERS_FILE = path.join(DATA_DIR, "users.csv");
const SETTINGS_FILE = path.join(DATA_DIR, "settings.json");
const QUERIES_FILE = path.join(DATA_DIR, "queries.csv");
const NOTIFICATIONS_FILE = path.join(DATA_DIR, "notifications.csv");
const AVAILABILITY_FILE = path.join(DATA_DIR, "availability.csv");

const TASK_HEADERS = [
  "id", "Task", "Category", "Jira", "Week", "QA Assignee", "Dev Assignee",
  "PM Name", "ETA", "Status", "QA Task Category", "QA Started On", "Notes",
  "Created By", "Created At", "Updated At",
];
const USER_HEADERS = ["id", "Name", "Email", "Role", "Password"];

const QUERY_HEADERS = ["id", "title", "message", "fromUserId", "toUserId", "taskId", "status", "answer", "answeredBy", "createdAt", "answeredAt", "closedAt"];
const NOTIFICATION_HEADERS = ["id", "toUserId", "type", "title", "message", "metadata", "isRead", "createdAt"];
const AVAILABILITY_HEADERS = ["id", "userId", "date", "status", "notes", "updatedAt"];

// ═══════════════════════════════════════════════════════════════════════════
//  CSV HELPERS
// ═══════════════════════════════════════════════════════════════════════════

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
  if (!text.trim()) return { headers: [], rows: [] };

  // Split into logical rows handling multiline quoted fields
  const logicalRows = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') { current += '""'; i++; }
      else if (ch === '"') { current += ch; inQuotes = false; }
      else { current += ch; }
    } else {
      if (ch === '"') { current += ch; inQuotes = true; }
      else if (ch === '\n') {
        if (current.trim()) logicalRows.push(current.replace(/\r$/, ""));
        current = "";
      } else {
        current += ch;
      }
    }
  }
  if (current.trim()) logicalRows.push(current.replace(/\r$/, ""));

  if (logicalRows.length === 0) return { headers: [], rows: [] };
  const headers = parseCSVRow(logicalRows[0]).map((h) => h.trim());
  const rows = [];
  for (let i = 1; i < logicalRows.length; i++) {
    const cells = parseCSVRow(logicalRows[i]);
    if (cells.every((c) => !c.trim())) continue;
    const obj = {};
    headers.forEach((h, idx) => { obj[h] = (cells[idx] || ""); });
    rows.push(obj);
  }
  return { headers, rows };
}

function escapeCSV(val) {
  const s = String(val == null ? "" : val).replace(/"/g, '""');
  return `"${s}"`;
}

function writeCSV(filePath, headers, rows) {
  const headerLine = headers.join(",");
  const dataLines = rows.map((row) =>
    headers.map((h) => escapeCSV(row[h] || "")).join(",")
  );
  fs.writeFileSync(filePath, headerLine + "\n" + dataLines.join("\n") + "\n", "utf-8");
}

// ═══════════════════════════════════════════════════════════════════════════
//  FILE LOCKING
// ═══════════════════════════════════════════════════════════════════════════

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

// ═══════════════════════════════════════════════════════════════════════════
//  SETTINGS HELPERS
// ═══════════════════════════════════════════════════════════════════════════

const DEFAULT_SETTINGS = {
  categories: ["MOB", "OS FE Apps", "Backend Tasks", "Merchant Service"],
  statuses: [
    "Not Received In QA", "To Do", "In Progress", "In QA", "Blocked",
    "On Hold", "QA Sign Off", "Signed Off", "Done", "Reopened",
    "Dev Pending", "Issue Raised", "QA Not Required",
  ],
};

function readSettings() {
  try {
    if (fs.existsSync(SETTINGS_FILE)) {
      return JSON.parse(fs.readFileSync(SETTINGS_FILE, "utf-8"));
    }
  } catch {}
  writeSettings(DEFAULT_SETTINGS);
  return DEFAULT_SETTINGS;
}

function writeSettings(settings) {
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2), "utf-8");
}

// ═══════════════════════════════════════════════════════════════════════════
//  ID GENERATION
// ═══════════════════════════════════════════════════════════════════════════

function uid() {
  return Date.now().toString(36) + crypto.randomBytes(4).toString("hex");
}

function emailToUserId(email) {
  const e = (email || "").toLowerCase().trim();
  let h = 5381;
  for (let i = 0; i < e.length; i++) h = ((h << 5) + h + e.charCodeAt(i)) >>> 0;
  return "u" + h.toString(36).padStart(7, "0");
}

// ═══════════════════════════════════════════════════════════════════════════
//  AUTH — in-memory sessions
// ═══════════════════════════════════════════════════════════════════════════

const sessions = new Map();

function generateToken() {
  return crypto.randomBytes(32).toString("hex");
}

function authMiddleware(req, res, next) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  if (!token || !sessions.has(token)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  req.user = sessions.get(token);
  next();
}

function roleGuard(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Forbidden — requires role: " + roles.join(" or ") });
    }
    next();
  };
}

// ═══════════════════════════════════════════════════════════════════════════
//  NOTIFICATION HELPER
// ═══════════════════════════════════════════════════════════════════════════

function createNotification(toUserId, type, title, message, metadata) {
  try {
    const { headers, rows } = readCSV(NOTIFICATIONS_FILE);
    const h = headers.length > 0 ? headers : NOTIFICATION_HEADERS;
    rows.unshift({
      id: uid(),
      toUserId,
      type,
      title,
      message: message || "",
      metadata: JSON.stringify(metadata || {}),
      isRead: "",
      createdAt: new Date().toISOString(),
    });
    if (rows.length > 500) rows.length = 500;
    writeCSV(NOTIFICATIONS_FILE, h, rows);
  } catch (err) {
    console.error("Failed to create notification:", err);
  }
}

// POST /api/login
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Email and password required" });
  const { rows } = readCSV(USERS_FILE);
  const user = rows.find((r) => (r.Email || "").toLowerCase().trim() === email.toLowerCase().trim());
  if (!user) return res.status(401).json({ error: "Invalid email or password" });
  if ((user.Password || "") !== password) return res.status(401).json({ error: "Invalid email or password" });
  const token = generateToken();
  const userData = { id: user.id, name: user.Name, email: user.Email, role: user.Role };
  sessions.set(token, userData);
  res.json({ token, user: userData });
});

// POST /api/logout
app.post("/api/logout", (req, res) => {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  if (token) sessions.delete(token);
  res.json({ ok: true });
});

// GET /api/me — validate token and return user
app.get("/api/me", authMiddleware, (req, res) => {
  res.json(req.user);
});

// ═══════════════════════════════════════════════════════════════════════════
//  TASKS API
// ═══════════════════════════════════════════════════════════════════════════

// GET /api/tasks
app.get("/api/tasks", authMiddleware, (req, res) => {
  try {
    const { rows } = readCSV(TASKS_FILE);
    res.json(rows.filter((r) => r.id && (r.Task || "").trim()));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/tasks — create (PM or lead only)
app.post("/api/tasks", authMiddleware, roleGuard("pm", "lead", "admin", "product"), async (req, res) => {
  try {
    await withLock(TASKS_FILE, () => {
      const { headers, rows } = readCSV(TASKS_FILE);
      const h = headers.length > 0 ? headers : TASK_HEADERS;
      const now = new Date().toISOString();
      const newRow = {
        id: uid(),
        "Task": req.body.Task || "",
        "Category": req.body.Category || "",
        "Jira": req.body.Jira || "",
        "Week": req.body.Week || "",
        "QA Assignee": req.body["QA Assignee"] || "",
        "Dev Assignee": req.body["Dev Assignee"] || "",
        "PM Name": req.body["PM Name"] || req.user.name,
        "ETA": req.body.ETA || "",
        "Status": req.body.Status || "Not Received In QA",
        "QA Task Category": req.body["QA Task Category"] || "",
        "QA Started On": req.body["QA Started On"] || "",
        "Notes": req.body.Notes || "",
        "Created By": req.user.email,
        "Created At": now,
        "Updated At": now,
      };
      rows.unshift(newRow);
      writeCSV(TASKS_FILE, h, rows);
      res.json(newRow);
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/tasks/:id — update (all roles)
app.put("/api/tasks/:id", authMiddleware, async (req, res) => {
  try {
    await withLock(TASKS_FILE, () => {
      const { headers, rows } = readCSV(TASKS_FILE);
      const idx = rows.findIndex((r) => r.id === req.params.id);
      if (idx === -1) return res.status(404).json({ error: "Task not found" });

      // Capture old values before update
      const oldQAAssignee = (rows[idx]["QA Assignee"] || "").trim();
      const oldStatus = (rows[idx]["Status"] || "").trim();

      const allowed = [
        "Task", "Category", "Jira", "Week", "QA Assignee", "Dev Assignee",
        "PM Name", "ETA", "Status", "QA Task Category", "QA Started On", "Notes",
      ];
      allowed.forEach((key) => {
        if (req.body[key] !== undefined) rows[idx][key] = req.body[key];
      });
      rows[idx]["Updated At"] = new Date().toISOString();
      writeCSV(TASKS_FILE, headers, rows);

      // Notification: QA Assignee changed
      const newQAAssignee = (rows[idx]["QA Assignee"] || "").trim();
      if (newQAAssignee && newQAAssignee !== oldQAAssignee) {
        const { rows: users } = readCSV(USERS_FILE);
        const assigneeUser = users.find((u) => (u.Name || "").trim().toLowerCase() === newQAAssignee.toLowerCase());
        if (assigneeUser && assigneeUser.id) {
          createNotification(
            assigneeUser.id,
            "task_assigned",
            "Task Assigned to You",
            `You have been assigned to: ${rows[idx]["Task"] || "Untitled Task"}`,
            { taskId: rows[idx].id, assignedBy: req.user.name }
          );
        }
      }

      // Notification: Status changed to Blocked
      const newStatus = (rows[idx]["Status"] || "").trim();
      if (newStatus === "Blocked" && oldStatus !== "Blocked") {
        const pmName = (rows[idx]["PM Name"] || "").trim();
        if (pmName) {
          const { rows: users } = readCSV(USERS_FILE);
          const pmUser = users.find((u) => (u.Name || "").trim().toLowerCase() === pmName.toLowerCase());
          if (pmUser && pmUser.id) {
            createNotification(
              pmUser.id,
              "blocker",
              "Task Blocked",
              `Task blocked: ${rows[idx]["Task"] || "Untitled Task"}`,
              { taskId: rows[idx].id, blockedBy: req.user.name }
            );
          }
        }
      }

      res.json(rows[idx]);
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/tasks/:id — delete (PM or lead only)
app.delete("/api/tasks/:id", authMiddleware, roleGuard("pm", "lead", "admin", "product"), async (req, res) => {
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

// ═══════════════════════════════════════════════════════════════════════════
//  USERS API
// ═══════════════════════════════════════════════════════════════════════════

// GET /api/users — list all (no password)
app.get("/api/users", authMiddleware, (req, res) => {
  try {
    const { rows } = readCSV(USERS_FILE);
    res.json(rows.map((r) => ({ id: r.id, name: r.Name, email: r.Email, role: r.Role })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/users — add a user
app.post("/api/users", authMiddleware, async (req, res) => {
  try {
    await withLock(USERS_FILE, () => {
      const { headers, rows } = readCSV(USERS_FILE);
      const h = headers.length > 0 ? headers : USER_HEADERS;
      const email = (req.body.email || "").toLowerCase().trim();
      if (!email || !req.body.name) return res.status(400).json({ error: "Name and email required" });
      const existing = rows.find((r) => (r.Email || "").toLowerCase().trim() === email);
      if (existing) return res.status(409).json({ error: "User with this email already exists" });
      const firstName = req.body.name.trim().split(/\s+/)[0];
      const password = req.body.password || (firstName + "@prima");
      const newUser = {
        id: emailToUserId(email),
        Name: req.body.name.trim(),
        Email: email,
        Role: req.body.role || "qa",
        Password: password,
      };
      rows.push(newUser);
      writeCSV(USERS_FILE, h, rows);
      res.json({ id: newUser.id, name: newUser.Name, email: newUser.Email, role: newUser.Role, password });
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/users/:id — update user
app.put("/api/users/:id", authMiddleware, async (req, res) => {
  try {
    await withLock(USERS_FILE, () => {
      const { headers, rows } = readCSV(USERS_FILE);
      const idx = rows.findIndex((r) => r.id === req.params.id);
      if (idx === -1) return res.status(404).json({ error: "User not found" });
      if (req.body.name) rows[idx].Name = req.body.name;
      if (req.body.role) rows[idx].Role = req.body.role;
      if (req.body.password) rows[idx].Password = req.body.password;
      writeCSV(USERS_FILE, headers, rows);
      res.json({ id: rows[idx].id, name: rows[idx].Name, email: rows[idx].Email, role: rows[idx].Role });
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/me/password — change own password (any authenticated user)
app.put("/api/me/password", authMiddleware, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) return res.status(400).json({ error: "Current and new password required" });
  if (newPassword.length < 6) return res.status(400).json({ error: "New password must be at least 6 characters" });

  try {
    await withLock(USERS_FILE, () => {
      const { headers, rows } = readCSV(USERS_FILE);
      const idx = rows.findIndex((r) => r.id === req.user.id);
      if (idx === -1) return res.status(404).json({ error: "User not found" });
      if ((rows[idx].Password || "") !== currentPassword) {
        return res.status(401).json({ error: "Current password is incorrect" });
      }
      rows[idx].Password = newPassword;
      writeCSV(USERS_FILE, headers, rows);
      res.json({ ok: true, message: "Password updated successfully" });
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/users/:id
app.delete("/api/users/:id", authMiddleware, async (req, res) => {
  try {
    await withLock(USERS_FILE, () => {
      const { headers, rows } = readCSV(USERS_FILE);
      const filtered = rows.filter((r) => r.id !== req.params.id);
      if (filtered.length === rows.length) return res.status(404).json({ error: "User not found" });
      writeCSV(USERS_FILE, headers, filtered);
      res.json({ ok: true });
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
//  SETTINGS API
// ═══════════════════════════════════════════════════════════════════════════

app.get("/api/settings", authMiddleware, (req, res) => {
  res.json(readSettings());
});

app.put("/api/settings", authMiddleware, (req, res) => {
  const current = readSettings();
  if (req.body.categories) current.categories = req.body.categories;
  if (req.body.statuses) current.statuses = req.body.statuses;
  writeSettings(current);
  res.json(current);
});

// ═══════════════════════════════════════════════════════════════════════════
//  QUERIES API
// ═══════════════════════════════════════════════════════════════════════════

// GET /api/queries
app.get("/api/queries", authMiddleware, (req, res) => {
  try {
    const { rows } = readCSV(QUERIES_FILE);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/queries — create a new query
app.post("/api/queries", authMiddleware, async (req, res) => {
  try {
    await withLock(QUERIES_FILE, () => {
      const { headers, rows } = readCSV(QUERIES_FILE);
      const h = headers.length > 0 ? headers : QUERY_HEADERS;
      const now = new Date().toISOString();
      const newQuery = {
        id: uid(),
        title: req.body.title || "",
        message: req.body.message || "",
        fromUserId: req.user.id,
        toUserId: req.body.toUserId || "",
        taskId: req.body.taskId || "",
        status: "open",
        answer: "",
        answeredBy: "",
        createdAt: now,
        answeredAt: "",
        closedAt: "",
      };
      rows.unshift(newQuery);
      writeCSV(QUERIES_FILE, h, rows);

      // Notify the recipient
      if (newQuery.toUserId) {
        createNotification(
          newQuery.toUserId,
          "query",
          "New Query",
          `${req.user.name} asked: ${newQuery.title}`,
          { queryId: newQuery.id, fromUserId: req.user.id }
        );
      }

      res.json(newQuery);
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/queries/:id/answer — answer a query
app.put("/api/queries/:id/answer", authMiddleware, async (req, res) => {
  try {
    await withLock(QUERIES_FILE, () => {
      const { headers, rows } = readCSV(QUERIES_FILE);
      const idx = rows.findIndex((r) => r.id === req.params.id);
      if (idx === -1) return res.status(404).json({ error: "Query not found" });
      rows[idx].answer = req.body.answer || "";
      rows[idx].status = "answered";
      rows[idx].answeredBy = req.user.id;
      rows[idx].answeredAt = new Date().toISOString();
      writeCSV(QUERIES_FILE, headers, rows);

      // Notify the original asker
      if (rows[idx].fromUserId) {
        createNotification(
          rows[idx].fromUserId,
          "query_answered",
          "Query Answered",
          `${req.user.name} answered your query: ${rows[idx].title}`,
          { queryId: rows[idx].id, answeredBy: req.user.id }
        );
      }

      res.json(rows[idx]);
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/queries/:id/close — close a query
app.put("/api/queries/:id/close", authMiddleware, async (req, res) => {
  try {
    await withLock(QUERIES_FILE, () => {
      const { headers, rows } = readCSV(QUERIES_FILE);
      const idx = rows.findIndex((r) => r.id === req.params.id);
      if (idx === -1) return res.status(404).json({ error: "Query not found" });
      rows[idx].status = "closed";
      rows[idx].closedAt = new Date().toISOString();
      writeCSV(QUERIES_FILE, headers, rows);
      res.json(rows[idx]);
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
//  NOTIFICATIONS API
// ═══════════════════════════════════════════════════════════════════════════

// GET /api/notifications — get notifications for current user
app.get("/api/notifications", authMiddleware, (req, res) => {
  try {
    const { rows } = readCSV(NOTIFICATIONS_FILE);
    const userNotifs = rows
      .filter((r) => r.toUserId === req.user.id)
      .map((r) => {
        let metadata = {};
        try { metadata = JSON.parse(r.metadata || "{}"); } catch {}
        return {
          ...r,
          metadata,
          isRead: r.isRead === "true",
        };
      })
      .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    res.json(userNotifs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/notifications/read-all — mark all as read for current user
app.put("/api/notifications/read-all", authMiddleware, async (req, res) => {
  try {
    await withLock(NOTIFICATIONS_FILE, () => {
      const { headers, rows } = readCSV(NOTIFICATIONS_FILE);
      let count = 0;
      rows.forEach((r) => {
        if (r.toUserId === req.user.id && r.isRead !== "true") {
          r.isRead = "true";
          count++;
        }
      });
      writeCSV(NOTIFICATIONS_FILE, headers, rows);
      res.json({ ok: true, updated: count });
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/notifications/:id/read — mark single notification as read
app.put("/api/notifications/:id/read", authMiddleware, async (req, res) => {
  try {
    await withLock(NOTIFICATIONS_FILE, () => {
      const { headers, rows } = readCSV(NOTIFICATIONS_FILE);
      const idx = rows.findIndex((r) => r.id === req.params.id);
      if (idx === -1) return res.status(404).json({ error: "Notification not found" });
      rows[idx].isRead = "true";
      writeCSV(NOTIFICATIONS_FILE, headers, rows);
      res.json(rows[idx]);
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
//  AVAILABILITY API
// ═══════════════════════════════════════════════════════════════════════════

// GET /api/availability — get today's availability for all users
app.get("/api/availability", authMiddleware, (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const { rows } = readCSV(AVAILABILITY_FILE);
    res.json(rows.filter((r) => r.date === today));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/availability — upsert availability for current user + today
app.put("/api/availability", authMiddleware, async (req, res) => {
  try {
    await withLock(AVAILABILITY_FILE, () => {
      const { headers, rows } = readCSV(AVAILABILITY_FILE);
      const h = headers.length > 0 ? headers : AVAILABILITY_HEADERS;
      const today = new Date().toISOString().slice(0, 10);
      const now = new Date().toISOString();
      const idx = rows.findIndex((r) => r.userId === req.user.id && r.date === today);
      if (idx !== -1) {
        if (req.body.status !== undefined) rows[idx].status = req.body.status;
        if (req.body.notes !== undefined) rows[idx].notes = req.body.notes;
        rows[idx].updatedAt = now;
        writeCSV(AVAILABILITY_FILE, h, rows);
        res.json(rows[idx]);
      } else {
        const newRow = {
          id: uid(),
          userId: req.user.id,
          date: today,
          status: req.body.status || "available",
          notes: req.body.notes || "",
          updatedAt: now,
        };
        rows.unshift(newRow);
        writeCSV(AVAILABILITY_FILE, h, rows);
        res.json(newRow);
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
//  ADMIN — DATA CLEANUP
// ═══════════════════════════════════════════════════════════════════════════

// POST /api/admin/cleanup — remove junk task rows
app.post("/api/admin/cleanup", authMiddleware, roleGuard("lead", "admin"), async (req, res) => {
  try {
    await withLock(TASKS_FILE, () => {
      const { headers, rows } = readCSV(TASKS_FILE);
      const dayOfWeekPattern = /^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday):?$/i;
      let removed = 0;
      let fixed = 0;
      const kept = [];

      for (const row of rows) {
        const task = (row["Task"] || "").trim();
        const qaAssignee = (row["QA Assignee"] || "").trim();
        const jira = (row["Jira"] || "").trim();
        const status = (row["Status"] || "").trim();

        // Remove: day-of-week exactly
        if (dayOfWeekPattern.test(task)) { removed++; continue; }

        // Remove: starts with http:// or https://
        if (/^https?:\/\//i.test(task)) { removed++; continue; }

        // Remove: empty, "(", or only whitespace
        if (!task || task === "(" || !task.replace(/\s/g, "")) { removed++; continue; }

        // Remove: looks like a note fragment
        if (
          task.length < 25 &&
          !qaAssignee &&
          !jira &&
          status === "Not Received In QA" &&
          (/^[a-z\s.,;:!?'-]+$/.test(task) || task.length < 10)
        ) {
          removed++;
          continue;
        }

        // Fix: empty Task but valid Jira URL — extract Jira key
        if (!task && jira) {
          const keyMatch = jira.match(/([A-Z]+-\d+)/);
          if (keyMatch) {
            row["Task"] = keyMatch[1];
            fixed++;
          }
        }

        kept.push(row);
      }

      writeCSV(TASKS_FILE, headers, kept);
      res.json({ removed, fixed, remaining: kept.length });
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
//  CSV MIGRATION — transform old-format CSV to new schema
// ═══════════════════════════════════════════════════════════════════════════

// Ensure tasks.csv exists with headers
if (!fs.existsSync(TASKS_FILE)) {
  writeCSV(TASKS_FILE, TASK_HEADERS, []);
}

// Ensure users have IDs
(function ensureUserIds() {
  const { headers, rows } = readCSV(USERS_FILE);
  if (rows.length === 0) return;
  let changed = false;
  if (!headers.includes("id")) { headers.unshift("id"); changed = true; }
  rows.forEach((r) => {
    if (!r.id && r.Email) { r.id = emailToUserId(r.Email); changed = true; }
  });
  if (changed) {
    writeCSV(USERS_FILE, USER_HEADERS, rows);
    console.log("Ensured user IDs in users.csv");
  }
})();

// Ensure new CSV files exist
[
  { file: QUERIES_FILE, headers: QUERY_HEADERS },
  { file: NOTIFICATIONS_FILE, headers: NOTIFICATION_HEADERS },
  { file: AVAILABILITY_FILE, headers: AVAILABILITY_HEADERS },
].forEach(({ file, headers }) => {
  if (!fs.existsSync(file)) {
    writeCSV(file, headers, []);
    console.log(`Created ${path.basename(file)}`);
  }
});

// ═══════════════════════════════════════════════════════════════════════════
//  SERVE FRONTEND (production)
// ═══════════════════════════════════════════════════════════════════════════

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

// ═══════════════════════════════════════════════════════════════════════════
//  START SERVER
// ═══════════════════════════════════════════════════════════════════════════

const PORT = process.env.PORT || 3001;
const server = app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
  console.log(`Data directory: ${DATA_DIR}`);
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`Port ${PORT} already in use.`);
  } else {
    console.error("Server error:", err);
  }
  process.exit(1);
});

process.on("uncaughtException", (err) => { console.error("Uncaught exception:", err); });
process.on("unhandledRejection", (err) => { console.error("Unhandled rejection:", err); });

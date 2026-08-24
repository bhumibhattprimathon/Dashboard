// ═══════════════════════════════════════════════════════════════════════════
//  API Client — talks to Express server, CSV is the database
//  Falls back to localStorage if API is unreachable (offline/dev mode)
// ═══════════════════════════════════════════════════════════════════════════

// In dev: Vite proxy forwards /api → localhost:3001
// In prod: Express serves both frontend and API on same port
const API_BASE = "";

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || "API request failed");
  }
  return res.json();
}

// ── Tasks ─────────────────────────────────────────────────────────────────

export async function fetchTasks() {
  return apiFetch("/api/tasks");
}

export async function createTaskAPI(task) {
  return apiFetch("/api/tasks", { method: "POST", body: JSON.stringify(task) });
}

export async function updateTaskAPI(id, patch) {
  return apiFetch(`/api/tasks/${id}`, { method: "PUT", body: JSON.stringify(patch) });
}

export async function deleteTaskAPI(id) {
  return apiFetch(`/api/tasks/${id}`, { method: "DELETE" });
}

export async function bulkImportTasks(tasks) {
  return apiFetch("/api/tasks/bulk", { method: "POST", body: JSON.stringify({ tasks }) });
}

// ── Queries ───────────────────────────────────────────────────────────────

export async function fetchQueries() {
  return apiFetch("/api/queries");
}

export async function createQueryAPI(query) {
  return apiFetch("/api/queries", { method: "POST", body: JSON.stringify(query) });
}

export async function updateQueryAPI(id, patch) {
  return apiFetch(`/api/queries/${id}`, { method: "PUT", body: JSON.stringify(patch) });
}

// ── Notifications ─────────────────────────────────────────────────────────

export async function fetchNotifications() {
  return apiFetch("/api/notifications");
}

export async function createNotificationAPI(notif) {
  return apiFetch("/api/notifications", { method: "POST", body: JSON.stringify(notif) });
}

export async function markNotifReadAPI(id) {
  return apiFetch(`/api/notifications/${id}`, { method: "PUT", body: JSON.stringify({ isRead: "true" }) });
}

export async function markAllNotifsReadAPI(userId) {
  return apiFetch(`/api/notifications/read-all/${userId}`, { method: "PUT" });
}

// ── Users ─────────────────────────────────────────────────────────────────

export async function fetchUsers() {
  return apiFetch("/api/users");
}

export async function createUserAPI(user) {
  return apiFetch("/api/users", { method: "POST", body: JSON.stringify(user) });
}

export async function deleteUserAPI(email) {
  return apiFetch(`/api/users/${encodeURIComponent(email)}`, { method: "DELETE" });
}

// ── Health check ──────────────────────────────────────────────────────────

export async function checkAPI() {
  try {
    await fetch(`${API_BASE}/api/tasks`, { method: "HEAD" });
    return true;
  } catch {
    return false;
  }
}

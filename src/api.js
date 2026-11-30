// ═══════════════════════════════════════════════════════════════════════════
//  API Client — auth-aware, talks to Express server
// ═══════════════════════════════════════════════════════════════════════════

const TOKEN_KEY = "qadash_token";
const USER_KEY = "qadash_user";

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setStoredUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(path, { headers, ...options });

  if (res.status === 401) {
    clearToken();
    window.dispatchEvent(new Event("auth:logout"));
    throw new Error("Session expired");
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || "API request failed");
  }

  return res.json();
}

// ── Auth ─────────────────────────────────────────────────────────────────

export async function login(email, password) {
  const data = await apiFetch("/api/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  setToken(data.token);
  setStoredUser(data.user);
  return data.user;
}

export async function logout() {
  try {
    await apiFetch("/api/logout", { method: "POST" });
  } catch {}
  clearToken();
}

export async function validateSession() {
  const token = getToken();
  if (!token) return null;
  try {
    const user = await apiFetch("/api/me");
    setStoredUser(user);
    return user;
  } catch {
    clearToken();
    return null;
  }
}

export { getStoredUser };

// ── Tasks ────────────────────────────────────────────────────────────────

export async function fetchTasks() {
  return apiFetch("/api/tasks");
}

export async function createTask(task) {
  return apiFetch("/api/tasks", { method: "POST", body: JSON.stringify(task) });
}

export async function updateTask(id, patch) {
  return apiFetch(`/api/tasks/${id}`, { method: "PUT", body: JSON.stringify(patch) });
}

export async function deleteTask(id) {
  return apiFetch(`/api/tasks/${id}`, { method: "DELETE" });
}

// ── Users ────────────────────────────────────────────────────────────────

export async function fetchUsers() {
  return apiFetch("/api/users");
}

export async function createUser(user) {
  return apiFetch("/api/users", { method: "POST", body: JSON.stringify(user) });
}

export async function updateUser(id, patch) {
  return apiFetch(`/api/users/${id}`, { method: "PUT", body: JSON.stringify(patch) });
}

export async function deleteUser(id) {
  return apiFetch(`/api/users/${id}`, { method: "DELETE" });
}

// ── Settings ─────────────────────────────────────────────────────────────

export async function fetchSettings() {
  return apiFetch("/api/settings");
}

export async function updateSettings(patch) {
  return apiFetch("/api/settings", { method: "PUT", body: JSON.stringify(patch) });
}

// ── Queries ─────────────────────────────────────────────────────────────
export async function fetchQueries() {
  return apiFetch("/api/queries");
}
export async function createQuery(data) {
  return apiFetch("/api/queries", { method: "POST", body: JSON.stringify(data) });
}
export async function answerQuery(id, answer) {
  return apiFetch(`/api/queries/${id}/answer`, { method: "PUT", body: JSON.stringify({ answer }) });
}
export async function closeQuery(id) {
  return apiFetch(`/api/queries/${id}/close`, { method: "PUT" });
}

// ── Notifications ───────────────────────────────────────────────────────
export async function fetchNotifications() {
  return apiFetch("/api/notifications");
}
export async function markNotificationRead(id) {
  return apiFetch(`/api/notifications/${id}/read`, { method: "PUT" });
}
export async function markAllNotificationsRead() {
  return apiFetch("/api/notifications/read-all", { method: "PUT" });
}

// ── Availability ────────────────────────────────────────────────────────
export async function fetchAvailability() {
  return apiFetch("/api/availability");
}
export async function updateAvailability(data) {
  return apiFetch("/api/availability", { method: "PUT", body: JSON.stringify(data) });
}

// ── Password ───────────────────────────────────────────────────────────
export async function changePassword(currentPassword, newPassword) {
  return apiFetch("/api/me/password", { method: "PUT", body: JSON.stringify({ currentPassword, newPassword }) });
}

// ── Admin ───────────────────────────────────────────────────────────────
export async function cleanupTasks() {
  return apiFetch("/api/admin/cleanup", { method: "POST" });
}

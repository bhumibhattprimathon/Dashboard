import { supabase } from "./supabase";

// ── Mappers: Supabase snake_case ↔ App camelCase ────────────────────────────

const mapStatusFromDb = (r) => ({
  id: r.id, name: r.name, bg: r.bg, fg: r.fg,
  isDone: r.is_done, sortOrder: r.sort_order,
});

const mapStatusToDb = (s) => {
  const row = {};
  if (s.name !== undefined)      row.name = s.name;
  if (s.bg !== undefined)        row.bg = s.bg;
  if (s.fg !== undefined)        row.fg = s.fg;
  if (s.isDone !== undefined)    row.is_done = s.isDone;
  if (s.sortOrder !== undefined) row.sort_order = s.sortOrder;
  return row;
};

const mapSprintFromDb = (r) => ({
  id: r.id, label: r.label,
  startDate: r.start_date, endDate: r.end_date,
  active: r.active,
});

const mapTaskFromDb = (r) => ({
  id: r.id,
  sprintId: r.sprint_id,
  pod: r.pod,
  owners: r.owners || [],
  jira: r.jira || [],
  statusId: r.status_id,
  priority: r.priority,
  eta: r.eta,
  efforts: r.efforts || "",
  developer: r.developer || "",
  clarity: r.clarity,
  remarks: r.remarks || "",
  createdBy: r.created_by,
  updatedBy: r.updated_by || "",
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const mapTaskToDb = (t, isInsert = false) => {
  const row = {
    sprint_id: t.sprintId,
    pod: t.pod,
    owners: t.owners,
    jira: t.jira,
    status_id: t.statusId,
    priority: t.priority,
    eta: t.eta || null,
    efforts: t.efforts,
    developer: t.developer,
    clarity: t.clarity,
    remarks: t.remarks,
  };
  if (isInsert) row.created_by = t.createdBy;
  if (t.updatedBy) row.updated_by = t.updatedBy;
  return row;
};

// ── Users ───────────────────────────────────────────────────────────────────

export async function fetchUsers() {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .order("created_at");
  if (error) throw error;
  return data; // { id, email, name, role }
}

export async function loginByEmail(email) {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("email", email.trim().toLowerCase())
    .single();
  if (error) return null;
  return data;
}

export async function addUser({ name, email, role }) {
  const { data, error } = await supabase
    .from("users")
    .insert({ name, email: email.trim().toLowerCase(), role })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateUserRole(id, role) {
  const { error } = await supabase.from("users").update({ role }).eq("id", id);
  if (error) throw error;
}

export async function deleteUser(id) {
  const { error } = await supabase.from("users").delete().eq("id", id);
  if (error) throw error;
}

// ── Pods ────────────────────────────────────────────────────────────────────

export async function fetchPods() {
  const { data, error } = await supabase
    .from("pods")
    .select("*")
    .order("created_at");
  if (error) throw error;
  return data; // { id, name }
}

export async function addPod(name) {
  const { data, error } = await supabase
    .from("pods")
    .insert({ name })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deletePod(id) {
  const { error } = await supabase.from("pods").delete().eq("id", id);
  if (error) throw error;
}

// ── Statuses ────────────────────────────────────────────────────────────────

export async function fetchStatuses() {
  const { data, error } = await supabase
    .from("statuses")
    .select("*")
    .order("sort_order");
  if (error) throw error;
  return data.map(mapStatusFromDb);
}

export async function addStatusDb(status) {
  const { data, error } = await supabase
    .from("statuses")
    .insert(mapStatusToDb(status))
    .select()
    .single();
  if (error) throw error;
  return mapStatusFromDb(data);
}

export async function updateStatusDb(id, patch) {
  const { error } = await supabase
    .from("statuses")
    .update(mapStatusToDb(patch))
    .eq("id", id);
  if (error) throw error;
}

export async function deleteStatusDb(id) {
  const { error } = await supabase.from("statuses").delete().eq("id", id);
  if (error) throw error;
}

// ── Sprints ─────────────────────────────────────────────────────────────────

export async function fetchSprints() {
  const { data, error } = await supabase
    .from("sprints")
    .select("*")
    .order("start_date", { ascending: false });
  if (error) throw error;
  return data.map(mapSprintFromDb);
}

export async function addSprintDb({ label, startDate, endDate }) {
  const { data, error } = await supabase
    .from("sprints")
    .insert({ label, start_date: startDate, end_date: endDate, active: false })
    .select()
    .single();
  if (error) throw error;
  return mapSprintFromDb(data);
}

export async function setActiveSprintDb(id) {
  await supabase.from("sprints").update({ active: false }).neq("id", "00000000-0000-0000-0000-000000000000");
  const { error } = await supabase.from("sprints").update({ active: true }).eq("id", id);
  if (error) throw error;
}

export async function deleteSprintDb(id) {
  const { error } = await supabase.from("sprints").delete().eq("id", id);
  if (error) throw error;
}

// ── Tasks ───────────────────────────────────────────────────────────────────

export async function fetchTasks() {
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data.map(mapTaskFromDb);
}

export async function addTaskDb(task) {
  const { data, error } = await supabase
    .from("tasks")
    .insert(mapTaskToDb(task, true))
    .select()
    .single();
  if (error) throw error;
  return mapTaskFromDb(data);
}

export async function updateTaskDb(id, task) {
  const row = mapTaskToDb(task);
  row.updated_at = new Date().toISOString();
  const { error } = await supabase
    .from("tasks")
    .update(row)
    .eq("id", id);
  if (error) throw error;
}

export async function deleteTaskDb(id) {
  const { error } = await supabase.from("tasks").delete().eq("id", id);
  if (error) throw error;
}

// ── Merchants ──────────────────────────────────────────────────────────────

export async function fetchMerchants() {
  const { data, error } = await supabase
    .from("merchants")
    .select("*")
    .order("created_at");
  if (error) throw error;
  return data; // { id, name, phase }
}

export async function addMerchant(name) {
  const { data, error } = await supabase
    .from("merchants")
    .insert({ name })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateMerchantPhase(id, phase) {
  const { error } = await supabase.from("merchants").update({ phase }).eq("id", id);
  if (error) throw error;
}

export async function deleteMerchant(id) {
  const { error } = await supabase.from("merchants").delete().eq("id", id);
  if (error) throw error;
}

// ── DSM Entries ────────────────────────────────────────────────────────────

export async function fetchDsmEntries(dateFrom, dateTo) {
  let q = supabase.from("dsm_entries").select("*");
  if (dateFrom) q = q.gte("entry_date", dateFrom);
  if (dateTo) q = q.lte("entry_date", dateTo);
  q = q.order("entry_date", { ascending: false });
  const { data, error } = await q;
  if (error) throw error;
  return data.map((r) => ({
    id: r.id,
    merchantId: r.merchant_id,
    entryDate: r.entry_date,
    notes: r.notes || "",
    createdBy: r.created_by,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }));
}

export async function upsertDsmEntry({ merchantId, entryDate, notes, createdBy }) {
  const { data, error } = await supabase
    .from("dsm_entries")
    .upsert(
      {
        merchant_id: merchantId,
        entry_date: entryDate,
        notes: notes || "",
        created_by: createdBy,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "merchant_id,entry_date" }
    )
    .select()
    .single();
  if (error) throw error;
  return {
    id: data.id,
    merchantId: data.merchant_id,
    entryDate: data.entry_date,
    notes: data.notes || "",
    createdBy: data.created_by,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

export async function bulkUpsertDsmEntries(entries) {
  const rows = entries.map((e) => ({
    merchant_id: e.merchantId,
    entry_date: e.entryDate,
    notes: e.notes || "",
    created_by: e.createdBy,
    updated_at: new Date().toISOString(),
  }));
  const { error } = await supabase
    .from("dsm_entries")
    .upsert(rows, { onConflict: "merchant_id,entry_date" });
  if (error) throw error;
}

export async function deleteDsmEntry(id) {
  const { error } = await supabase.from("dsm_entries").delete().eq("id", id);
  if (error) throw error;
}

// ── Notifications ─────────────────────────────────────────────────────────

export async function fetchNotifications(userEmail) {
  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_email", userEmail)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;
  return data.map((r) => ({
    id: r.id,
    userEmail: r.user_email,
    type: r.type,
    title: r.title,
    message: r.message,
    metadata: r.metadata || {},
    isRead: r.is_read,
    createdBy: r.created_by,
    createdAt: r.created_at,
  }));
}

export async function createNotification({ userEmail, type, title, message, metadata, createdBy }) {
  const { error } = await supabase
    .from("notifications")
    .insert({
      user_email: userEmail,
      type,
      title: title || "",
      message: message || "",
      metadata: metadata || {},
      created_by: createdBy,
    });
  if (error) throw error;
}

export async function createNotifications(entries) {
  if (!entries.length) return;
  const rows = entries.map((e) => ({
    user_email: e.userEmail,
    type: e.type,
    title: e.title || "",
    message: e.message || "",
    metadata: e.metadata || {},
    created_by: e.createdBy,
  }));
  const { error } = await supabase.from("notifications").insert(rows);
  if (error) throw error;
}

export async function markNotificationRead(id) {
  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("id", id);
  if (error) throw error;
}

export async function markAllNotificationsRead(userEmail) {
  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("user_email", userEmail)
    .eq("is_read", false);
  if (error) throw error;
}

// ── Task History ────────────────────────────────────────────────────────────

export async function addTaskHistory(entries) {
  if (!entries.length) return;
  const { error } = await supabase.from("task_history").insert(entries);
  if (error) throw error;
}

export async function fetchTaskHistory(taskId) {
  const { data, error } = await supabase
    .from("task_history")
    .select("*")
    .eq("task_id", taskId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

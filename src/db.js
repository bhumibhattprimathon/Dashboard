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

// ── Checklist Templates ───────────────────────────────────────────────────

export async function fetchChecklistTemplates() {
  const { data, error } = await supabase
    .from("checklist_templates")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");
  if (error) throw error;
  return data.map((r) => ({
    id: r.id, sNo: r.s_no, category: r.category, task: r.task,
    type: r.type, defaultOwner: r.default_owner,
    remarksDefine: r.remarks_define || "", priority: r.priority,
    applicableTo: r.applicable_to, toolsUrl: r.tools_url || "",
    estimatedTime: r.estimated_time || "", sortOrder: r.sort_order,
    isActive: r.is_active,
  }));
}

export async function addChecklistTemplate(t) {
  const { data, error } = await supabase
    .from("checklist_templates")
    .insert({
      s_no: t.sNo, category: t.category, task: t.task,
      type: t.type, default_owner: t.defaultOwner,
      remarks_define: t.remarksDefine || "", priority: t.priority,
      applicable_to: t.applicableTo || "Both",
      tools_url: t.toolsUrl || "", estimated_time: t.estimatedTime || "",
      sort_order: t.sortOrder || 0,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateChecklistTemplate(id, patch) {
  const row = {};
  if (patch.sNo !== undefined) row.s_no = patch.sNo;
  if (patch.category !== undefined) row.category = patch.category;
  if (patch.task !== undefined) row.task = patch.task;
  if (patch.type !== undefined) row.type = patch.type;
  if (patch.defaultOwner !== undefined) row.default_owner = patch.defaultOwner;
  if (patch.remarksDefine !== undefined) row.remarks_define = patch.remarksDefine;
  if (patch.priority !== undefined) row.priority = patch.priority;
  if (patch.applicableTo !== undefined) row.applicable_to = patch.applicableTo;
  if (patch.toolsUrl !== undefined) row.tools_url = patch.toolsUrl;
  if (patch.estimatedTime !== undefined) row.estimated_time = patch.estimatedTime;
  if (patch.sortOrder !== undefined) row.sort_order = patch.sortOrder;
  if (patch.isActive !== undefined) row.is_active = patch.isActive;
  const { error } = await supabase.from("checklist_templates").update(row).eq("id", id);
  if (error) throw error;
}

export async function deleteChecklistTemplate(id) {
  const { error } = await supabase.from("checklist_templates").delete().eq("id", id);
  if (error) throw error;
}

// ── Checklist Runs ────────────────────────────────────────────────────────

export async function fetchChecklistRuns(merchantId) {
  let q = supabase.from("checklist_runs").select("*");
  if (merchantId) q = q.eq("merchant_id", merchantId);
  q = q.order("created_at", { ascending: false });
  const { data, error } = await q;
  if (error) throw error;
  return data.map((r) => ({
    id: r.id, merchantId: r.merchant_id, runLabel: r.run_label,
    createdBy: r.created_by, status: r.status,
    createdAt: r.created_at, completedAt: r.completed_at, notes: r.notes || "",
  }));
}

export async function createChecklistRun({ merchantId, runLabel, createdBy }) {
  const { data, error } = await supabase
    .from("checklist_runs")
    .insert({ merchant_id: merchantId, run_label: runLabel, created_by: createdBy })
    .select()
    .single();
  if (error) throw error;
  return {
    id: data.id, merchantId: data.merchant_id, runLabel: data.run_label,
    createdBy: data.created_by, status: data.status,
    createdAt: data.created_at, completedAt: data.completed_at, notes: data.notes || "",
  };
}

export async function updateChecklistRun(id, patch) {
  const row = {};
  if (patch.status !== undefined) row.status = patch.status;
  if (patch.notes !== undefined) row.notes = patch.notes;
  if (patch.status === "completed") row.completed_at = new Date().toISOString();
  const { error } = await supabase.from("checklist_runs").update(row).eq("id", id);
  if (error) throw error;
}

export async function deleteChecklistRun(id) {
  const { error } = await supabase.from("checklist_runs").delete().eq("id", id);
  if (error) throw error;
}

// ── Checklist Items ───────────────────────────────────────────────────────

export async function fetchChecklistItems(runId) {
  const { data, error } = await supabase
    .from("checklist_items")
    .select("*")
    .eq("run_id", runId)
    .order("sort_order");
  if (error) throw error;
  return data.map((r) => ({
    id: r.id, runId: r.run_id, templateId: r.template_id,
    sNo: r.s_no, category: r.category, task: r.task,
    owner: r.owner || "QA", assignee: r.assignee || "",
    status: r.status, remarksQa: r.remarks_qa || "",
    remarksDefine: r.remarks_define || "", priority: r.priority,
    applicableTo: r.applicable_to || "Both",
    toolsUrl: r.tools_url || "", estimatedTime: r.estimated_time || "",
    liveType: r.live_type || "after_live",
    sortOrder: r.sort_order, updatedAt: r.updated_at, updatedBy: r.updated_by || "",
  }));
}

export async function createChecklistItemsFromTemplates(runId, templates) {
  const rows = [];
  templates.forEach((t) => {
    const base = {
      run_id: runId, template_id: t.id,
      s_no: t.sNo, category: t.category, task: t.task,
      owner: t.defaultOwner || "QA", status: "pending",
      remarks_define: t.remarksDefine || "",
      priority: t.priority, applicable_to: t.applicableTo || "Both",
      tools_url: t.toolsUrl || "", estimated_time: t.estimatedTime || "",
      sort_order: t.sortOrder,
    };
    if (t.type === "both") {
      rows.push({ ...base, live_type: "before_live" });
      rows.push({ ...base, live_type: "after_live" });
    } else {
      rows.push({ ...base, live_type: t.type });
    }
  });
  const { error } = await supabase.from("checklist_items").insert(rows);
  if (error) throw error;
}

export async function updateChecklistItem(id, patch) {
  const row = { updated_at: new Date().toISOString() };
  if (patch.status !== undefined) row.status = patch.status;
  if (patch.remarksQa !== undefined) row.remarks_qa = patch.remarksQa;
  if (patch.owner !== undefined) row.owner = patch.owner;
  if (patch.assignee !== undefined) row.assignee = patch.assignee;
  if (patch.updatedBy !== undefined) row.updated_by = patch.updatedBy;
  const { error } = await supabase.from("checklist_items").update(row).eq("id", id);
  if (error) throw error;
}

export async function bulkUpdateChecklistItems(ids, patch) {
  const row = { updated_at: new Date().toISOString() };
  if (patch.status !== undefined) row.status = patch.status;
  if (patch.remarksQa !== undefined) row.remarks_qa = patch.remarksQa;
  if (patch.updatedBy !== undefined) row.updated_by = patch.updatedBy;
  const { error } = await supabase.from("checklist_items").update(row).in("id", ids);
  if (error) throw error;
}

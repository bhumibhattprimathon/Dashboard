// Single source of truth for status → color mapping
// Used by: StatusPill, TaskCard, TaskTable, TaskBoard, Analytics, etc.

export const STATUS_COLORS = {
  "Not Received In QA": { bg: "#F3F4F6", fg: "#374151", dot: "#9CA3AF", border: "#D1D5DB" },
  "To Do":              { bg: "#F3F4F6", fg: "#374151", dot: "#9CA3AF", border: "#D1D5DB" },
  "In Progress":        { bg: "#EFF6FF", fg: "#1E40AF", dot: "#3B82F6", border: "#93C5FD" },
  "In QA":              { bg: "#EFF6FF", fg: "#1E40AF", dot: "#3B82F6", border: "#93C5FD" },
  "Blocked":            { bg: "#FEF2F2", fg: "#991B1B", dot: "#EF4444", border: "#FCA5A5" },
  "On Hold":            { bg: "#FFFBEB", fg: "#92400E", dot: "#F59E0B", border: "#FCD34D" },
  "QA Sign Off":        { bg: "#F5F3FF", fg: "#5B21B6", dot: "#8B5CF6", border: "#C4B5FD" },
  "Signed Off":         { bg: "#ECFDF5", fg: "#065F46", dot: "#10B981", border: "#6EE7B7" },
  "Done":               { bg: "#ECFDF5", fg: "#065F46", dot: "#10B981", border: "#6EE7B7" },
  "Reopened":           { bg: "#FFF7ED", fg: "#9A3412", dot: "#F97316", border: "#FDBA74" },
  "Dev Pending":        { bg: "#FEF9C3", fg: "#854D0E", dot: "#EAB308", border: "#FDE047" },
  "Issue Raised":       { bg: "#FEF9C3", fg: "#854D0E", dot: "#EAB308", border: "#FDE047" },
  "QA Not Required":    { bg: "#F3F4F6", fg: "#6B7280", dot: "#9CA3AF", border: "#D1D5DB" },
};

const DEFAULT_COLOR = { bg: "#F3F4F6", fg: "#374151", dot: "#9CA3AF", border: "#D1D5DB" };

export function getStatusColor(status) {
  return STATUS_COLORS[status] || DEFAULT_COLOR;
}

export const CATEGORY_COLORS = {
  MOB:                { bg: "#DBEAFE", fg: "#1E40AF" },
  "OS FE Apps":       { bg: "#F3E8FF", fg: "#6B21A8" },
  "Backend Tasks":    { bg: "#FEF3C7", fg: "#92400E" },
  "Merchant Service": { bg: "#D1FAE5", fg: "#065F46" },
};

const DEFAULT_CATEGORY = { bg: "#F3F4F6", fg: "#374151" };

export function getCategoryColor(category) {
  return CATEGORY_COLORS[category] || DEFAULT_CATEGORY;
}

// Terminal statuses (task is "done")
export const TERMINAL_STATUSES = ["Done", "Signed Off", "QA Not Required"];

// Active statuses (task needs attention)
export const BLOCKED_STATUSES = ["Blocked"];

export function isTerminal(status) {
  return TERMINAL_STATUSES.includes(status);
}

export function isBlocked(status) {
  return BLOCKED_STATUSES.includes(status);
}

export function isActive(status) {
  return !isTerminal(status) && !isBlocked(status);
}

// Extract Jira key from URL or plain text
export function extractJiraKey(jira) {
  if (!jira) return null;
  const trimmed = jira.trim();
  if (!trimmed) return null;
  const urlMatch = trimmed.match(/\/browse\/([A-Z][A-Z0-9]+-\d+)/i);
  if (urlMatch) return urlMatch[1].toUpperCase();
  const keyMatch = trimmed.match(/^([A-Z][A-Z0-9]+-\d+)/i);
  if (keyMatch) return keyMatch[1].toUpperCase();
  return null;
}

export function getJiraUrl(jira) {
  if (!jira) return null;
  const trimmed = jira.trim();
  if (trimmed.startsWith("http")) return trimmed.split(",")[0].trim();
  const key = extractJiraKey(trimmed);
  if (key) return `https://prima.atlassian.net/browse/${key}`;
  return null;
}

// Relative time display
export function timeAgo(iso) {
  if (!iso) return "";
  const ms = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(ms / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

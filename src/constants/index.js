export const STALE_DAYS = 2;
export const UPCOMING_DAYS = 3;

export const PRIORITY = {
  low:    { label: "Low",    bg: "#ECFDF5", fg: "#065F46", dot: "#10B981" },
  medium: { label: "Med",    bg: "#FEF3C7", fg: "#92400E", dot: "#F59E0B" },
  high:   { label: "High",   bg: "#FEE2E2", fg: "#991B1B", dot: "#EF4444" },
};

export const CLARITY = {
  low:    { label: "Low",    bg: "#FEF2F2", fg: "#991B1B" },
  medium: { label: "Medium", bg: "#FEFCE8", fg: "#854D0E" },
  high:   { label: "High",   bg: "#F0FDF4", fg: "#166534" },
};

export const MERCHANT_PHASES = ["Discovery", "Development", "QA", "UAT", "Staging", "Live", "Maintenance"];

export const PHASE_COLORS = {
  Discovery:   { bg: "#F3E8FF", fg: "#6B21A8" },
  Development: { bg: "#DBEAFE", fg: "#1E40AF" },
  QA:          { bg: "#FEF3C7", fg: "#92400E" },
  UAT:         { bg: "#FED7AA", fg: "#9A3412" },
  Staging:     { bg: "#E0F2FE", fg: "#0C4A6E" },
  Live:        { bg: "#D1FAE5", fg: "#065F46" },
  Maintenance: { bg: "#F3F4F6", fg: "#374151" },
};

export const FIELD_LABELS = {
  statusId: "Status",
  pod: "Pod",
  owners: "Owners",
  jira: "Jira",
  priority: "Priority",
  eta: "ETA",
  efforts: "Efforts",
  developer: "Developer",
  clarity: "Clarity",
  remarks: "Remarks",
};

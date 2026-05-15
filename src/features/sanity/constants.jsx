import React from "react";

export const SANITY_CATEGORIES = [
  "USER EXPERIENCE", "ANALYTICS & EVENTS", "PIXELS & TRACKING",
  "ROUTER & TRAFFIC ALLOCATION", "URL & REDIRECT HANDLING", "UTM & ATTRIBUTION",
  "INFRASTRUCTURE & DEVOPS", "SEO & CONTENT", "GK CHECKOUT", "3RD PARTY INTEGRATIONS",
];

export const CATEGORY_COLORS = {
  "USER EXPERIENCE":             { bg: "#DBEAFE", fg: "#1E40AF", icon: "👤" },
  "ANALYTICS & EVENTS":          { bg: "#FEF3C7", fg: "#92400E", icon: "📊" },
  "PIXELS & TRACKING":           { bg: "#EDE9FE", fg: "#5B21B6", icon: "🎯" },
  "ROUTER & TRAFFIC ALLOCATION": { bg: "#FED7AA", fg: "#9A3412", icon: "🔀" },
  "URL & REDIRECT HANDLING":     { bg: "#E0F2FE", fg: "#0C4A6E", icon: "🔗" },
  "UTM & ATTRIBUTION":           { bg: "#F3E8FF", fg: "#6B21A8", icon: "🏷️" },
  "INFRASTRUCTURE & DEVOPS":     { bg: "#F3F4F6", fg: "#374151", icon: "⚙️" },
  "SEO & CONTENT":               { bg: "#D1FAE5", fg: "#065F46", icon: "🔍" },
  "GK CHECKOUT":                 { bg: "#FCE7F3", fg: "#9D174D", icon: "💳" },
  "3RD PARTY INTEGRATIONS":      { bg: "#FEF9C3", fg: "#854D0E", icon: "🔌" },
};

export const PRIORITY_COLORS = { P0: { bg: "#FEE2E2", fg: "#991B1B" }, P1: { bg: "#FEF3C7", fg: "#92400E" }, P2: { bg: "#F3F4F6", fg: "#6B7280" } };
export const STATUS_LABELS = { pending: "Pending", pass: "Pass", fail: "Fail", blocked: "Blocked", na: "N/A" };
export const STATUS_COLORS = {
  pending: { bg: "#F3F4F6", fg: "#6B7280" }, pass: { bg: "#D1FAE5", fg: "#065F46" },
  fail: { bg: "#FEE2E2", fg: "#991B1B" }, blocked: { bg: "#FEF3C7", fg: "#92400E" }, na: { bg: "#F3F4F6", fg: "#9CA3AF" },
};

export const JIRA_REGEX = /\b([A-Z][A-Z0-9]+-\d+)\b/g;
export const JIRA_BASE = "https://prima.atlassian.net/browse/";

export const linkifyJira = (text) => {
  if (!text) return null;
  const parts = [];
  let last = 0;
  let m;
  const re = new RegExp(JIRA_REGEX.source, "g");
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    parts.push(<a key={m.index} href={`${JIRA_BASE}${m[1]}`} target="_blank" rel="noopener noreferrer" className="underline font-medium" style={{ color: "var(--accent)" }}>{m[1]}</a>);
    last = re.lastIndex;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts.length ? parts : text;
};

export const parseMinutes = (s) => { if (!s) return 0; const m = s.match(/(\d+)/); return m ? parseInt(m[1], 0) : 0; };

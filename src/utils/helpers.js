import { STALE_DAYS, UPCOMING_DAYS } from "../constants";

export const initialsOf = (name = "") =>
  name.trim().split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase();

export const colorFromString = (s) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  const palette = [
    ["#EEF2FF", "#3730A3"], ["#FEF3C7", "#92400E"], ["#ECFDF5", "#065F46"],
    ["#FCE7F3", "#9D174D"], ["#E0F2FE", "#0C4A6E"], ["#F3E8FF", "#6B21A8"],
    ["#FFE4E6", "#9F1239"], ["#FEF2F2", "#7C2D12"],
  ];
  return palette[Math.abs(h) % palette.length];
};

export const fmtDate = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

export const fmtRelative = (iso) => {
  if (!iso) return "—";
  const diff = (Date.now() - new Date(iso).getTime()) / (1000 * 60 * 60);
  if (diff < 1) return "just now";
  if (diff < 24) return `${Math.floor(diff)}h ago`;
  const d = Math.floor(diff / 24);
  if (d === 1) return "yesterday";
  if (d < 7) return `${d}d ago`;
  return fmtDate(iso);
};

export const isStale = (task, statuses) => {
  const st = statuses.find((s) => s.id === task.statusId);
  if (st?.isDone) return false;
  const hours = (Date.now() - new Date(task.updatedAt).getTime()) / (1000 * 60 * 60);
  return hours > STALE_DAYS * 24;
};

export const isUpcoming = (task) => {
  if (!task.eta) return false;
  const days = (new Date(task.eta).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
  return days >= 0 && days <= UPCOMING_DAYS;
};

export const parseJiraId = (s) => {
  if (!s) return "";
  const m = String(s).match(/[A-Z]+-\d+/);
  return m ? m[0] : s;
};

export const jiraUrl = (id) => `https://prima.atlassian.net/browse/${id}`;

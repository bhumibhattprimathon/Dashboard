const _now = Date.now();
const daysAgo = (n) => new Date(_now - n * 24 * 60 * 60 * 1000).toISOString();

export const SEED_LEADS = [
  { email: "priya.lead@company.com", name: "Priya" },
  { email: "naman.lead@company.com", name: "Naman" },
];

export const SEED_MEMBERS = [
  { email: "shahik@company.com", name: "Shahik" },
  { email: "umang@company.com", name: "Umang" },
  { email: "ujjwal@company.com", name: "Ujjwal" },
  { email: "bhumi@company.com", name: "Bhumi" },
  { email: "vaibhav@company.com", name: "Vaibhav" },
  { email: "nikhil@company.com", name: "Nikhil" },
];

export const SEED_PODS = [
  "FE core & editor",
  "Merchant Onboarding",
  "BE - Core & editor",
  "App ecosystem",
  "Merchant Service",
];

export const SEED_STATUSES = [
  { id: "st1", name: "Testing not started", bg: "#FEF3C7", fg: "#92400E", isDone: false },
  { id: "st2", name: "In progress R1",      bg: "#DBEAFE", fg: "#1E40AF", isDone: false },
  { id: "st3", name: "In progress R2",      bg: "#EDE9FE", fg: "#5B21B6", isDone: false },
  { id: "st4", name: "QA Sign off",         bg: "#F5D0FE", fg: "#86198F", isDone: false },
  { id: "st5", name: "Prod Sanity",         bg: "#FED7AA", fg: "#9A3412", isDone: false },
  { id: "st6", name: "Live",                bg: "#D1FAE5", fg: "#065F46", isDone: true  },
];

export const SEED_SPRINTS = [
  { id: "sp1", label: "27 Apr – 1 May",  startDate: "2026-04-27", endDate: "2026-05-01", active: true  },
  { id: "sp2", label: "20 Apr – 26 Apr", startDate: "2026-04-20", endDate: "2026-04-26", active: false },
];

export const SEED_TASKS = [
  {
    id: "t1", sprintId: "sp1", pod: "FE core & editor",
    owners: ["shahik@company.com"],
    jira: ["NSJ-1167"], efforts: "4 hrs",
    statusId: "st1",
    remarks: "Received testcases from @Lakshya Wadhwa. Will review today and prepare a query sheet for clarifications.",
    priority: "medium", eta: "2026-05-01", developer: "Sandeep", clarity: "medium",
    createdAt: daysAgo(2), updatedAt: daysAgo(0.4), createdBy: "priya.lead@company.com",
  },
  {
    id: "t2", sprintId: "sp1", pod: "Merchant Onboarding",
    owners: ["shahik@company.com", "umang@company.com"],
    jira: [], efforts: "—",
    statusId: "st4",
    remarks: "Meta Pixel OS App — Except initiate checkout, add payment info and purchase due to checkout issue in Momsco. Add to cart is not working. Page view and view content is working fine.\n\nTest on sandbox.",
    priority: "high", eta: "2026-04-30", developer: "Anuj Gautam", clarity: "high",
    createdAt: daysAgo(3), updatedAt: daysAgo(0.2), createdBy: "priya.lead@company.com",
  },
  {
    id: "t3", sprintId: "sp1", pod: "BE - Core & editor",
    owners: ["ujjwal@company.com"],
    jira: ["INFN-1593"], efforts: "6 hrs",
    statusId: "st2",
    remarks: "Not picked, shared the testcase sheet with developer (@Anuj Gautam) first to execute it before the QA cycle.\nReceived in QA.",
    priority: "medium", eta: "2026-04-30", developer: "Anuj Gautam", clarity: "low",
    createdAt: daysAgo(4), updatedAt: daysAgo(3.2), createdBy: "naman.lead@company.com",
  },
  {
    id: "t4", sprintId: "sp1", pod: "BE - Core & editor",
    owners: ["umang@company.com"],
    jira: ["INFN-1062"], efforts: "3 hrs",
    statusId: "st6",
    remarks: "Pushed live this morning. Monitoring for the next 24 hrs.",
    priority: "low", eta: "2026-04-29", developer: "Rohit", clarity: "high",
    createdAt: daysAgo(5), updatedAt: daysAgo(0.8), createdBy: "priya.lead@company.com",
  },
  {
    id: "t5", sprintId: "sp1", pod: "App ecosystem",
    owners: ["bhumi@company.com"],
    jira: ["NSJ-529"], efforts: "5 hrs",
    statusId: "st3",
    remarks: "FBT update.\nTotal — 21 cases\nReopened — 9\nQA Sign off — 8\nTBD — 4 (Naman/Priya comment needed)",
    priority: "high", eta: "2026-04-30", developer: "Karan", clarity: "medium",
    createdAt: daysAgo(3), updatedAt: daysAgo(0.1), createdBy: "priya.lead@company.com",
  },
  {
    id: "t6", sprintId: "sp1", pod: "FE core & editor",
    owners: ["vaibhav@company.com"],
    jira: ["NSJ-1170", "NSJ-1172"], efforts: "free text — half day",
    statusId: "st5",
    remarks: 'Signed off in QA env, will check on prod.\n"Visual Editor — Not Signed Off"\n@Sandeep Yadav fix this bugs on P\n— push to live\nPlixkids new UI sign off',
    priority: "high", eta: "2026-04-30", developer: "Sandeep", clarity: "medium",
    createdAt: daysAgo(2), updatedAt: daysAgo(0.6), createdBy: "naman.lead@company.com",
  },
  {
    id: "t7", sprintId: "sp1", pod: "Merchant Service",
    owners: ["nikhil@company.com"],
    jira: ["NSJ-1308", "NSJ-1309", "NSJ-1311", "NSJ-1312"], efforts: "8 hrs",
    statusId: "st6",
    remarks: "We are monitoring it.",
    priority: "medium", eta: "2026-04-29", developer: "Manish", clarity: "high",
    createdAt: daysAgo(4), updatedAt: daysAgo(0.5), createdBy: "priya.lead@company.com",
  },
  {
    id: "t8", sprintId: "sp1", pod: "App ecosystem",
    owners: ["bhumi@company.com"],
    jira: ["NSJ-602"], efforts: "—",
    statusId: "st1",
    remarks: "Waiting for build from dev.",
    priority: "low", eta: "2026-05-01", developer: "Karan", clarity: "low",
    createdAt: daysAgo(3), updatedAt: daysAgo(2.6), createdBy: "naman.lead@company.com",
  },
  {
    id: "t9", sprintId: "sp1", pod: "FE core & editor",
    owners: ["vaibhav@company.com", "shahik@company.com"],
    jira: ["NSJ-1180"], efforts: "5 story points",
    statusId: "st2",
    remarks: "Splitting test cases between us. Vaibhav — checkout flow, Shahik — UI states.",
    priority: "medium", eta: "2026-04-30", developer: "Sandeep", clarity: "high",
    createdAt: daysAgo(2), updatedAt: daysAgo(0.3), createdBy: "priya.lead@company.com",
  },
  {
    id: "t10", sprintId: "sp2", pod: "BE - Core & editor",
    owners: ["ujjwal@company.com"],
    jira: ["INFN-1610"], efforts: "4 hrs",
    statusId: "st6",
    remarks: "Closed last sprint, monitoring.",
    priority: "medium", eta: "2026-04-26", developer: "Rohit", clarity: "high",
    createdAt: daysAgo(9), updatedAt: daysAgo(4), createdBy: "priya.lead@company.com",
  },
  {
    id: "t11", sprintId: "sp1", pod: "Merchant Service",
    owners: ["nikhil@company.com"],
    jira: ["NSJ-1320"], efforts: "3 story points",
    statusId: "st3",
    remarks: "Round 2 in progress. 3 bugs filed, 1 critical.",
    priority: "high", eta: "2026-04-30", developer: "Manish", clarity: "medium",
    createdAt: daysAgo(2), updatedAt: daysAgo(0.7), createdBy: "naman.lead@company.com",
  },
  {
    id: "t12", sprintId: "sp2", pod: "BE - Core & editor",
    owners: ["umang@company.com"],
    jira: ["INFN-1620"], efforts: "2 hrs",
    statusId: "st6",
    remarks: "Live since last week.",
    priority: "low", eta: "2026-04-25", developer: "Rohit", clarity: "high",
    createdAt: daysAgo(10), updatedAt: daysAgo(5), createdBy: "priya.lead@company.com",
  },
  {
    id: "t13", sprintId: "sp2", pod: "App ecosystem",
    owners: ["bhumi@company.com"],
    jira: ["NSJ-540"], efforts: "5 hrs",
    statusId: "st4",
    remarks: "Sign-off pending one final review.",
    priority: "medium", eta: "2026-04-26", developer: "Karan", clarity: "high",
    createdAt: daysAgo(8), updatedAt: daysAgo(3), createdBy: "naman.lead@company.com",
  },
  {
    id: "t14", sprintId: "sp1", pod: "App ecosystem",
    owners: ["priya.lead@company.com"],
    jira: ["NSJ-1500"], efforts: "free text — depends on feedback",
    statusId: "st2",
    remarks: "Self-assigned. Walking through the new dashboard with the team.",
    priority: "medium", eta: "2026-05-01", developer: "Karan", clarity: "medium",
    createdAt: daysAgo(2), updatedAt: daysAgo(0.5), createdBy: "priya.lead@company.com",
  },
];

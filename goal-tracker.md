# Goal Tracker - Feature Specification

## Overview

A dedicated **Merchant Services Goal Tracker** section in the QA Dashboard that replaces the current Google Sheet-based tracking. The goal is to provide spreadsheet-level ease of editing with dashboard-level visualization and problem-solving capabilities.

## Current State (Google Sheet)

The existing Google Sheet ("Merchant & Service" tab) tracks:

| Column | Description | Examples |
|--------|-------------|----------|
| Category | Grouping of merchants | Merchant Onboarding |
| Merchant Name | Client/merchant being tracked | Aqualogica Live, Plixkids Live, Bblunt |
| Merchant Status | Overall merchant progress | Live - 50%, Live - 100% since 29 April, Delayed |
| Pending Items | Individual task descriptions | "Fe with RATIO dev sign off", "EKS move" |
| Owner | Person responsible | Naman Jain, Rohit Dubey, PRiya/Ram |
| Raised On | Date task was raised | 6 Apr, 27 Mar, 14 Apr |
| Complete ETA | Expected completion date | 7 May, 28 April |
| Task Status | Current status of the item | In progress, Delayed, Done, Blocked |
| Remarks | Detailed notes and context | Rich text notes with action items |

### Problems with Google Sheets
- No visualization (can't see overall status at a glance)
- No filtering (have to scroll through everything)
- No notifications (don't know when something changes)
- No accountability tracking (who changed what, when)
- Color coding is manual
- No summary/dashboard view
- Merged cells make it messy
- Hard to track trends over time

---

## Design Principles

1. **Editing must feel like a spreadsheet** - click a cell, type, done. No forms, no modals, no save buttons.
2. **Reading/analysis should be 10x better than Sheets** - charts, auto-coloring, overdue flags, filters.
3. **Zero learning curve** for stakeholders.
4. **Auto-save everything** - no save button needed.

---

## Data Model

```sql
-- Categories for grouping merchants
goal_categories (
  id uuid primary key,
  name text unique not null,          -- e.g. "Merchant Onboarding"
  sort_order int default 0,
  created_at timestamptz
)

-- Merchants being tracked
goal_merchants (
  id uuid primary key,
  category_id uuid references goal_categories(id),
  name text not null,                  -- e.g. "Aqualogica Live"
  status_text text default '',         -- e.g. "Live - 50%"
  sort_order int default 0,
  created_at timestamptz,
  updated_at timestamptz
)

-- Individual tracked items/tasks under each merchant
goal_items (
  id uuid primary key,
  merchant_id uuid references goal_merchants(id) on delete cascade,
  description text not null,           -- e.g. "Fe with RATIO dev sign off"
  owner text default '',               -- e.g. "Naman Jain"
  raised_on date,
  complete_eta date,
  task_status text check (task_status in ('In progress','Delayed','Done','Blocked','Pending')),
  remarks text default '',
  sort_order int default 0,
  created_by text,
  created_at timestamptz,
  updated_at timestamptz
)
```

---

## Feature Phases

### Phase 1 - Core (Build First)

#### 1.1 Live Dashboard Header - "The Glance View"
Summary cards at the top showing counts:
```
┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
│  12 Live │ │ 5 Delayed│ │ 3 Blocked│ │ 8 In Prog│
└──────────┘ └──────────┘ └──────────┘ └──────────┘
```

#### 1.2 Pie Chart
- Merchant status distribution (how many Live, Delayed, Blocked, In Progress)
- Task status distribution across all items

#### 1.3 Editable Table with Auto-Save
- Render data as an editable table (like Google Sheets)
- Click any cell -> it becomes editable instantly
- Tab to move to next cell
- Dropdown for status fields (In Progress / Delayed / Done / Blocked)
- Date picker for date fields
- Auto-save on blur (no save button)
- Status cell auto-colors based on value:
  - Green = Done
  - Red = Delayed
  - Yellow/Orange = In Progress
  - Red/Dark = Blocked
  - Gray = Pending

#### 1.4 Auto-Colored Statuses
- No manual cell coloring needed
- Status determines background color automatically

---

### Phase 2 - Smart Features

#### 2.1 Grouped by Merchant (Collapsible)
```
▼ Aqualogica Live          Live - 50%        3 items (1 delayed)
  ├─ Question Now - Prove router...   Naman    In Progress
  ├─ Goal 100%                        Rhythm   Delayed
  └─ EKS move                         PRiya    Done

▼ Plixkids Live            Live - 100%       3 items (all done)
  ├─ Task awaiting from Product...    Naman    In Progress
  └─ ...

► Bblunt                   Delayed           2 items (1 blocked)
```

#### 2.2 Overdue/Stale Auto-Detection
- Items where ETA has passed but status isn't Done -> flagged as **Overdue**
- Items marked Blocked for more than 3 days -> flagged as **Stale Blocked**
- Merchants with no updates in 7 days -> flagged as **Stale**
- "What Needs Attention" auto-list replaces mental scanning

#### 2.3 Click-to-Filter
- Click "Delayed" badge in header -> table shows only delayed items
- Click owner name -> shows only their items
- Click merchant -> shows only that merchant
- One click to clear all filters

#### 2.4 ETA Tracking with Visual Indicators
```
ETA: 7 May  (2 days away)   - yellow
ETA: 28 Apr (7 days overdue) - red
ETA: —      (no ETA set)     - gray
```

---

### Phase 3 - Advanced

#### 3.1 Owner Workload View
- "Naman Jain has 6 in-progress items, 2 are delayed"
- Bar chart showing items per owner
- Helps rebalance work without a meeting

#### 3.2 Weekly Changelog
- Auto-generated: "This week: 3 items moved to Done, 2 new delays, Bblunt still blocked"
- Potential Slack/email digest integration

#### 3.3 Standup Quick-Update Mode
- Shows only non-done items
- Simplified view: item name, owner, status dropdown, remarks
- Run through the list in 2 minutes during standup
- Like a checklist, not a spreadsheet

#### 3.4 Timeline/History per Merchant
- "Aqualogica was marked Live-50% on April 15, still at 50% after 20 days"
- Track how long items stay in each status

---

## Initial Data Migration

For the first time, stakeholders can:
1. Copy-paste data from Google Sheets (one-time CSV paste feature that auto-parses into rows)
2. Or manually enter through the dashboard UI (~10-15 min for 20-30 existing rows)

After migration, all updates happen exclusively in the dashboard.

---

## Priority Summary

| Phase | Feature | Why It Matters |
|-------|---------|---------------|
| **1** | Editable table + auto-save + status dropdowns | Matches Google Sheets ease |
| **1** | Pie chart (merchant statuses) + summary cards | Instant visibility |
| **1** | Color-coded statuses (automatic) | No manual cell coloring |
| **2** | Grouped by merchant (collapsible) | Clean hierarchy |
| **2** | Overdue/stale auto-detection | Solves "what needs attention" |
| **2** | Click-to-filter on any status/owner | Fast drill-down |
| **3** | Owner workload view | Rebalance work |
| **3** | Weekly changelog | Replace status meetings |
| **3** | Standup quick-update mode | 2-minute daily updates |

# Sanity Checklist - Implementation Plan (v3 — APPROVED)

## Overview

A new **"Sanity"** section in the dashboard for tracking pre/post go-live merchant sanity checks. Replaces the Google Sheet workflow with a structured, categorized checklist UI. Supports **158 checklist items** across **10 categories**, with run comparison, stakeholder report generation, and template management.

---

## Decisions (Confirmed)

| Question | Answer |
|----------|--------|
| Before/After categories | Same 10 categories for both |
| Data source | CSV with 158 items parsed and ready |
| Who creates runs | All members (admin + member) |
| Run history | Side-by-side comparison between runs |
| Notifications on fail | No |
| Template management | From dashboard UI (Settings) |
| Applicable To filter | Yes, visible in UI |

---

## V1 Features (Confirmed for Implementation)

| Feature | Status |
|---------|--------|
| Core checklist UI (categories, toggle, status, remarks) | V1 |
| Failed Summary Panel with Copy | V1 |
| **Generate Report** (stakeholder summary message) | V1 |
| Smart Bulk Actions (Mark N/A for category, reset) | V1 |
| Category-Level Quick Stats (mini donut on collapsed cards) | V1 |
| Estimated Time Tracker ("~45 min remaining") | V1 |
| Jira Auto-Link in remarks AND in report | V1 |
| Keyboard Navigation (P/F/N keys, arrows, Tab) | V1 |
| Progress Persistence (auto-save, resume, "last updated by") | V1 |
| Applicable To filter (Both / Shopify / Custom BE) | V1 |
| Run Comparison (side-by-side) | V1 |
| Template Management (Settings tab) | V1 |

### Deferred to V2

| Feature | Status |
|---------|--------|
| Merchant Type Auto-Filter (auto-hide by storefront type) | V2 |
| Run Health Scoring with trend line | V2 |
| Sanity Mode (one-item-at-a-time focused view) | V2 |

---

## Item Breakdown (from CSV)

### Categories & Item Counts

| # | Category | Before Live | After Live | Total |
|---|----------|-------------|------------|-------|
| 1 | USER EXPERIENCE | 11 | 28 | 39 |
| 2 | ANALYTICS & EVENTS | 20 | 19 | 39 |
| 3 | PIXELS & TRACKING | 17 | 18 | 35 |
| 4 | ROUTER & TRAFFIC ALLOCATION | 0 | 6 | 6 |
| 5 | URL & REDIRECT HANDLING | 0 | 7 | 7 |
| 6 | UTM & ATTRIBUTION | 0 | 7 | 7 |
| 7 | INFRASTRUCTURE & DEVOPS | 6 | 1 | 7 |
| 8 | SEO & CONTENT | 2 | 2 | 4 |
| 9 | GK CHECKOUT | 0 | 3 | 3 |
| 10 | 3RD PARTY INTEGRATIONS | 5 | 5 | 10 |
| | **Total** | **~61** | **~96** | **~157** |

### Owner Distribution

| Owner | Count |
|-------|-------|
| QA | ~130 |
| FE Tech Lead | ~8 |
| Product | ~10 |
| Unassigned | ~9 |

### Priority Distribution

| Priority | Count |
|----------|-------|
| P0 (Critical) | ~110 |
| P1 (Important) | ~40 |
| P2 (Nice to have) | ~2 |

### Additional Columns (preserved in data model)

- **Applicable To**: `"Both"`, `"Shopify"`, `"Custom BE"`
- **Tools to verify on**: Links to GA4, PostHog, Jira, verification tools
- **Estimated Time**: Per-item time estimate (e.g., "5 Min", "15 Min")

---

## Data Model

### New Tables

#### `checklist_templates`
Master list of all checklist points. Managed from Settings UI.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid (PK) | Auto-generated |
| s_no | integer | Serial number for ordering within category |
| category | text | e.g., `"USER EXPERIENCE"`, `"GK CHECKOUT"` |
| task | text | The checklist point description |
| type | text | `"before_live"`, `"after_live"`, or `"both"` |
| default_owner | text | `"QA"`, `"FE Tech Lead"`, `"Product"` |
| remarks_define | text | Pre-filled explanation of what this point means |
| priority | text | `"P0"`, `"P1"`, `"P2"` |
| applicable_to | text | `"Both"`, `"Shopify"`, `"Custom BE"` |
| tools_url | text | Link to verification tool (GA4, PostHog, etc.) |
| estimated_time | text | e.g., `"5 Min"`, `"15 Min"` |
| sort_order | integer | Global ordering |
| is_active | boolean | Soft delete (default true) |
| created_at | timestamptz | Auto |

#### `checklist_runs`
Each merchant sanity check creates a "run".

| Column | Type | Description |
|--------|------|-------------|
| id | uuid (PK) | Auto-generated |
| merchant_id | uuid (FK → merchants) | Which merchant |
| run_label | text | Auto-generated: `"BBlunt - After Live - 13 May 2026"` |
| type | text | `"before_live"` or `"after_live"` |
| created_by | text | Email of who initiated |
| status | text | `"in_progress"` or `"completed"` |
| created_at | timestamptz | Auto |
| completed_at | timestamptz | Nullable |
| notes | text | Optional run-level notes |

#### `checklist_items`
Individual item results for a run. Copied from templates when run starts.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid (PK) | Auto-generated |
| run_id | uuid (FK → checklist_runs, cascade) | Which run |
| template_id | uuid (FK → checklist_templates, set null) | Source template |
| s_no | integer | From template |
| category | text | From template |
| task | text | From template |
| owner | text | Editable: `"QA"`, `"FE Tech Lead"`, `"Product"` |
| assignee | text | Specific person name (optional) |
| status | text | `"pending"`, `"pass"`, `"fail"`, `"na"`, `"blocked"` |
| remarks_qa | text | QA's remarks (filled when pass/fail) |
| remarks_define | text | Pre-filled explanation (from template) |
| priority | text | `"P0"`, `"P1"`, `"P2"` |
| applicable_to | text | `"Both"`, `"Shopify"`, `"Custom BE"` |
| tools_url | text | Verification tool link |
| estimated_time | text | e.g., `"5 Min"` |
| sort_order | integer | Ordering |
| updated_at | timestamptz | Auto |
| updated_by | text | Who last changed it |

> **Note:** Added `"blocked"` status based on CSV data — many items were marked "Blocked" in real runs (e.g., PostHog unavailable). This is a distinct state from fail/pending.

---

## UI Design

### Navigation

- New **6th tab** in sidebar: **"Sanity"** (icon: `ShieldCheck`)
- Between "DSM" and "Settings"
- Badge showing active runs count

### Main Layout

```
┌─────────────────────────────────────────────────────────────┐
│  Sanity Checklist                                           │
│                                                             │
│  [Merchant ▼ BBlunt]  [Run ▼ 13 May 2026]  [+ New Run]     │
│  [Compare Runs]                                             │
│                                                             │
│  ┌─────────────────────────────────────────────┐            │
│  │  [ Before Go-Live ]  [ After Go-Live ]      │  ← toggle  │
│  └─────────────────────────────────────────────┘            │
│                                                             │
│  Applicable To: [All] [Both] [Shopify] [Custom BE] ← filter │
│                                                             │
│  ┌─ PROGRESS BAR ──────────────────────────────┐            │
│  │ ██████████████░░░░░░  89/96                 │            │
│  │ ✓ 78 Pass  ✗ 7 Fail  ⊘ 14 Blocked          │            │
│  │ — 4 N/A  ○ 3 Pending  ◇ 3 Unassigned       │            │
│  │ ~45 min remaining          [Generate Report] │            │
│  │ Last updated 2 min ago by Shahik             │            │
│  └─────────────────────────────────────────────┘            │
│                                                             │
│  ┌─ FAILED SUMMARY (7 items) ──────── [Copy] ────────┐     │
│  │  USER EXPERIENCE (3)                               │     │
│  │  ├ #70 Homepage matches www — "NSJ-1876"           │     │
│  │  ├ #63 Cart logics — "Coupons parity changes..."   │     │
│  │  └ #68 Admin updates — "Product 1-way sync on..."  │     │
│  │                                                    │     │
│  │  ANALYTICS & EVENTS (2)                            │     │
│  │  ├ #90 Session Metrics — "Not showing session..."  │     │
│  │  └ #99 add_payment_info — "checkout config..."     │     │
│  │                                                    │     │
│  │  UTM & ATTRIBUTION (2)                             │     │
│  │  ├ #145 gclid — "gclid not coming"                 │     │
│  │  └ #146 fbclid — ""                                │     │
│  └────────────────────────────────────────────────────┘     │
│                                                             │
│  ┌─ USER EXPERIENCE (28) ── 23✓ 3✗ 2— [🍩] ──── [▼] ─┐   │
│  │ # │ Task              │ Owner │ ✓✗⊘—│ Remarks │ ℹ │P│   │
│  │61 │ Order Placement... │ QA    │ [✓] │         │ ℹ️│P0│   │
│  │62 │ All Links work...  │ QA    │ [✓] │         │ ℹ️│P0│   │
│  │63 │ Cart logics        │ QA    │ [✗] │ Coupo.. │ ℹ️│P0│   │
│  │...                                                  │    │
│  │         [Mark All N/A] [Reset Category]             │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                             │
│  ┌─ ANALYTICS & EVENTS (19) ── 14✓ 2✗ 3— [🍩] ─ [▼] ─┐   │
│  │ ...                                                  │   │
│  └──────────────────────────────────────────────────────┘   │
│  ... (8 more category boxes)                                │
└─────────────────────────────────────────────────────────────┘
```

### Category Box (Collapsible Card)

**Header row:**
- Category icon (color-coded per category)
- Category name + item count
- Mini stats: `23✓ 3✗ 2—`
- **Mini donut chart** (green/red/amber/gray segments) — visible even when collapsed
- Collapse/expand chevron

**Table columns:**

| Column | Width | Behavior |
|--------|-------|----------|
| S.No | 50px | From template |
| Task | flex-1 | Task description, wraps on mobile |
| Owner | 90px | Dropdown: QA / FE Tech Lead / Product |
| Status | 140px | 4 toggle buttons: ✓ Pass / ✗ Fail / ⊘ Blocked / — N/A |
| Remarks (QA) | 180px | Textarea, auto-expands. Red border if fail + empty. Jira IDs auto-linked. |
| ℹ️ Info | 40px | Click → popover showing `remarks_define` + `tools_url` link |
| Priority | 60px | Chip: P0 (red) / P1 (amber) / P2 (gray) |

**Footer row (per category):**
- [Mark All N/A] [Reset Category] — bulk actions

### Status Toggle Behavior

- **Pending** (default): neutral row, no highlight
- **Pass ✓**: green button active, row gets subtle green-left-border
- **Fail ✗**: red button active, row highlighted light red, remarks field gets focus + red border if empty
- **Blocked ⊘**: amber/orange button active, row highlighted light amber
- **N/A —**: gray button active, row grayed out (opacity 50%)
- Click same status again → resets to pending

### Keyboard Navigation

When a row is focused:
- `P` → set Pass
- `F` → set Fail
- `B` → set Blocked
- `N` → set N/A
- `↑` / `↓` → move to prev/next row
- `Tab` → jump to remarks field
- `Escape` → blur/unfocus
- Visual indicator: focused row has a blue left-border highlight

---

## Generate Report (Stakeholder Summary)

**This is the key differentiator from the Google Sheet.** Clicking **[Generate Report]** produces a formatted summary message ready to share with stakeholders (Slack, email, etc.).

### Report Format

```
{Merchant} — {Before/After} Live Sanity Status ({DD Mon YYYY})
~{pass} Pass · {fail} Fail · ~{blocked} Blocked · {na} N/A · {pending} Pending
───────────────────────────────────────────────────

Pass — Core Flow Stable:

  Order placement flow (Land → PDP → Cart → Checkout → Thank You)
  Cart logic, Kwikpass login, cart/checkout calculation parity
  Admin updates reflecting on storefront (price, product details, orders)
  Homepage and PDP match the www version
  Navigation, Add to Cart, Cart updates
  Mobile navigation and mobile checkout
  Router script loads before content
  No redirect loops; CDN URLs working
  UTM parameters are preserved through the router and the full session


Fail:

  /blogs/ section returning 404 across all blog pages and articles — Known issue (removed on client request)
  Old/new customer details not visible in admin on order placement (NSJ-1806) — Known issue
  Bundle app, Moengage, and Cashkaro integrations not available — Known issue


Blocked:

  Performance Testing, Page Load Time, Core Web Vitals — PostHog integration unavailable
  All PostHog events (page_view, add_to_cart, begin_checkout, purchase, revenue) — events removed from site
  GA4 tracking ID and all Meta Pixel events (PageView, AddToCart, InitiateCheckout, Purchase, dedup) — events not available
```

### Report Generation Logic

1. **Header**: `{Merchant} — {type} Sanity Status ({date})`
2. **Stats line**: Count of each status
3. **Pass section** ("Pass — Core Flow Stable:"):
   - Groups passed items into **natural-language summary lines**
   - Combines related items (e.g., "Cart logic, Kwikpass login, cart/checkout calculation parity" = 3 items summarized)
   - Uses the task name, simplified for readability
4. **Fail section** ("Fail:"):
   - Each failed item on its own line
   - Task name + QA remarks (with Jira links preserved, e.g., `NSJ-1806`)
   - If remarks say "Known issue" → append that context
5. **Blocked section** ("Blocked:"):
   - Each blocked item with reason from remarks
   - Groups related blocked items (e.g., all PostHog events → one line)

### Report UI

```
┌─ Generated Report ─────────────────────────────────┐
│                                                     │
│  [Preview of formatted report text]                 │
│                                                     │
│  ┌─────────────────────────────────────────────┐    │
│  │ Weryze — After Live Sanity Status (08 May)  │    │
│  │ ~18 Pass · 5 Fail · ~14 Blocked · 3 N/A    │    │
│  │                                             │    │
│  │ Pass — Core Flow Stable:                    │    │
│  │                                             │    │
│  │   Order placement flow...                   │    │
│  │   Cart logic, Kwikpass login...             │    │
│  │   ...                                       │    │
│  │                                             │    │
│  │ Fail:                                       │    │
│  │                                             │    │
│  │   /blogs/ section returning 404...          │    │
│  │   ...                                       │    │
│  └─────────────────────────────────────────────┘    │
│                                                     │
│  [Copy to Clipboard]  [Close]                       │
└─────────────────────────────────────────────────────┘
```

- Opens as a modal/slide panel
- Editable text area (user can tweak before copying)
- Jira ticket IDs rendered as clickable links in preview, plain text in copy
- **[Copy to Clipboard]** copies the plain text version

---

## Failed Summary Panel

- Visible **only when ≥1 item failed OR blocked**
- Red-tinted collapsible card at top
- Groups by category → lists each failed/blocked item with task name + QA remarks
- Jira ticket IDs (e.g., `NSJ-1876`) auto-linked to `https://prima.atlassian.net/browse/NSJ-1876`
- **"Copy Summary"** → clipboard (failed items only, formatted text)

---

## Estimated Time Tracker

- Displayed in the progress bar area: **"~45 min remaining"**
- Calculates: sum of `estimated_time` for all items where `status = "pending"`
- Parses values like "5 Min", "10 Min", "15 Min" from templates
- Updates live as items get checked off
- If no estimated_time on an item, it's excluded from calculation (not assumed)

---

## Jira Auto-Link

Applies everywhere remarks are displayed:
- In the checklist table (remarks column)
- In the failed summary panel
- In the generated report (preview mode)

**Detection pattern:** `/[A-Z]+-\d+/g` (e.g., `NSJ-1876`, `NSJ-1806`, `NSJ-529`)
**Link format:** `https://prima.atlassian.net/browse/{ticket}`

In copy-to-clipboard output, Jira IDs remain as plain text (e.g., `NSJ-1876`).
In the UI, they render as clickable links.

---

## Run Comparison View

Accessed via **[Compare Runs]** button. Opens as a sub-view/modal.

```
┌─────────────────────────────────────────────────────────────┐
│  Compare Runs                                    [✕ Close]  │
│  [Run A ▼ 06 May 2026]     vs     [Run B ▼ 13 May 2026]    │
│                                                             │
│  ┌─ COMPARISON SUMMARY ───────────────────────────────────┐ │
│  │  Run A: 78✓ 12✗ 4— 2○    →    Run B: 85✓ 7✗ 4— 0○    │ │
│  │  Improvements: 8 items    Regressions: 3 items          │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  Filter: [All] [Improved ↑] [Regressed ↓] [Still Failing]  │
│                                                             │
│  │ #  │ Task               │ Run A  │ Run B  │ Change     │ │
│  │ 63 │ Cart logics        │ ✗ Fail │ ✗ Fail │ ⚠ Still    │ │
│  │ 70 │ Homepage matches   │ ✗ Fail │ ✓ Pass │ ↑ Fixed    │ │
│  │ 90 │ Session Metrics    │ ✓ Pass │ ✗ Fail │ ↓ Regress  │ │
│  │... │                    │        │        │            │ │
└─────────────────────────────────────────────────────────────┘
```

- **Improved (↑ green)**: Was fail/pending/blocked → now pass
- **Regressed (↓ red)**: Was pass → now fail/blocked
- **Still Failing (⚠ amber)**: Failed/blocked in both runs
- **Unchanged**: Same status — hidden by default, shown with "All" filter

---

## Progress Persistence & Auto-Save

- Every status change / remarks edit auto-saved with 800ms debounce (same as DSM)
- Per-row saving indicator: small "saving..." text
- Global indicator: **"Last updated 2 min ago by Shahik"** in progress bar
- `updated_by` field tracks who last touched each item
- No "Save" button — everything is live
- If you close browser and come back, exact state is preserved (DB-backed)

---

## Smart Bulk Actions

Per category footer:
- **[Mark All N/A]** — sets all items in this category to N/A status
- **[Reset Category]** — sets all items back to pending, clears remarks
- Confirmation dialog before executing

Global:
- **Applicable To** filter in header — hides items that don't match selected type
- Example: Select "Shopify" → only shows items where `applicable_to` is "Both" or "Shopify"

---

## Category Quick Stats (Mini Donut)

Each category card header shows a tiny donut/ring chart (~24px):
- **Green segment**: pass count
- **Red segment**: fail count
- **Amber segment**: blocked count
- **Gray segment**: pending + N/A count
- Visible even when category is collapsed
- Lets you scan all 10 categories at a glance to spot problem areas

---

## Template Management (Settings Tab)

New **"Checklist"** sub-tab in Settings alongside Members, Pods, Merchants, Statuses, Sprints.

```
┌─ Checklist Templates ──────────────────────────────────────┐
│  [+ Add Item]  [Import CSV]  [Export CSV]                  │
│                                                            │
│  Filter: [All Categories ▼]  [Before/After ▼]  [Search]   │
│                                                            │
│  │ # │ Category         │ Task            │ Type  │Owner│P │
│  │ 1 │ USER EXPERIENCE  │ All Links sh... │Before │ QA │P0│
│  │ 2 │ USER EXPERIENCE  │ Kwikpass Log... │Before │ QA │P0│
│  │...│                  │                 │       │    │  │
│                                                            │
│  Showing 158 items                                         │
└────────────────────────────────────────────────────────────┘
```

- Inline editing (click to edit any field)
- Add individual items with category/type/owner/priority
- Delete with confirmation
- **CSV import**: upload CSV → preview → confirm (same pattern as DSM import)
- **CSV export**: download current templates as CSV backup
- Editing templates does NOT affect existing runs (items are copied at run creation time)

---

## Implementation Steps (Ordered)

### Step 1: Database Schema & Seed Data
- Create 3 tables (`checklist_templates`, `checklist_runs`, `checklist_items`)
- RLS policies (anon full access, matching existing pattern)
- Parse CSV and seed all 158 items into `checklist_templates`
- SQL migration file: `sanity-checklist-schema.sql`

### Step 2: Database Functions (`src/db.js`)
- Template CRUD: `fetchChecklistTemplates`, `addChecklistTemplate`, `updateChecklistTemplate`, `deleteChecklistTemplate`
- Run management: `createChecklistRun`, `fetchChecklistRuns`, `updateChecklistRun`, `deleteChecklistRun`
- Item operations: `fetchChecklistItems`, `updateChecklistItem`, `bulkUpdateChecklistItems`

### Step 3: Core Sanity UI
- Add "Sanity" nav tab with `ShieldCheck` icon
- `SanityView` container with merchant/run selectors
- Before/After toggle
- Applicable To filter
- Progress bar with stats + estimated time remaining + last updated
- Category boxes (collapsible) with mini donut charts
- Checklist table with inline status toggles + remarks editing
- Info popover for `remarks_define` + `tools_url`
- Auto-save with 800ms debounce
- Keyboard navigation (P/F/B/N, arrows, Tab)

### Step 4: Failed Summary Panel
- Auto-aggregating failed + blocked items grouped by category
- Jira auto-link in remarks
- Copy to clipboard (formatted text)

### Step 5: Generate Report
- Modal with formatted stakeholder summary
- Pass/Fail/Blocked sections with intelligent grouping
- Jira links in preview, plain text in copy
- Editable before copying
- Copy to clipboard button

### Step 6: Run Comparison
- Compare Runs button → sub-view
- Side-by-side run selector (same merchant only)
- Diff table with improved/regressed/still-failing filters

### Step 7: Template Management (Settings)
- New "Checklist" tab in Settings
- Inline add/edit/delete templates
- CSV import with preview
- CSV export

### Step 8: Bulk Actions & Polish
- Mark All N/A / Reset Category per category
- Confirmation dialogs
- Mobile responsive card layout

---

## Mobile Design

- Category boxes stack vertically, full width
- Table switches to card layout (matches existing task card pattern)
- Each card: task name, status buttons (large tap targets), expandable remarks
- Mini donut still visible on collapsed category headers
- Bottom sheet for info/remarks_define popover
- Keyboard shortcuts disabled on mobile (touch-based interaction)

---

## Files to Modify/Create

| File | Changes |
|------|---------|
| `sanity-checklist-schema.sql` | **New** — 3 tables + RLS + seed data (158 items from CSV) |
| `src/db.js` | Add ~12 new functions for checklist CRUD |
| `qa-goal-tracker.jsx` | Add SanityView (~800-1000 lines), nav tab, settings sub-tab |
| `src/supabase.js` | No changes |

---

## Status: APPROVED — Ready to Implement

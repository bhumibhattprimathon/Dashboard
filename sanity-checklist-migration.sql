-- ============================================================================
-- MIGRATION: Fix Before/After to be per-item within a single run
-- Run this in Supabase SQL Editor AFTER the initial schema
-- ============================================================================

-- 1. Remove type constraint from checklist_runs (runs are no longer before/after specific)
ALTER TABLE checklist_runs DROP CONSTRAINT IF EXISTS checklist_runs_type_check;
ALTER TABLE checklist_runs ALTER COLUMN type DROP NOT NULL;
ALTER TABLE checklist_runs ALTER COLUMN type SET DEFAULT NULL;

-- 2. Add live_type column to checklist_items (each item knows if it's before or after)
ALTER TABLE checklist_items ADD COLUMN IF NOT EXISTS live_type text NOT NULL DEFAULT 'after_live' CHECK (live_type IN ('before_live', 'after_live'));

-- 3. Delete existing items so they can be re-created properly with live_type
-- (only needed if you already created runs — skip if no runs exist yet)
-- DELETE FROM checklist_items;
-- DELETE FROM checklist_runs;

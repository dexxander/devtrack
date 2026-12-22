-- ============================================================
-- DevTrack Database Migration
-- Change Request: CR-DT-001
-- Description: Add persistent favourite status to tasks
-- Author: Dexter Oliver Robilin
-- Baseline: v1.0
-- Target Release: v2.0
-- ============================================================

-- Add favourite status to the existing tasks table.
-- Existing tasks will receive false as their default value.
-- Existing task attributes and ownership remain unchanged.

ALTER TABLE public.tasks
ADD COLUMN IF NOT EXISTS is_favorite
BOOLEAN NOT NULL DEFAULT FALSE;
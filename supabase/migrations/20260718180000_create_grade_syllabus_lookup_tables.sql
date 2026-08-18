-- ============================================================
-- Migration: Create Grade and Syllabus lookup tables
-- Purpose: Provide dropdown data for Student Profile in Sales module
-- Date: 2026-07-18
-- ============================================================

-- ─────────────────────────────────────────────────────────────────────────────
-- TABLE: grade
-- Stores academic grade / year levels for student profiling
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS grade (
  grade_id      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  grade_name    TEXT NOT NULL,
  display_order INT NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- TABLE: syllabus
-- Stores academic curriculum / board types for student profiling
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS syllabus (
  syllabus_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  syllabus_name TEXT NOT NULL,
  display_order INT NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- SEED: Grade levels
-- ─────────────────────────────────────────────────────────────────────────────
INSERT INTO grade (grade_name, display_order) VALUES
  ('Kindergarten (KG)', 1),
  ('Grade 1', 2),
  ('Grade 2', 3),
  ('Grade 3', 4),
  ('Grade 4', 5),
  ('Grade 5', 6),
  ('Grade 6', 7),
  ('Grade 7', 8),
  ('Grade 8', 9),
  ('Grade 9', 10),
  ('Grade 10', 11),
  ('Grade 11 (Science)', 12),
  ('Grade 11 (Commerce)', 13),
  ('Grade 11 (Arts)', 14),
  ('Grade 12 (Science)', 15),
  ('Grade 12 (Commerce)', 16),
  ('Grade 12 (Arts)', 17),
  ('Foundation / Bridging', 18),
  ('University – Year 1', 19),
  ('University – Year 2', 20),
  ('University – Year 3', 21),
  ('University – Year 4', 22),
  ('Adult / Professional Learning', 23)
ON CONFLICT DO NOTHING;

-- ─────────────────────────────────────────────────────────────────────────────
-- SEED: Curriculum / Syllabus boards
-- ─────────────────────────────────────────────────────────────────────────────
INSERT INTO syllabus (syllabus_name, display_order) VALUES
  ('CBSE (India)', 1),
  ('ICSE / ISC (India)', 2),
  ('State Board (India)', 3),
  ('IB (International Baccalaureate)', 4),
  ('IGCSE / Cambridge (UK)', 5),
  ('A-Levels (UK)', 6),
  ('American Curriculum (US Common Core)', 7),
  ('Australian Curriculum', 8),
  ('British National Curriculum', 9),
  ('Canadian Curriculum', 10),
  ('MoE UAE Curriculum', 11),
  ('MOE Singapore Curriculum', 12),
  ('French Baccalaureate', 13),
  ('German Abitur', 14),
  ('Other / Custom Curriculum', 15)
ON CONFLICT DO NOTHING;

-- ─────────────────────────────────────────────────────────────────────────────
-- RLS: Enable row level security (read-only for authenticated users)
-- ─────────────────────────────────────────────────────────────────────────────
ALTER TABLE grade ENABLE ROW LEVEL SECURITY;
ALTER TABLE syllabus ENABLE ROW LEVEL SECURITY;

-- Allow all authenticated users to read grades and syllabuses (reference data)
CREATE POLICY "authenticated_read_grade"
  ON grade FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "authenticated_read_syllabus"
  ON syllabus FOR SELECT
  TO authenticated
  USING (true);

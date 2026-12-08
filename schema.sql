CREATE TABLE IF NOT EXISTS portal_state (
  id TEXT PRIMARY KEY,
  version INTEGER NOT NULL DEFAULT 1,
  weekly_plans_json TEXT NOT NULL DEFAULT '{}',
  boards_json TEXT NOT NULL DEFAULT '{}',
  assignments_json TEXT NOT NULL DEFAULT '[]',
  planbook_pdf_archive_json TEXT NOT NULL DEFAULT '{}',
  updated_at INTEGER NOT NULL
);

INSERT OR IGNORE INTO portal_state (
  id,
  version,
  weekly_plans_json,
  boards_json,
  assignments_json,
  planbook_pdf_archive_json,
  updated_at
) VALUES (
  'live_snapshot',
  1,
  '{}',
  '{}',
  '[]',
  '{}',
  0
);

CREATE TABLE IF NOT EXISTS science_games (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  grade_level TEXT NOT NULL DEFAULT 'All Grades',
  description TEXT NOT NULL DEFAULT '',
  code TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS data_wall_records (
  id TEXT PRIMARY KEY,
  grade_level TEXT NOT NULL DEFAULT '',
  last_name TEXT NOT NULL DEFAULT '',
  first_name TEXT NOT NULL DEFAULT '',
  student_id TEXT NOT NULL DEFAULT '',
  pma TEXT NOT NULL DEFAULT '',
  scores_json TEXT NOT NULL DEFAULT '[]',
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS data_wall_meta (
  id TEXT PRIMARY KEY,
  headers_json TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS uploaded_files (
  id TEXT PRIMARY KEY,
  file_name TEXT NOT NULL,
  file_type TEXT NOT NULL,
  r2_key TEXT NOT NULL,
  uploaded_at INTEGER NOT NULL
);

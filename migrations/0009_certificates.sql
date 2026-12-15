CREATE TABLE certificates (
  code TEXT PRIMARY KEY,
  exercise_id INTEGER NOT NULL,
  participant_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  percent REAL NOT NULL,
  issued_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (exercise_id, participant_id)
);

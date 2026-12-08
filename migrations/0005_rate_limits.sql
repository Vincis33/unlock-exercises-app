CREATE TABLE rate_limits (k TEXT NOT NULL, at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE INDEX idx_rate_limits ON rate_limits(k, at);

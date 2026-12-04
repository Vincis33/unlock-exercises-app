CREATE TABLE admin_users (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT UNIQUE NOT NULL, pw TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE admin_sessions (id_hash TEXT PRIMARY KEY, admin_id INTEGER NOT NULL, expires_at TEXT NOT NULL);
CREATE TABLE login_failures (email TEXT NOT NULL, at TEXT NOT NULL DEFAULT (datetime('now')));

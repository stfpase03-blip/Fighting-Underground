-- Separate private database. Do not initialize a paid plan. No external API or agent execution.
CREATE TABLE IF NOT EXISTS sessions (
  sid_hash TEXT PRIMARY KEY NOT NULL,
  expires INTEGER NOT NULL,
  csrf TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires);
CREATE TABLE IF NOT EXISTS workspace (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  revision INTEGER NOT NULL DEFAULT 0 CHECK (revision >= 0),
  payload TEXT
);
INSERT OR IGNORE INTO workspace (id, revision, payload) VALUES (1, 0, NULL);
CREATE TABLE IF NOT EXISTS submissions (
  id TEXT PRIMARY KEY NOT NULL,
  hash TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('uncertain','submitted')),
  comment_id INTEGER
);

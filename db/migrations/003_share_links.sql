ALTER TABLE profiles ADD COLUMN visibility TEXT NOT NULL DEFAULT 'public';

CREATE TABLE IF NOT EXISTS share_links (
  id             TEXT PRIMARY KEY,
  profile_id     TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  token          TEXT NOT NULL UNIQUE,
  label          TEXT NOT NULL DEFAULT '',
  created_at     TEXT NOT NULL,
  expires_at     TEXT NOT NULL,
  view_count     INTEGER NOT NULL DEFAULT 0,
  last_viewed_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_share_links_profile ON share_links(profile_id, expires_at);

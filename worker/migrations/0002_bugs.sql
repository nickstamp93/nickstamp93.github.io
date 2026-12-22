-- One row per bug a visitor leaves: which kind, and where it hit the web in thousandths. `key` is a random number the
-- page makes up for that one bug, so sending it twice cannot save it twice. Nothing about who left it.
-- `threads` came before this and is no longer read.
CREATE TABLE bugs (id INTEGER PRIMARY KEY AUTOINCREMENT, key TEXT NOT NULL UNIQUE, kind TEXT NOT NULL, x INTEGER NOT NULL, y INTEGER NOT NULL);

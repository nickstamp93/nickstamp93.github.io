-- One row per thread: where it starts and where it ends, in thousandths of the web. Nothing about who left it.
CREATE TABLE threads (id INTEGER PRIMARY KEY AUTOINCREMENT, x1 INTEGER NOT NULL, y1 INTEGER NOT NULL, x2 INTEGER NOT NULL, y2 INTEGER NOT NULL);
-- The last good figure from each product, refreshed by the cron trigger.
CREATE TABLE live (name TEXT PRIMARY KEY, value TEXT NOT NULL, at INTEGER NOT NULL);

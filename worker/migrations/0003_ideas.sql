-- One row per idea someone sends from "Got an idea?", with the email they gave for the answer. Never served back by the Worker.
-- `key` is a random number the page makes up for that one idea, so sending it twice cannot save it twice.
CREATE TABLE ideas (
  id INTEGER PRIMARY KEY AUTOINCREMENT, key TEXT NOT NULL UNIQUE, at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, lang TEXT NOT NULL,
  email TEXT NOT NULL, idea TEXT NOT NULL, who TEXT, stage TEXT, parts TEXT NOT NULL
);

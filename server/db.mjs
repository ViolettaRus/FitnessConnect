import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";

const filename = process.env.DB_PATH ?? "server/data/fitnessconnect.sqlite";
if (filename !== ":memory:") mkdirSync(dirname(filename), { recursive: true, mode: 0o700 });
export const db = new DatabaseSync(filename);
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, role TEXT NOT NULL,
    password TEXT NOT NULL, profile TEXT NOT NULL DEFAULT '{}'
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), expires INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS clients (
    id TEXT PRIMARY KEY, coach_id TEXT NOT NULL REFERENCES users(id),
    user_id TEXT UNIQUE REFERENCES users(id), invitation TEXT UNIQUE, details TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS plans (
    id TEXT PRIMARY KEY, coach_id TEXT NOT NULL REFERENCES users(id), details TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS assignments (
    id TEXT PRIMARY KEY, plan_id TEXT NOT NULL REFERENCES plans(id),
    client_id TEXT NOT NULL REFERENCES clients(id), start_date TEXT NOT NULL, end_date TEXT NOT NULL,
    created_at TEXT
  );
  CREATE TABLE IF NOT EXISTS conversations (
    id TEXT PRIMARY KEY, client_id TEXT NOT NULL REFERENCES clients(id), kind TEXT NOT NULL,
    sender TEXT NOT NULL, text TEXT NOT NULL, created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS records (
    user_id TEXT NOT NULL REFERENCES users(id), kind TEXT NOT NULL, id TEXT NOT NULL, details TEXT NOT NULL,
    PRIMARY KEY (user_id, kind, id)
  );
`);

if (!db.prepare("PRAGMA table_info(assignments)").all().some(({ name }) => name === "created_at")) {
  db.exec("ALTER TABLE assignments ADD COLUMN created_at TEXT");
}

export const get = (sql, ...args) => db.prepare(sql).get(...args);
export const all = (sql, ...args) => db.prepare(sql).all(...args);
export const run = (sql, ...args) => db.prepare(sql).run(...args);
export const unpack = ({ id, details }) => ({ ...JSON.parse(details), id });

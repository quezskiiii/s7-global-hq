import Database from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import fs from "fs";
import path from "path";
import * as schema from "./schema";
import { ensureSeeded } from "./bootstrap";

export type Db = BetterSQLite3Database<typeof schema>;

let cached: Db | null = null;

/**
 * Lazily opens the SQLite database and applies versioned migrations on
 * first use, so `next build` never needs a DB file to exist.
 */
export function getDb(): Db {
  if (cached) return cached;
  const raw = process.env.DATABASE_URL ?? "file:./data/maps.db";
  const file = raw.replace(/^file:/, "");
  const abs = path.isAbsolute(file) ? file : path.join(process.cwd(), file);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  const sqlite = new Database(abs);
  sqlite.pragma("journal_mode = WAL");
  const instance = drizzle(sqlite, { schema });
  migrate(instance, { migrationsFolder: path.join(process.cwd(), "drizzle") });
  ensureSeeded(instance);
  cached = instance;
  return instance;
}

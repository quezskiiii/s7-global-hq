import { createClient } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import fs from "fs";
import path from "path";
import * as schema from "./schema";
import { ensureSeeded } from "./bootstrap";

export type Db = LibSQLDatabase<typeof schema>;

let cached: Db | null = null;
let initPromise: Promise<Db> | null = null;

/**
 * Lazily opens the database and applies versioned migrations once.
 * Milestone 2: libSQL everywhere — a local file in dev
 * (DATABASE_URL=file:./data/maps.db) and Turso in production
 * (DATABASE_URL=libsql://… with TURSO_AUTH_TOKEN), so data persists
 * across serverless instances instead of living in an ephemeral /tmp.
 */
export async function getDb(): Promise<Db> {
  if (cached) return cached;
  if (!initPromise) {
    initPromise = (async () => {
      const url = process.env.DATABASE_URL ?? "file:./data/maps.db";
      if (url.startsWith("file:")) {
        const file = url.replace(/^file:/, "");
        const abs = path.isAbsolute(file)
          ? file
          : path.join(process.cwd(), file);
        fs.mkdirSync(path.dirname(abs), { recursive: true });
      }
      const client = createClient({
        url,
        authToken: process.env.TURSO_AUTH_TOKEN || undefined,
      });
      const instance = drizzle(client, { schema });
      await migrate(instance, {
        migrationsFolder: path.join(process.cwd(), "drizzle"),
      });
      await ensureSeeded(instance);
      cached = instance;
      return instance;
    })();
  }
  return initPromise;
}

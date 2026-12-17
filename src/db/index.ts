import "server-only";

import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

/**
 * Neon's HTTP driver in production (serverless-friendly); plain `pg` for a local
 * Postgres during development. Both expose the same Drizzle query API.
 */
function createDb() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set — see .env.example");
  if (url.includes("neon.tech")) return drizzleNeon(neon(url), { schema });
  return drizzlePg(new Pool({ connectionString: url, max: 5 }), { schema });
}

type Db = ReturnType<typeof createDb>;

const globalForDb = globalThis as unknown as { crowdGuessDb?: Db };

export const db: Db = globalForDb.crowdGuessDb ?? createDb();
if (process.env.NODE_ENV !== "production") globalForDb.crowdGuessDb = db;

/** DB client for CLI scripts (the app's `src/db` is `server-only`). */

import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "../src/db/schema";

config({ path: ".env.local" });

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set — see .env.example");

const pool = url.includes("neon.tech") ? null : new Pool({ connectionString: url });

export const db = pool ? drizzlePg(pool, { schema }) : drizzleNeon(neon(url), { schema });
export { schema };

export async function close(): Promise<void> {
  await pool?.end();
}

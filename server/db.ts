import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "../shared/schema.js";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
});

// A serverless host (Neon) drops idle connections; without this handler the
// resulting 'error' event is unhandled and crashes the whole function.
pool.on("error", (err) => {
  console.error("[db] idle pg client error:", err.message);
});

export const db = drizzle(pool, { schema });

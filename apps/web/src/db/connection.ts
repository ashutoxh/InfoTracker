import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

declare global {
  var __infotrackerPool: Pool | undefined;
}

export function getDatabase() {
  if (!process.env.DATABASE_URL) {
    return null;
  }

  const pool =
    global.__infotrackerPool ??
    new Pool({
      connectionString: process.env.DATABASE_URL,
    });

  if (!global.__infotrackerPool) {
    global.__infotrackerPool = pool;
  }

  return drizzle(pool);
}

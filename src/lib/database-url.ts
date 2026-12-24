import { config } from "dotenv";

/** Next.js loads .env.local itself; Prisma CLI and scripts need this. */
export function databaseUrl() {
  config({ path: ".env.local", quiet: true });
  return process.env.DATABASE_URL || "file:./dev.db";
}

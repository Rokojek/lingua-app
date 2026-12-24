import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@/generated/prisma/client";

/** The only place that knows which database engine we use. */
export function createPrisma(url: string) {
  return new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) });
}

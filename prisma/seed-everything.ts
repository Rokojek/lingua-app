import type { PrismaClient } from "@/generated/prisma/client";
import { seedContent } from "./seed-content";
import { seedDatabase } from "./seed-database";

/** All or nothing: if any content is wrong, the database stays as it was. */
export function seedEverything(db: PrismaClient, userId: string) {
  return db.$transaction(
    async (transaction) => {
      await seedDatabase(transaction, userId);
      await seedContent(transaction);
    },
    { timeout: 60_000 },
  );
}

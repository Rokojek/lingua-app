import { LOCAL_USER_ID } from "@/config/local-user";
import { createPrisma } from "@/lib/create-prisma";
import { databaseUrl } from "@/lib/database-url";
import { seedEverything } from "./seed-everything";

const db = createPrisma(databaseUrl());

seedEverything(db, LOCAL_USER_ID)
  .then(() => console.log("Database seeded."))
  .finally(() => db.$disconnect());

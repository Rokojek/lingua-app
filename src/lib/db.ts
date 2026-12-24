import { PrismaClient } from "@/generated/prisma/client";
import { createPrisma } from "./create-prisma";
import { databaseUrl } from "./database-url";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

// After a schema change the class is new and the old client must not be reused.
const cached = globalForPrisma.prisma;
export const db = cached instanceof PrismaClient ? cached : createPrisma(databaseUrl());

// Hot reload in development would otherwise open a new connection on every edit.
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;

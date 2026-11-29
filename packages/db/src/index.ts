import { config } from "dotenv";
import { resolve } from "node:path";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@prisma/client";

// The monorepo keeps a single .env at the repo root. Apps and scripts set this
// explicitly (Next config / dotenv-cli); this is a best-effort fallback.
config({ path: resolve(process.cwd(), "../../.env") });

// Neon (serverless, autoscaling Postgres): the app talks to the pooled
// DATABASE_URL through the @prisma/adapter-neon WebSocket driver. Schema
// migrations use the direct DATABASE_URL_UNPOOLED (see schema.prisma).
const adapter = new PrismaNeon({
  connectionString: process.env.DATABASE_URL,
});

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

// Re-export the generated client so apps can import types (Market, Category,
// Prisma) from a single package.
export * from "@prisma/client";
export { PrismaClient };
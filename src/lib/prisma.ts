import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

/**
 * Checks whether `DATABASE_URL` is present and no longer holds the
 * `[YOUR-PASSWORD]` placeholder before attempting Postgres queries.
 */
export function isPrismaConfigured(): boolean {
  const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";
  return Boolean(databaseUrl) && !databaseUrl.includes("[YOUR-PASSWORD]");
}

/**
 * Returns a shared `PrismaClient` instance to avoid exhausting Postgres
 * connection limits across Next.js hot reloads in development.
 */
export function getPrismaClient(): PrismaClient {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = new PrismaClient();
  }
  return globalForPrisma.prisma;
}

import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaModels?: string;
};

/**
 * Changes whenever `prisma generate` adds or removes a model or column, so a
 * client cached across dev hot reloads is replaced instead of missing them.
 */
const MODEL_FINGERPRINT = Object.keys(Prisma)
  .filter((key) => key.endsWith("ScalarFieldEnum"))
  .sort()
  .map((key) => {
    const fields = (Prisma as unknown as Record<string, Record<string, string>>)[key];
    return `${key}:${Object.keys(fields).join("|")}`;
  })
  .join(";");

function createClient() {
  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
  });
  return new PrismaClient({ adapter });
}

/** Singleton Prisma client (survives Next.js dev hot reloads). */
export const prisma =
  globalForPrisma.prisma && globalForPrisma.prismaModels === MODEL_FINGERPRINT
    ? globalForPrisma.prisma
    : createClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
  globalForPrisma.prismaModels = MODEL_FINGERPRINT;
}

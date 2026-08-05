import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

declare global {
  // Allow a cached prisma instance on `global` in dev for hot reloads
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

function createPrismaClient(): PrismaClient {
  const databaseUrl = process.env.DATABASE_URL ?? "";

  // Use direct @prisma/adapter-pg connection (default path).
  // Prisma Accelerate (prisma+postgres://) is handled at the platform level
  // via the connection string — the adapter-pg path works for both pooled
  // and direct postgres:// URLs.
  const pool = new Pool({ connectionString: databaseUrl });
  const adapter = new PrismaPg(pool);

  return new PrismaClient({ adapter });
}

const prisma: PrismaClient =
  process.env.NODE_ENV === "production"
    ? createPrismaClient()
    : (global.prisma ??= createPrismaClient());

export default prisma;

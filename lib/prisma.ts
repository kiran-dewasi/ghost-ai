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

  if (databaseUrl.startsWith("prisma+postgres://")) {
    // Use Prisma Accelerate — adapter provided via extension
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { PrismaClient: AccelerateClient } = require("@prisma/extension-accelerate");
    return new AccelerateClient({ datasourceUrl: databaseUrl }) as unknown as PrismaClient;
  }

  // Use direct @prisma/adapter-pg connection
  const pool = new Pool({ connectionString: databaseUrl });
  const adapter = new PrismaPg(pool);

  return new PrismaClient({ adapter });
}

const prisma: PrismaClient =
  process.env.NODE_ENV === "production"
    ? createPrismaClient()
    : (global.prisma ??= createPrismaClient());

export default prisma;

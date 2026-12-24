import { PrismaClient } from '@prisma/client';
import { env } from './env.js';

const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.__rvPrisma ||
  new PrismaClient({
    log: env.isProd ? ['error', 'warn'] : ['error', 'warn'],
  });

if (!env.isProd) {
  globalForPrisma.__rvPrisma = prisma;
}

export async function checkDatabaseHealth() {
  if (!env.databaseUrl) {
    return { configured: false, connected: false, schemaReady: false };
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    await prisma.user.findFirst({ select: { id: true } });
    return { configured: true, connected: true, schemaReady: true };
  } catch (err) {
    const schemaMissing = err?.code === 'P2021' || err?.code === 'P2022';
    return {
      configured: true,
      connected: schemaMissing,
      schemaReady: false,
    };
  }
}

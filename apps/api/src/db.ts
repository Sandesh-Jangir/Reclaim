import { PrismaClient } from '@prisma/client';
import { config } from './config.js';

/** Prisma client singleton for the whole API. */
export const prisma = new PrismaClient({
  datasources: { db: { url: config.databaseUrl } },
});

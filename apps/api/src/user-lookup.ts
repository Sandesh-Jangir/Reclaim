import { Prisma } from '@prisma/client';
import { prisma } from './db.js';
import { userInclude, type UserWithCounts } from './serialize.js';

/** Case-insensitive username lookup (SQLite has no portable CI collation via Prisma). */
export async function findUserByUsernameCI(username: string): Promise<UserWithCounts | null> {
  const rows = await prisma.$queryRaw<{ id: string }[]>(
    Prisma.sql`SELECT id FROM "User" WHERE LOWER(username) = LOWER(${username}) LIMIT 1`,
  );
  const row = rows[0];
  if (!row) return null;
  return prisma.user.findUnique({ where: { id: row.id }, include: userInclude });
}

/** Case-insensitive email existence check. */
export async function emailTaken(email: string): Promise<boolean> {
  const rows = await prisma.$queryRaw<{ id: string }[]>(
    Prisma.sql`SELECT id FROM "User" WHERE LOWER(email) = LOWER(${email}) LIMIT 1`,
  );
  return rows.length > 0;
}

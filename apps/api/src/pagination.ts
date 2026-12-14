import type { Prisma } from '@prisma/client';

/** Cursor = base64(`${createdAtISO}|${id}`). */
export interface CursorData {
  createdAt: Date;
  id: string;
}

export function encodeCursor(createdAt: Date, id: string): string {
  return Buffer.from(`${createdAt.toISOString()}|${id}`, 'utf8').toString('base64');
}

export function decodeCursor(cursor: string): CursorData | null {
  try {
    const raw = Buffer.from(cursor, 'base64').toString('utf8');
    const sep = raw.indexOf('|');
    if (sep <= 0) return null;
    const id = raw.slice(sep + 1);
    const createdAt = new Date(raw.slice(0, sep));
    if (!id || Number.isNaN(createdAt.getTime())) return null;
    return { createdAt, id };
  } catch {
    return null;
  }
}

/**
 * Keyset condition for "strictly after cursor" under orderBy createdAt desc, id desc:
 * (createdAt < d) OR (createdAt = d AND id < cursorId)
 */
export function cursorWhere(cursor: string | undefined): Prisma.PostWhereInput | undefined {
  if (!cursor) return undefined;
  const c = decodeCursor(cursor);
  if (!c) return undefined;
  return {
    OR: [{ createdAt: { lt: c.createdAt } }, { createdAt: c.createdAt, id: { lt: c.id } }],
  };
}

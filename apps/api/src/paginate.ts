import { PAGE_SIZE } from '@reclaim/shared';
import type { PaginatedPosts } from '@reclaim/shared';
import type { Prisma } from '@prisma/client';
import type { Request } from 'express';
import { prisma } from './db.js';
import { cursorWhere, encodeCursor } from './pagination.js';
import { postInclude, serializePosts } from './serialize.js';

/** Keyset-paginated post query: orderBy createdAt desc, id desc; take PAGE_SIZE + 1. */
export async function paginatedPosts(
  where: Prisma.PostWhereInput,
  cursor: string | undefined,
  viewerId: string | null,
): Promise<PaginatedPosts> {
  const cw = cursorWhere(cursor);
  const rows = await prisma.post.findMany({
    where: cw ? { AND: [where, cw] } : where,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: PAGE_SIZE + 1,
    include: postInclude,
  });
  const hasMore = rows.length > PAGE_SIZE;
  const items = rows.slice(0, PAGE_SIZE);
  const last = items[items.length - 1];
  const nextCursor = hasMore && last ? encodeCursor(last.createdAt, last.id) : null;
  return { items: await serializePosts(items, viewerId), nextCursor };
}

/** Extract ?cursor= from the request query. */
export function cursorOf(req: Request): string | undefined {
  const c = req.query.cursor;
  return typeof c === 'string' && c.length > 0 ? c : undefined;
}

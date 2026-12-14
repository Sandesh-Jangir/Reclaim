import { Router } from 'express';
import type { SearchResults } from '@reclaim/shared';
import { prisma } from '../db.js';
import { asyncHandler } from '../errors.js';
import { optionalAuth } from '../auth.js';
import { postInclude, serializePosts, serializeUsers, userInclude } from '../serialize.js';

const router = Router();

// GET /api/search?q= — up to 10 users (username/displayName contains q) + 20 newest posts.
// SQLite LIKE (used by Prisma `contains`) is case-insensitive for ASCII.
router.get(
  '/',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const viewerId = req.userId ?? null;
    if (!q) {
      const body: SearchResults = { users: [], posts: [] };
      res.json(body);
      return;
    }
    const users = await prisma.user.findMany({
      where: { OR: [{ username: { contains: q } }, { displayName: { contains: q } }] },
      include: userInclude,
      orderBy: { createdAt: 'desc' },
      take: 10,
    });
    const posts = await prisma.post.findMany({
      where: { content: { contains: q }, repostOfId: null },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: 20,
      include: postInclude,
    });
    const body: SearchResults = {
      users: await serializeUsers(users, viewerId),
      posts: await serializePosts(posts, viewerId),
    };
    res.json(body);
  }),
);

export default router;

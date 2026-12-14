import { Router } from 'express';
import type { UserProfile } from '@reclaim/shared';
import { prisma } from '../db.js';
import { ApiError, asyncHandler } from '../errors.js';
import { optionalAuth, requireAuth } from '../auth.js';
import { cursorOf, paginatedPosts } from '../paginate.js';
import { serializeUser } from '../serialize.js';
import { findUserByUsernameCI } from '../user-lookup.js';

const router = Router();

// GET /api/users/:username — profile + own posts (repost rows excluded), cursor-paginated.
router.get(
  '/:username',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const user = await findUserByUsernameCI(req.params.username);
    if (!user) throw new ApiError(404, 'User not found');
    const viewerId = req.userId ?? null;
    const page = await paginatedPosts(
      { authorId: user.id, repostOfId: null },
      cursorOf(req),
      viewerId,
    );
    const body: UserProfile = {
      user: await serializeUser(user, viewerId),
      posts: page.items,
      nextCursor: page.nextCursor,
    };
    res.json(body);
  }),
);

// POST /api/users/:username/follow — toggle follow.
router.post(
  '/:username/follow',
  requireAuth,
  asyncHandler(async (req, res) => {
    const target = await findUserByUsernameCI(req.params.username);
    if (!target) throw new ApiError(404, 'User not found');
    const me = req.userId!;
    if (target.id === me) throw new ApiError(400, 'You cannot follow yourself');
    const id = { followerId_followeeId: { followerId: me, followeeId: target.id } };
    const existing = await prisma.follow.findUnique({ where: id });
    let following: boolean;
    if (existing) {
      await prisma.follow.delete({ where: id });
      following = false;
    } else {
      await prisma.follow.create({ data: { followerId: me, followeeId: target.id } });
      following = true;
    }
    const followersCount = await prisma.follow.count({ where: { followeeId: target.id } });
    res.json({ following, followersCount });
  }),
);

export default router;

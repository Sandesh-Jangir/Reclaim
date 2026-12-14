import { Router } from 'express';
import type { Prisma } from '@prisma/client';
import type { UpdateMeBody } from '@reclaim/shared';
import { prisma } from '../db.js';
import { ApiError, asyncHandler } from '../errors.js';
import { requireAuth } from '../auth.js';
import { updateMeSchema, validateBody } from '../validate.js';
import { serializeUser, userInclude } from '../serialize.js';

const router = Router();

router.use(requireAuth);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.userId! }, include: userInclude });
    if (!user) throw new ApiError(401, 'User not found');
    res.json(await serializeUser(user, req.userId!));
  }),
);

router.patch(
  '/',
  validateBody(updateMeSchema),
  asyncHandler(async (req, res) => {
    const body = req.body as UpdateMeBody;
    const data: Prisma.UserUpdateInput = {};
    if (body.displayName !== undefined) data.displayName = body.displayName;
    if (body.bio !== undefined) data.bio = body.bio;
    if (body.avatarUrl !== undefined) data.avatarUrl = body.avatarUrl;
    const user = await prisma.user.update({ where: { id: req.userId! }, data, include: userInclude });
    res.json(await serializeUser(user, req.userId!));
  }),
);

export default router;

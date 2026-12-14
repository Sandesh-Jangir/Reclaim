import { Router } from 'express';
import type { Request } from 'express';
import { MAX_POST_LENGTH } from '@reclaim/shared';
import type { CreatePostBody } from '@reclaim/shared';
import { prisma } from '../db.js';
import { ApiError, asyncHandler } from '../errors.js';
import { optionalAuth, requireAuth } from '../auth.js';
import { createPostSchema, validateBody } from '../validate.js';
import { cursorOf, paginatedPosts } from '../paginate.js';
import { postInclude, serializePost } from '../serialize.js';

const router = Router();

const HASHTAG_RE = /#([A-Za-z0-9_]+)/g;

function extractHashtags(content: string): string[] {
  return [...new Set([...content.matchAll(HASHTAG_RE)].map((m) => m[1].toLowerCase()))];
}

/** Resolve the id that like/repost/counts act on: the original post for repost rows. */
async function resolveTarget(postId: string) {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { id: true, repostOfId: true, authorId: true },
  });
  if (!post) throw new ApiError(404, 'Post not found');
  const targetId = post.repostOfId ?? post.id;
  return { post, targetId };
}

/* ------------------------------ list routes ------------------------------ */

// GET /api/posts/feed — me + followed users, including repost rows, newest first.
router.get(
  '/feed',
  requireAuth,
  asyncHandler(async (req, res) => {
    const me = req.userId!;
    const follows = await prisma.follow.findMany({
      where: { followerId: me },
      select: { followeeId: true },
    });
    const authorIds = [me, ...follows.map((f) => f.followeeId)];
    res.json(await paginatedPosts({ authorId: { in: authorIds } }, cursorOf(req), me));
  }),
);

// GET /api/posts/explore — all posts (repost rows mapped), newest first.
router.get(
  '/explore',
  optionalAuth,
  asyncHandler(async (req, res) => {
    res.json(await paginatedPosts({}, cursorOf(req), req.userId ?? null));
  }),
);

// GET /api/posts/hashtag/:tag — posts with the hashtag (case-insensitive), newest first.
router.get(
  '/hashtag/:tag',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const tag = req.params.tag.toLowerCase();
    res.json(await paginatedPosts({ hashtags: { some: { tag } } }, cursorOf(req), req.userId ?? null));
  }),
);

// GET /api/posts/trending — top 10 hashtags by post count in the last 7 days.
router.get(
  '/trending',
  asyncHandler(async (_req, res) => {
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const grouped = await prisma.postHashtag.groupBy({
      by: ['tag'],
      where: { post: { createdAt: { gte: since } } },
      _count: { tag: true },
      orderBy: [{ _count: { tag: 'desc' } }, { tag: 'asc' }],
      take: 10,
    });
    res.json({ hashtags: grouped.map((g) => ({ tag: g.tag, count: g._count.tag })) });
  }),
);

/* ------------------------------ create / read ----------------------------- */

// POST /api/posts — create a post or reply; hashtags extracted from content.
router.post(
  '/',
  requireAuth,
  validateBody(createPostSchema),
  asyncHandler(async (req, res) => {
    const { content, parentId } = req.body as CreatePostBody;
    const trimmed = content.trim();
    if (trimmed.length < 1 || trimmed.length > MAX_POST_LENGTH) {
      throw new ApiError(400, `Post content must be between 1 and ${MAX_POST_LENGTH} characters`);
    }
    if (parentId) {
      const parent = await prisma.post.findUnique({ where: { id: parentId }, select: { id: true } });
      if (!parent) throw new ApiError(404, 'Parent post not found');
    }
    const tags = extractHashtags(trimmed);
    const created = await prisma.$transaction(async (tx) => {
      const post = await tx.post.create({
        data: {
          content: trimmed,
          authorId: req.userId!,
          parentId: parentId ?? null,
          repostOfId: null,
        },
      });
      for (const tag of tags) {
        await tx.hashtag.upsert({ where: { tag }, update: {}, create: { tag } });
        await tx.postHashtag.create({ data: { postId: post.id, tag } });
      }
      return post;
    });
    // Re-fetch with relations (hashtags were linked after the create above).
    const post = await prisma.post.findUnique({ where: { id: created.id }, include: postInclude });
    res.status(201).json(await serializePost(post!, req.userId!));
  }),
);

// GET /api/posts/:id
router.get(
  '/:id',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const post = await prisma.post.findUnique({ where: { id: req.params.id }, include: postInclude });
    if (!post) throw new ApiError(404, 'Post not found');
    res.json(await serializePost(post, req.userId ?? null));
  }),
);

// DELETE /api/posts/:id — author only; also removes repost rows pointing at it.
router.delete(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const post = await prisma.post.findUnique({
      where: { id: req.params.id },
      select: { id: true, authorId: true },
    });
    if (!post) throw new ApiError(404, 'Post not found');
    if (post.authorId !== req.userId) throw new ApiError(403, 'You can only delete your own posts');
    await prisma.$transaction(async (tx) => {
      await tx.post.deleteMany({ where: { repostOfId: post.id } });
      await tx.post.delete({ where: { id: post.id } });
    });
    res.status(204).end();
  }),
);

/* --------------------------------- likes ---------------------------------- */

// POST /api/posts/:id/like — idempotent.
router.post(
  '/:id/like',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { targetId } = await resolveTarget(req.params.id);
    const me = req.userId!;
    await prisma.like.upsert({
      where: { userId_postId: { userId: me, postId: targetId } },
      update: {},
      create: { userId: me, postId: targetId },
    });
    const likesCount = await prisma.like.count({ where: { postId: targetId } });
    res.json({ liked: true, likesCount });
  }),
);

// DELETE /api/posts/:id/like — idempotent.
router.delete(
  '/:id/like',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { targetId } = await resolveTarget(req.params.id);
    const me = req.userId!;
    await prisma.like.deleteMany({ where: { userId: me, postId: targetId } });
    const likesCount = await prisma.like.count({ where: { postId: targetId } });
    res.json({ liked: false, likesCount });
  }),
);

/* -------------------------------- reposts --------------------------------- */

// POST /api/posts/:id/repost — idempotent; 400 on own post. Creates a Repost row
// plus a Post row with repostOfId set (the feed entry).
router.post(
  '/:id/repost',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { targetId } = await resolveTarget(req.params.id);
    const me = req.userId!;
    // targetId is the original post's id (resolveTarget unwraps repost rows).
    const original = await prisma.post.findUnique({
      where: { id: targetId },
      select: { authorId: true },
    });
    if (!original) throw new ApiError(404, 'Original post not found');
    if (original.authorId === me) {
      throw new ApiError(400, 'You cannot repost your own post');
    }
    const existing = await prisma.repost.findUnique({
      where: { userId_postId: { userId: me, postId: targetId } },
    });
    if (!existing) {
      await prisma.$transaction(async (tx) => {
        await tx.repost.create({ data: { userId: me, postId: targetId } });
        await tx.post.create({
          data: { content: '', authorId: me, repostOfId: targetId, parentId: null },
        });
      });
    }
    const repostsCount = await prisma.repost.count({ where: { postId: targetId } });
    res.json({ reposted: true, repostsCount });
  }),
);

// DELETE /api/posts/:id/repost — removes the Repost row and the repost feed row.
router.delete(
  '/:id/repost',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { targetId } = await resolveTarget(req.params.id);
    const me = req.userId!;
    await prisma.$transaction(async (tx) => {
      await tx.repost.deleteMany({ where: { userId: me, postId: targetId } });
      await tx.post.deleteMany({ where: { authorId: me, repostOfId: targetId } });
    });
    const repostsCount = await prisma.repost.count({ where: { postId: targetId } });
    res.json({ reposted: false, repostsCount });
  }),
);

/* --------------------------------- replies -------------------------------- */

// GET /api/posts/:id/replies — direct replies, newest first.
router.get(
  '/:id/replies',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const post = await prisma.post.findUnique({ where: { id: req.params.id }, select: { id: true } });
    if (!post) throw new ApiError(404, 'Post not found');
    res.json(await paginatedPosts({ parentId: post.id }, cursorOf(req), req.userId ?? null));
  }),
);

export default router;

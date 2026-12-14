import { Prisma } from '@prisma/client';
import type { ApiPost, ApiUser } from '@reclaim/shared';
import { prisma } from './db.js';

/* ------------------------------ include shapes ----------------------------- */

export const userInclude = {
  _count: { select: { followers: true, following: true } },
} as const;

const postBaseInclude = {
  author: { include: userInclude },
  hashtags: { select: { tag: true } },
  _count: { select: { likes: true, reposts: true, replies: true } },
} as const;

/** Include for post rows as queried directly. */
export const postInclude = postBaseInclude;

/** Include for the ORIGINAL post of a repost row (repostOfId has no Prisma relation). */
export const originalPostInclude = postBaseInclude;

export type UserWithCounts = Prisma.UserGetPayload<{ include: typeof userInclude }>;
export type PostWithRelations = Prisma.PostGetPayload<{ include: typeof postInclude }>;
export type OriginalPost = Prisma.PostGetPayload<{ include: typeof originalPostInclude }>;

/* ---------------------------------- users ---------------------------------- */

async function followedSet(viewerId: string, targetIds: string[]): Promise<Set<string>> {
  if (targetIds.length === 0) return new Set();
  const rows = await prisma.follow.findMany({
    where: { followerId: viewerId, followeeId: { in: targetIds } },
    select: { followeeId: true },
  });
  return new Set(rows.map((r) => r.followeeId));
}

function toApiUser(user: UserWithCounts, isSelf: boolean, isFollowing: boolean | undefined): ApiUser {
  return {
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt.toISOString(),
    // NOTE: the schema's relation fields are named opposite to their semantics
    // (verified empirically): `followers` counts rows where the user is followerId
    // (people they follow) and `following` counts rows where the user is followeeId
    // (their followers). Map to the API contract accordingly.
    followersCount: user._count.following,
    followingCount: user._count.followers,
    ...(!isSelf && isFollowing !== undefined ? { isFollowing } : {}),
  };
}

export async function serializeUser(user: UserWithCounts, viewerId: string | null): Promise<ApiUser> {
  const isSelf = viewerId === user.id;
  const isFollowing =
    !isSelf && viewerId ? (await followedSet(viewerId, [user.id])).has(user.id) : undefined;
  return toApiUser(user, isSelf, isFollowing);
}

export async function serializeUsers(users: UserWithCounts[], viewerId: string | null): Promise<ApiUser[]> {
  const set = viewerId ? await followedSet(viewerId, users.map((u) => u.id)) : new Set<string>();
  return users.map((u) => toApiUser(u, viewerId === u.id, viewerId ? set.has(u.id) : undefined));
}

/* ---------------------------------- posts ---------------------------------- */

interface ViewerState {
  liked: Set<string>;
  reposted: Set<string>;
}

async function viewerState(viewerId: string | null, postIds: string[]): Promise<ViewerState> {
  if (!viewerId || postIds.length === 0) {
    return { liked: new Set(), reposted: new Set() };
  }
  const likes = await prisma.like.findMany({
    where: { userId: viewerId, postId: { in: postIds } },
    select: { postId: true },
  });
  const reposts = await prisma.repost.findMany({
    where: { userId: viewerId, postId: { in: postIds } },
    select: { postId: true },
  });
  return {
    liked: new Set(likes.map((l) => l.postId)),
    reposted: new Set(reposts.map((r) => r.postId)),
  };
}

type PostSource = PostWithRelations | OriginalPost;

/**
 * Serialize post rows. A repost row (repostOfId set) is rendered as the ORIGINAL
 * post's id/content/author/hashtags/counts, with createdAt = the repost row's
 * time and repostedBy = the reposter; likedByMe/repostedByMe are relative to the
 * original post.
 */
export async function serializePosts(rows: PostWithRelations[], viewerId: string | null): Promise<ApiPost[]> {
  // Fetch originals for repost rows (repostOfId is a plain scalar, no relation).
  const repostOfIds = [...new Set(rows.map((r) => r.repostOfId).filter((x): x is string => x !== null))];
  const originals = repostOfIds.length
    ? await prisma.post.findMany({ where: { id: { in: repostOfIds } }, include: originalPostInclude })
    : [];
  const originalById = new Map(originals.map((o) => [o.id, o]));

  const srcOf = (row: PostWithRelations): PostSource =>
    row.repostOfId ? (originalById.get(row.repostOfId) ?? row) : row;

  const srcs = rows.map(srcOf);
  const state = await viewerState(
    viewerId,
    srcs.map((s) => s.id),
  );

  // Batch-serialize every involved user (authors of originals + repost authors).
  const userMap = new Map<string, UserWithCounts>();
  for (const row of rows) {
    const src = srcOf(row);
    userMap.set(src.author.id, src.author);
    if (row.repostOfId) userMap.set(row.author.id, row.author);
  }
  const users = await serializeUsers([...userMap.values()], viewerId);
  const usersById = new Map(users.map((u) => [u.id, u]));

  return rows.map((row) => {
    const src = srcOf(row);
    const isRepost = row.repostOfId !== null && originalById.has(row.repostOfId);
    return {
      id: src.id,
      content: src.content,
      createdAt: row.createdAt.toISOString(),
      author: usersById.get(src.author.id)!,
      repostOfId: row.repostOfId,
      parentId: src.parentId,
      likesCount: src._count.likes,
      repostsCount: src._count.reposts,
      repliesCount: src._count.replies,
      likedByMe: state.liked.has(src.id),
      repostedByMe: state.reposted.has(src.id),
      repostedBy: isRepost ? usersById.get(row.author.id)! : null,
      hashtags: src.hashtags.map((h) => h.tag),
    };
  });
}

export async function serializePost(row: PostWithRelations, viewerId: string | null): Promise<ApiPost> {
  return (await serializePosts([row], viewerId))[0];
}

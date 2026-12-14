/**
 * Reclaim seed — run with: node node_modules/tsx/dist/cli.mjs prisma/seed.ts
 * Wipes all tables (FK-safe order) and creates demo users, posts, replies,
 * likes, reposts and follows. All demo passwords are `password123`.
 */
import '../src/config.js';
import bcrypt from 'bcryptjs';
import { prisma } from '../src/db.js';

const PASSWORD = 'password123';
const HASHTAG_RE = /#([A-Za-z0-9_]+)/g;

interface UserSpec {
  username: string;
  displayName: string;
  bio: string;
  email: string;
}

const USER_SPECS: UserSpec[] = [
  { username: 'alice', displayName: 'Alice Anderson', bio: 'Building things with #dev and coffee ☕', email: 'alice@example.com' },
  { username: 'bob', displayName: 'Bob Brown', bio: 'Product designer. #design enthusiast 🎨', email: 'bob@example.com' },
  { username: 'carol', displayName: 'Carol Clark', bio: 'Journalist covering #news and #ai', email: 'carol@example.com' },
  { username: 'dave', displayName: 'Dave Davis', bio: 'Just here for the #fun', email: 'dave@example.com' },
  { username: 'erin', displayName: 'Erin Evans', bio: 'ML engineer. #ai #tech', email: 'erin@example.com' },
  { username: 'frank', displayName: 'Frank Foster', bio: 'Indie hacker. #news #dev', email: 'frank@example.com' },
];

// [username, content, minutesAgo]
const POST_SPECS: [string, string, number][] = [
  ['alice', 'Just shipped a new feature for Reclaim! #dev #tech', 5],
  ['bob', 'New design tokens are live 🎨 #design', 17],
  ['carol', 'Breaking: local startup raises Series A #news', 33],
  ['dave', 'Hot take: pineapple on pizza is fine 🍍 #fun', 48],
  ['erin', 'Training a small LM on my laptop #ai #dev', 66],
  ['frank', 'Indie hacking update: MRR crossed $2k #news', 90],
  ['alice', 'TypeScript tips thread 🧵 #dev #tech', 120],
  ['bob', 'Color contrast matters more than you think #design #ai', 150],
  ['carol', 'AI regulation hearing recap #news #ai', 185],
  ['dave', 'My desk setup tour #fun #design', 220],
  ['erin', 'Diffusion models in ~100 lines of code #ai #dev', 260],
  ['frank', 'Why I still write SQL by hand #dev #tech', 300],
  ['alice', 'Reclaim is growing fast! #fun', 340],
  ['bob', 'Figma variables changed my workflow #design', 390],
  ['carol', 'Tech layoffs trend analysis #news #tech', 440],
  ['dave', 'Coding from a camper van this week #fun #dev', 500],
  ['erin', 'RAG vs fine-tuning: my notes #ai', 560],
  ['frank', 'Shipping every Friday #dev #fun', 620],
  ['alice', 'GraphQL or REST in 2026? #dev #tech', 700],
  ['bob', 'Dark mode done right #design', 780],
  ['carol', 'The state of open source #news #dev', 860],
  ['dave', 'Weekend project: a tiny game #fun #ai', 940],
  ['erin', 'Quantization explained simply #ai #tech', 1020],
  ['frank', 'Bootstrapping lessons so far #news #fun', 1100],
];

// [username, parentIndex (into POST_SPECS), content, minutesAgo]
const REPLY_SPECS: [string, number, string, number][] = [
  ['bob', 0, 'Congrats on the ship! 🎉 #dev', 4],
  ['alice', 2, 'Great coverage as always #news', 30],
  ['erin', 4, 'Nice writeup, bookmarked #ai', 60],
  ['dave', 9, 'Clean setup! #design', 210],
  ['carol', 8, 'Well summarized #ai #news', 180],
  ['frank', 11, 'Same here, SQL forever #dev', 295],
];

async function main() {
  // Wipe in FK-safe order.
  await prisma.postHashtag.deleteMany();
  await prisma.like.deleteMany();
  await prisma.repost.deleteMany();
  await prisma.follow.deleteMany();
  await prisma.post.deleteMany();
  await prisma.hashtag.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  const users = new Map<string, { id: string }>();
  for (const spec of USER_SPECS) {
    const u = await prisma.user.create({
      data: {
        username: spec.username,
        displayName: spec.displayName,
        bio: spec.bio,
        email: spec.email,
        passwordHash,
      },
    });
    users.set(spec.username, u);
  }
  const uid = (name: string) => users.get(name)!.id;

  async function makePost(authorId: string, content: string, minutesAgo: number, parentId: string | null) {
    const tags = [...new Set([...content.matchAll(HASHTAG_RE)].map((m) => m[1].toLowerCase()))];
    return prisma.$transaction(async (tx) => {
      const p = await tx.post.create({
        data: {
          content,
          authorId,
          parentId,
          repostOfId: null,
          createdAt: new Date(Date.now() - minutesAgo * 60_000),
        },
      });
      for (const tag of tags) {
        await tx.hashtag.upsert({ where: { tag }, update: {}, create: { tag } });
        await tx.postHashtag.create({ data: { postId: p.id, tag } });
      }
      return p;
    });
  }

  const posts: { id: string; authorId: string }[] = [];
  for (const [username, content, minutesAgo] of POST_SPECS) {
    posts.push(await makePost(uid(username), content, minutesAgo, null));
  }
  for (const [username, parentIdx, content, minutesAgo] of REPLY_SPECS) {
    posts.push(await makePost(uid(username), content, minutesAgo, posts[parentIdx].id));
  }
  const topLevel = posts.slice(0, POST_SPECS.length);

  // ~40 likes (unique user/post pairs, deterministically shuffled).
  const allUsers = [...users.values()].map((u) => u.id);
  const pairs: [string, string][] = [];
  for (const userId of allUsers) {
    for (const post of posts) pairs.push([userId, post.id]);
  }
  for (let i = pairs.length - 1; i > 0; i--) {
    const j = (Math.imul(i, 2654435761) >>> 0) % (i + 1);
    [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
  }
  const likePairs = pairs.slice(0, 40);
  for (const [userId, postId] of likePairs) {
    await prisma.like.create({ data: { userId, postId } });
  }
  const likeCount = likePairs.length;

  // ~10 reposts (Repost row + repost Post row), never of one's own post.
  let repostCount = 0;
  const reposted = new Set<string>();
  for (let i = 0; i < 30 && repostCount < 10; i++) {
    const userId = allUsers[(i + 1) % allUsers.length];
    const post = topLevel[(i * 5 + 1) % topLevel.length];
    if (post.authorId === userId) continue;
    const key = `${userId}|${post.id}`;
    if (reposted.has(key)) continue;
    reposted.add(key);
    const minutesAgo = 3 + i * 11;
    await prisma.$transaction(async (tx) => {
      await tx.repost.create({
        data: { userId, postId: post.id, createdAt: new Date(Date.now() - minutesAgo * 60_000) },
      });
      await tx.post.create({
        data: {
          content: '',
          authorId: userId,
          repostOfId: post.id,
          parentId: null,
          createdAt: new Date(Date.now() - minutesAgo * 60_000),
        },
      });
    });
    repostCount++;
  }

  // Follow graph.
  const FOLLOWS: [string, string][] = [
    ['alice', 'bob'], ['alice', 'carol'], ['alice', 'erin'],
    ['bob', 'alice'], ['bob', 'dave'],
    ['carol', 'alice'], ['carol', 'erin'], ['carol', 'frank'],
    ['dave', 'bob'], ['dave', 'alice'],
    ['erin', 'carol'], ['erin', 'frank'],
    ['frank', 'alice'], ['frank', 'dave'],
  ];
  for (const [follower, followee] of FOLLOWS) {
    await prisma.follow.create({ data: { followerId: uid(follower), followeeId: uid(followee) } });
  }

  // Summary.
  const counts = {
    users: await prisma.user.count(),
    posts: await prisma.post.count(),
    replies: await prisma.post.count({ where: { parentId: { not: null } } }),
    repostRows: await prisma.post.count({ where: { repostOfId: { not: null } } }),
    likes: await prisma.like.count(),
    reposts: await prisma.repost.count(),
    follows: await prisma.follow.count(),
    hashtags: await prisma.hashtag.count(),
    postHashtags: await prisma.postHashtag.count(),
  };
  console.log('Seed complete:');
  console.log(`  users:         ${counts.users} (password for all: ${PASSWORD})`);
  console.log(`  posts:         ${counts.posts} (${counts.replies} replies, ${counts.repostRows} repost rows)`);
  console.log(`  likes:         ${counts.likes}`);
  console.log(`  reposts:       ${counts.reposts}`);
  console.log(`  follows:       ${counts.follows}`);
  console.log(`  hashtags:      ${counts.hashtags} (${counts.postHashtags} post-tag links)`);
  console.log('  usernames:     ' + USER_SPECS.map((u) => u.username).join(', '));
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

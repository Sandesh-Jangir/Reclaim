# Reclaim

Reclaim is a Twitter-like social media app: short posts ("reclaims"), likes, reposts,
replies, follows, hashtags, trending topics and a chronological feed.

## Stack

- **Frontend** — `apps/web`: Next.js 14 (App Router) + React 18 + Tailwind CSS
- **Backend** — `apps/api`: Node.js + Express 4 + TypeScript + Prisma (SQLite) + JWT auth
- **Shared contract** — `packages/shared`: TypeScript types + API route constants used by both sides

## Monorepo layout

```
reclaim/
  apps/
    web/          Next.js app (port 3000)
    api/          Express API (port 4000), Prisma schema + seed
  packages/
    shared/       @reclaim/shared — API contract types & route constants
  docs/
    DESIGN.md     Design system (owned by the design agent)
```

## Getting started

```bash
pnpm install                 # install all workspace deps
pnpm --filter api exec prisma generate
pnpm --filter api db:push    # create the SQLite database
pnpm --filter api db:seed    # seed demo users & posts
pnpm dev                     # run API (:4000) and web (:3000) together
```

Or individually: `pnpm dev:api`, `pnpm dev:web`.

Demo accounts are seeded with password `password123`.

## API overview

All routes are defined in `packages/shared/src/index.ts` (`ROUTES`).
Auth is `Authorization: Bearer <jwt>` obtained from `POST /api/auth/login` or `/api/auth/signup`.

| Route | Description |
| --- | --- |
| `GET /api/health` | health check |
| `POST /api/auth/signup` / `POST /api/auth/login` | auth, returns `{ token, user }` |
| `GET/PATCH /api/me` | current user profile |
| `GET /api/users/:username` | profile + stats |
| `POST /api/users/:username/follow` | follow / unfollow (toggles) |
| `GET /api/posts/feed` | chronological feed (you + following), cursor paginated |
| `GET /api/posts/explore` | all posts, cursor paginated |
| `GET /api/posts/hashtag/:tag` | posts for a hashtag |
| `GET /api/posts/trending` | trending hashtags |
| `GET /api/search?q=` | search users & posts |
| `POST /api/posts` | create post (280 chars, `#hashtags` extracted) |
| `GET /api/posts/:id` | post detail |
| `DELETE /api/posts/:id` | delete own post |
| `POST/DELETE /api/posts/:id/like` | like / unlike |
| `POST/DELETE /api/posts/:id/repost` | repost / undo |
| `GET /api/posts/:id/replies` | replies to a post |

## Agent roles

This repo is built by a supervised agent team: `designer` (design system),
`backend-dev` (apps/api), `frontend-dev` (apps/web), `git-keeper` (all commits),
coordinated by `lead`.

import { Router } from 'express';
import { asyncHandler } from '../errors.js';
import authRoutes from './auth.js';
import meRoutes from './me.js';
import userRoutes from './users.js';
import postRoutes from './posts.js';
import searchRoutes from './search.js';

/** All API routes, mounted under /api by app.ts. Paths match ROUTES in @reclaim/shared. */
export const apiRouter = Router();

apiRouter.get(
  '/health',
  asyncHandler(async (_req, res) => {
    res.json({ status: 'ok' });
  }),
);

apiRouter.use('/auth', authRoutes); // /api/auth/signup, /api/auth/login
apiRouter.use('/me', meRoutes); //     /api/me
apiRouter.use('/users', userRoutes); // /api/users/:username, /api/users/:username/follow
apiRouter.use('/posts', postRoutes); // /api/posts/*
apiRouter.use('/search', searchRoutes); // /api/search?q=

import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { config } from './config.js';
import { ApiError, asyncHandler } from './errors.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      /** Set by requireAuth/optionalAuth when a valid Bearer token is present. */
      userId?: string;
    }
  }
}

export function signToken(userId: string): string {
  return jwt.sign({ userId }, config.jwtSecret, { expiresIn: '7d' });
}

function extractBearer(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header) return null;
  const [scheme, token] = header.split(' ');
  if (!scheme || scheme.toLowerCase() !== 'bearer' || !token) return null;
  return token;
}

function verifyToken(token: string): string | null {
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    if (typeof payload === 'object' && payload !== null && typeof (payload as { userId?: unknown }).userId === 'string') {
      return (payload as { userId: string }).userId;
    }
    return null;
  } catch {
    return null;
  }
}

/** Require a valid Bearer token; 401 otherwise. */
export const requireAuth = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  const token = extractBearer(req);
  const userId = token ? verifyToken(token) : null;
  if (!userId) throw new ApiError(401, 'Authentication required');
  req.userId = userId;
  next();
});

/** Populate req.userId when a valid token is present; never rejects. */
export const optionalAuth = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  const token = extractBearer(req);
  const userId = token ? verifyToken(token) : null;
  if (userId) req.userId = userId;
  next();
});

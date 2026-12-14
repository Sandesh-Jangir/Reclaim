import { z } from 'zod';
import type { NextFunction, Request, Response } from 'express';
import { MAX_BIO_LENGTH, MAX_DISPLAY_NAME_LENGTH, USERNAME_REGEX } from '@reclaim/shared';
import { ApiError } from './errors.js';

export const signupSchema = z.object({
  username: z
    .string()
    .regex(USERNAME_REGEX, 'Username must be 3-20 characters: letters, digits, underscore'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  displayName: z.string().trim().min(1, 'Display name is required').max(MAX_DISPLAY_NAME_LENGTH),
  email: z.string().email('Invalid email').optional(),
});

export const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

export const createPostSchema = z.object({
  content: z.string(),
  parentId: z.string().optional(),
});

export const updateMeSchema = z.object({
  displayName: z.string().trim().min(1).max(MAX_DISPLAY_NAME_LENGTH).optional(),
  bio: z.string().max(MAX_BIO_LENGTH, `Bio must be at most ${MAX_BIO_LENGTH} characters`).nullable().optional(),
  avatarUrl: z.string().max(1000).nullable().optional(),
});

/** Validate req.body against a zod schema; on failure 400 with details = issues. */
export function validateBody<T>(schema: z.ZodType<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      next(new ApiError(400, 'Validation failed', result.error.issues));
      return;
    }
    req.body = result.data;
    next();
  };
}

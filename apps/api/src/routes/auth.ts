import { Router } from 'express';
import bcrypt from 'bcryptjs';
import type { AuthResponse, LoginBody, SignupBody } from '@reclaim/shared';
import { prisma } from '../db.js';
import { ApiError, asyncHandler } from '../errors.js';
import { signToken } from '../auth.js';
import { loginSchema, signupSchema, validateBody } from '../validate.js';
import { serializeUser } from '../serialize.js';
import { emailTaken, findUserByUsernameCI } from '../user-lookup.js';

const router = Router();

const BCRYPT_ROUNDS = 10;

router.post(
  '/signup',
  validateBody(signupSchema),
  asyncHandler(async (req, res) => {
    const { username, password, displayName, email } = req.body as SignupBody;
    if (await findUserByUsernameCI(username)) {
      throw new ApiError(409, 'Username is already taken');
    }
    if (email && (await emailTaken(email))) {
      throw new ApiError(409, 'Email is already taken');
    }
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const user = await prisma.user.create({
      data: { username, passwordHash, displayName, ...(email ? { email } : {}) },
      include: { _count: { select: { followers: true, following: true } } },
    });
    const body: AuthResponse = { token: signToken(user.id), user: await serializeUser(user, null) };
    res.status(200).json(body);
  }),
);

router.post(
  '/login',
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    const { username, password } = req.body as LoginBody;
    const user = await findUserByUsernameCI(username);
    if (!user) throw new ApiError(401, 'Invalid username or password');
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new ApiError(401, 'Invalid username or password');
    const body: AuthResponse = { token: signToken(user.id), user: await serializeUser(user, null) };
    res.status(200).json(body);
  }),
);

export default router;

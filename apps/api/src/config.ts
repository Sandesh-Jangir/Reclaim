import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

// Load apps/api/.env regardless of cwd (works from both src/ via tsx and dist/ via node).
dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });
// Fallback to ./.env (cwd) if the explicit file did not provide values.
if (!process.env.DATABASE_URL) dotenv.config();

export const config = {
  databaseUrl: process.env.DATABASE_URL ?? 'file:./dev.db',
  jwtSecret: process.env.JWT_SECRET ?? 'reclaim-dev-secret',
  port: Number(process.env.PORT ?? 4000),
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
};

'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { USERNAME_REGEX } from '@reclaim/shared';
import { LogoIcon } from '@/components/icons';
import { Spinner } from '@/components/Spinner';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { cx } from '@/lib/utils';

/** /login — client-side validated auth card. */
export default function LoginPage() {
  const router = useRouter();
  const { login, token, loading } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ username?: string; password?: string }>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && token) router.replace('/');
  }, [loading, token, router]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const next: { username?: string; password?: string } = {};
    if (!USERNAME_REGEX.test(username)) next.username = '3–20 letters, numbers or underscores';
    if (password.length < 6) next.password = 'At least 6 characters';
    setErrors(next);
    if (next.username || next.password) return;
    setBusy(true);
    try {
      await login(username, password);
      router.push('/');
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : 'Login failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="card w-full max-w-md animate-fade-in p-8">
        <div className="mb-6 flex items-center gap-2">
          <LogoIcon className="h-8 w-8 text-brand-600 dark:text-brand-400" />
          <span className="text-2xl font-bold tracking-tight">Reclaim</span>
        </div>
        <h1 className="mb-1 text-xl font-bold">Welcome back</h1>
        <p className="mb-6 text-sm text-muted-foreground">Log in to reclaim your voice.</p>

        {serverError && (
          <div role="alert" className="mb-4 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {serverError}
          </div>
        )}

        <form onSubmit={submit} noValidate className="space-y-4">
          <div>
            <label htmlFor="username" className="mb-1 block text-sm font-medium">
              Username
            </label>
            <input
              id="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={cx('input', errors.username && 'input-error')}
              placeholder="your_username"
            />
            {errors.username && <p className="mt-1 text-sm text-destructive">{errors.username}</p>}
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={cx('input', errors.password && 'input-error')}
              placeholder="••••••••"
            />
            {errors.password && <p className="mt-1 text-sm text-destructive">{errors.password}</p>}
          </div>
          <button type="submit" disabled={busy} className="btn btn-primary w-full">
            {busy ? <Spinner className="h-4 w-4" /> : 'Log in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          New here?{' '}
          <Link href="/signup" className="link-underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

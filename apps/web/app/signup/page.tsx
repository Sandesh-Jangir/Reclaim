'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { MAX_DISPLAY_NAME_LENGTH, USERNAME_REGEX } from '@reclaim/shared';
import { LogoIcon } from '@/components/icons';
import { Spinner } from '@/components/Spinner';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { cx } from '@/lib/utils';

/** /signup — client-side validated auth card. */
export default function SignupPage() {
  const router = useRouter();
  const { signup, token, loading } = useAuth();
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && token) router.replace('/');
  }, [loading, token, router]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const next: Record<string, string> = {};
    if (!USERNAME_REGEX.test(username)) next.username = '3–20 letters, numbers or underscores';
    if (displayName.trim().length < 1 || displayName.trim().length > MAX_DISPLAY_NAME_LENGTH)
      next.displayName = `1–${MAX_DISPLAY_NAME_LENGTH} characters`;
    if (password.length < 6) next.password = 'At least 6 characters';
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = 'Enter a valid email';
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setBusy(true);
    try {
      await signup(username, password, displayName.trim(), email.trim() || undefined);
      router.push('/');
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : 'Sign up failed');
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
        <h1 className="mb-1 text-xl font-bold">Create your account</h1>
        <p className="mb-6 text-sm text-muted-foreground">Reclaim your voice today.</p>

        {serverError && (
          <div role="alert" className="mb-4 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {serverError}
          </div>
        )}

        <form onSubmit={submit} noValidate className="space-y-4">
          <div>
            <label htmlFor="displayName" className="mb-1 block text-sm font-medium">
              Display name
            </label>
            <input
              id="displayName"
              type="text"
              autoComplete="name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className={cx('input', errors.displayName && 'input-error')}
              placeholder="Ada Lovelace"
            />
            {errors.displayName && <p className="mt-1 text-sm text-destructive">{errors.displayName}</p>}
          </div>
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
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={cx('input', errors.password && 'input-error')}
              placeholder="At least 6 characters"
            />
            {errors.password && <p className="mt-1 text-sm text-destructive">{errors.password}</p>}
          </div>
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium">
              Email <span className="text-muted-foreground">(optional)</span>
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={cx('input', errors.email && 'input-error')}
              placeholder="you@example.com"
            />
            {errors.email && <p className="mt-1 text-sm text-destructive">{errors.email}</p>}
          </div>
          <button type="submit" disabled={busy} className="btn btn-primary w-full">
            {busy ? <Spinner className="h-4 w-4" /> : 'Sign up'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link href="/login" className="link-underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}

import { ROUTES } from '@reclaim/shared';
import type {
  ApiPost,
  ApiUser,
  AuthResponse,
  CreatePostBody,
  LoginBody,
  PaginatedPosts,
  SearchResults,
  SignupBody,
  TrendingHashtag,
  UserProfile,
} from '@reclaim/shared';

/**
 * Typed fetch client for the Reclaim API.
 *
 * - Base URL: NEXT_PUBLIC_API_URL (apps/web/.env.local) with a localhost fallback.
 * - Attaches `Authorization: Bearer <token>` from localStorage("reclaim.token").
 * - Throws ApiError carrying the parsed { error, details? } body on non-2xx.
 * - 401 clears the session and bounces to /login (except from the auth pages).
 */

export class ApiError extends Error {
  readonly status: number;
  readonly details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem('reclaim.token');
  } catch {
    return null;
  }
}

export function clearSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem('reclaim.token');
    window.localStorage.removeItem('reclaim.user');
  } catch {
    /* ignore */
  }
}

interface ErrorBody {
  error?: string;
  details?: unknown;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    const token = getToken();
    res = await fetch(`${BASE_URL}${path}`, {
      ...init,
      cache: 'no-store',
      headers: {
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the Reclaim server. Is the API running?');
  }

  if (res.status === 401) {
    clearSession();
    if (
      typeof window !== 'undefined' &&
      !window.location.pathname.startsWith('/login') &&
      !window.location.pathname.startsWith('/signup')
    ) {
      window.location.href = '/login';
    }
  }

  const text = await res.text();
  let body: unknown = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }

  if (!res.ok) {
    const errBody = (body ?? {}) as ErrorBody;
    throw new ApiError(
      res.status,
      typeof errBody.error === 'string' ? errBody.error : `Request failed (${res.status})`,
      errBody.details,
    );
  }

  return body as T;
}

/** Append ?cursor= to a paginated route. */
function withCursor(path: string, cursor?: string | null): string {
  if (!cursor) return path;
  return `${path}${path.includes('?') ? '&' : '?'}cursor=${encodeURIComponent(cursor)}`;
}

export const api = {
  /* ---------------------------------- auth ---------------------------------- */
  signup: (body: SignupBody) =>
    request<AuthResponse>(ROUTES.signup, { method: 'POST', body: JSON.stringify(body) }),
  login: (body: LoginBody) =>
    request<AuthResponse>(ROUTES.login, { method: 'POST', body: JSON.stringify(body) }),
  me: () => request<ApiUser>(ROUTES.me),

  /* ---------------------------------- posts --------------------------------- */
  feed: (cursor?: string | null) => request<PaginatedPosts>(withCursor(ROUTES.feed, cursor)),
  explore: (cursor?: string | null) => request<PaginatedPosts>(withCursor(ROUTES.explore, cursor)),
  hashtag: (tag: string, cursor?: string | null) =>
    request<PaginatedPosts>(withCursor(ROUTES.hashtag(tag), cursor)),
  trending: () => request<{ hashtags: TrendingHashtag[] }>(ROUTES.trending),
  search: (q: string) => request<SearchResults>(ROUTES.search(q)),
  post: (id: string) => request<ApiPost>(ROUTES.post(id)),
  createPost: (body: CreatePostBody) =>
    request<ApiPost>(ROUTES.posts, { method: 'POST', body: JSON.stringify(body) }),
  deletePost: (id: string) => request<null>(ROUTES.post(id), { method: 'DELETE' }),
  replies: (id: string, cursor?: string | null) =>
    request<PaginatedPosts>(withCursor(ROUTES.replies(id), cursor)),

  /* ------------------------------ like / repost ----------------------------- */
  like: (id: string) =>
    request<{ liked: boolean; likesCount: number }>(ROUTES.like(id), { method: 'POST' }),
  unlike: (id: string) =>
    request<{ liked: boolean; likesCount: number }>(ROUTES.like(id), { method: 'DELETE' }),
  repost: (id: string) =>
    request<{ reposted: boolean; repostsCount: number }>(ROUTES.repost(id), { method: 'POST' }),
  unrepost: (id: string) =>
    request<{ reposted: boolean; repostsCount: number }>(ROUTES.repost(id), { method: 'DELETE' }),

  /* ---------------------------------- users --------------------------------- */
  user: (username: string, cursor?: string | null) =>
    request<UserProfile>(withCursor(ROUTES.user(username), cursor)),
  follow: (username: string) =>
    request<{ following: boolean; followersCount: number }>(ROUTES.follow(username), {
      method: 'POST',
    }),
};

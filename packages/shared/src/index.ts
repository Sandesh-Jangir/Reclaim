/**
 * @reclaim/shared — the API contract shared by the Next.js web app (apps/web)
 * and the Express API (apps/api).
 *
 * The API implements exactly these routes; the web app consumes exactly these
 * types. Keep both sides in sync with this file. Constants are the only runtime
 * exports — everything else is types.
 */

export const MAX_POST_LENGTH = 280;
export const MAX_BIO_LENGTH = 160;
export const MAX_DISPLAY_NAME_LENGTH = 50;
export const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/;

/* ---------------------------------- types --------------------------------- */

export interface ApiUser {
  id: string;
  username: string;
  displayName: string;
  bio: string | null;
  avatarUrl: string | null;
  createdAt: string; // ISO 8601
  followersCount: number;
  followingCount: number;
  /** Present when the requester is authenticated and is not the profile owner. */
  isFollowing?: boolean;
}

export interface ApiPost {
  /**
   * For a repost feed entry this is the ORIGINAL post's id (likes/reposts/deletes
   * act on the original); for a normal post it is the row's own id.
   */
  id: string;
  content: string;
  createdAt: string; // ISO 8601 (for reposts: when the repost happened)
  author: ApiUser;
  /** Set when this row is a repost — id of the original post. */
  repostOfId: string | null;
  /** Set when this post is a reply to another post. */
  parentId: string | null;
  likesCount: number;
  repostsCount: number;
  repliesCount: number;
  likedByMe: boolean;
  repostedByMe: boolean;
  /** For repost feed entries: the user who reposted. Null for normal posts. */
  repostedBy: ApiUser | null;
  hashtags: string[];
}

export interface AuthResponse {
  token: string;
  user: ApiUser;
}

export interface Paginated<T> {
  items: T[];
  nextCursor: string | null;
}

export type PaginatedPosts = Paginated<ApiPost>;

export interface TrendingHashtag {
  tag: string;
  count: number;
}

export interface SearchResults {
  users: ApiUser[];
  posts: ApiPost[];
}

export interface ErrorBody {
  error: string;
  details?: unknown;
}

export interface UserProfile {
  user: ApiUser;
  posts: ApiPost[];
  nextCursor: string | null;
}

/* ------------------------------ request bodies ----------------------------- */

export interface SignupBody {
  username: string;
  password: string;
  displayName: string;
  email?: string;
}

export interface LoginBody {
  username: string;
  password: string;
}

export interface CreatePostBody {
  content: string;
  /** Reply to this post id. */
  parentId?: string;
}

export interface UpdateMeBody {
  displayName?: string;
  bio?: string | null;
  avatarUrl?: string | null;
}

/* ---------------------------------- routes --------------------------------- */

/** REST routes implemented by apps/api. All under the `/api` prefix. */
export const ROUTES = {
  health: '/api/health',
  signup: '/api/auth/signup',
  login: '/api/auth/login',
  me: '/api/me',
  user: (username: string) => `/api/users/${encodeURIComponent(username)}`,
  follow: (username: string) => `/api/users/${encodeURIComponent(username)}/follow`,
  feed: '/api/posts/feed',
  explore: '/api/posts/explore',
  hashtag: (tag: string) => `/api/posts/hashtag/${encodeURIComponent(tag)}`,
  trending: '/api/posts/trending',
  search: (q: string) => `/api/search?q=${encodeURIComponent(q)}`,
  posts: '/api/posts',
  post: (id: string) => `/api/posts/${encodeURIComponent(id)}`,
  like: (id: string) => `/api/posts/${encodeURIComponent(id)}/like`,
  repost: (id: string) => `/api/posts/${encodeURIComponent(id)}/repost`,
  replies: (id: string) => `/api/posts/${encodeURIComponent(id)}/replies`,
} as const;

/** Query params accepted by paginated list routes. */
export const PAGE_SIZE = 20;

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ApiPost, PaginatedPosts } from '@reclaim/shared';
import { ApiError } from '@/lib/api';
import { cx } from '@/lib/utils';
import { Composer } from './Composer';
import { EmptyState } from './EmptyState';
import { PostCard } from './PostCard';
import { PostSkeletonList } from './PostSkeleton';
import { Spinner } from './Spinner';

/**
 * Cursor-paginated post list with skeletons, error + retry, "Load more",
 * and an optional composer on top (home feed / reply thread).
 */

/** Repost rows share the original's id, so key on id + reposter. */
function keyOf(p: ApiPost): string {
  return `${p.id}:${p.repostedBy?.id ?? ''}`;
}

export function PostFeed({
  fetchPage,
  showComposer = false,
  composerParentId,
  refreshKey = 0,
  emptyTitle = 'No posts yet',
  emptyDescription = 'When posts show up, they will appear here.',
}: {
  fetchPage: (cursor: string | null) => Promise<PaginatedPosts>;
  showComposer?: boolean;
  composerParentId?: string;
  refreshKey?: number;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  const [posts, setPosts] = useState<ApiPost[] | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [retry, setRetry] = useState(0);

  const fetcherRef = useRef(fetchPage);
  fetcherRef.current = fetchPage;
  const cursorRef = useRef<string | null>(null);
  cursorRef.current = cursor;

  useEffect(() => {
    let cancelled = false;
    setPosts(null);
    setError(null);
    setCursor(null);
    fetcherRef
      .current(null)
      .then((page) => {
        if (cancelled) return;
        setPosts(page.items);
        setCursor(page.nextCursor);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setError(e instanceof ApiError ? e.message : 'Failed to load posts');
      });
    return () => {
      cancelled = true;
    };
  }, [refreshKey, retry]);

  const loadMore = useCallback(async () => {
    const c = cursorRef.current;
    if (!c || loadingMore) return;
    setLoadingMore(true);
    setError(null);
    try {
      const page = await fetcherRef.current(c);
      setPosts((ps) => [...(ps ?? []), ...page.items]);
      setCursor(page.nextCursor);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Failed to load more posts');
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore]);

  const handleChanged = useCallback((updated: ApiPost) => {
    setPosts((ps) => ps?.map((p) => (keyOf(p) === keyOf(updated) ? updated : p)) ?? ps);
  }, []);

  const handleDeleted = useCallback((id: string) => {
    setPosts((ps) => ps?.filter((p) => p.id !== id) ?? ps);
  }, []);

  const handlePosted = useCallback((post: ApiPost) => {
    setPosts((ps) => [post, ...(ps ?? [])]);
  }, []);

  return (
    <div>
      {showComposer && (
        <div className="border-b border-border p-4">
          <Composer parentId={composerParentId} onPosted={handlePosted} autoFocus={!composerParentId} />
        </div>
      )}

      {!posts && !error && <PostSkeletonList count={3} />}

      {error && !posts && (
        <div className="flex animate-fade-in flex-col items-center gap-3 px-6 py-16 text-center">
          <p className="text-sm text-destructive">{error}</p>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setRetry((r) => r + 1)}>
            Try again
          </button>
        </div>
      )}

      {posts && posts.length === 0 && (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      )}

      {posts?.map((p) => (
        <PostCard key={keyOf(p)} post={p} onChanged={handleChanged} onDeleted={handleDeleted} />
      ))}

      {posts && cursor && (
        <div className="flex justify-center p-4">
          <button
            type="button"
            className={cx('btn btn-ghost btn-sm', loadingMore && 'gap-2')}
            onClick={() => void loadMore()}
            disabled={loadingMore}
          >
            {loadingMore ? (
              <>
                <Spinner className="h-4 w-4" /> Loading…
              </>
            ) : (
              'Load more'
            )}
          </button>
        </div>
      )}

      {posts && error && (
        <div className="flex items-center justify-center gap-3 p-4">
          <span className="text-sm text-destructive">{error}</span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => void loadMore()}>
            Retry
          </button>
        </div>
      )}
    </div>
  );
}

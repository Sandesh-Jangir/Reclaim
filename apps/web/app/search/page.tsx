'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import type { SearchResults } from '@reclaim/shared';
import { AuthGuard } from '@/components/AuthGuard';
import { EmptyState } from '@/components/EmptyState';
import { FollowButton } from '@/components/FollowButton';
import { Avatar } from '@/components/Avatar';
import { PostCard } from '@/components/PostCard';
import { PostSkeletonList } from '@/components/PostSkeleton';
import { SearchBar } from '@/components/SearchBar';
import { TopBar } from '@/components/TopBar';
import { SearchIcon } from '@/components/icons';
import { ApiError, api } from '@/lib/api';
import Link from 'next/link';

function SearchResults() {
  const params = useSearchParams();
  const q = params.get('q') ?? '';
  const [results, setResults] = useState<SearchResults | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!q.trim()) {
      setResults(null);
      setError(null);
      return;
    }
    let cancelled = false;
    setResults(null);
    setError(null);
    api
      .search(q)
      .then((res) => {
        if (!cancelled) setResults(res);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof ApiError ? e.message : 'Search failed');
      });
    return () => {
      cancelled = true;
    };
  }, [q]);

  return (
    <>
      <div className="border-b border-border p-4">
        <SearchBar initialQ={q} autoFocus={!q} />
      </div>

      {!q.trim() && (
        <EmptyState
          icon={<SearchIcon className="h-10 w-10" />}
          title="Search Reclaim"
          description="Find people and posts by keyword."
        />
      )}

      {q.trim() && error && (
        <EmptyState title="Search failed" description={error} />
      )}

      {q.trim() && !results && !error && <PostSkeletonList count={3} />}

      {results && results.users.length === 0 && results.posts.length === 0 && (
        <EmptyState
          icon={<SearchIcon className="h-10 w-10" />}
          title={`No results for “${q}”`}
          description="Try a different keyword, hashtag or username."
        />
      )}

      {results && results.users.length > 0 && (
        <section aria-label="People" className="border-b border-border">
          <h2 className="px-4 pb-1 pt-3 text-sm font-bold uppercase tracking-wide text-muted-foreground">
            People
          </h2>
          {results.users.map((u) => (
            <div
              key={u.id}
              className="flex items-center gap-3 border-b border-border px-4 py-3 transition-colors last:border-b-0 hover:bg-muted/50"
            >
              <Link href={`/${encodeURIComponent(u.username)}`} aria-label={u.displayName}>
                <Avatar user={u} size="md" />
              </Link>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/${encodeURIComponent(u.username)}`}
                  className="block truncate font-bold hover:underline"
                >
                  {u.displayName}
                </Link>
                <span className="block truncate text-sm text-muted-foreground">
                  @{u.username} · {u.followersCount} followers
                </span>
              </div>
              <FollowButton target={u} />
            </div>
          ))}
        </section>
      )}

      {results && results.posts.length > 0 && (
        <section aria-label="Posts">
          <h2 className="px-4 pb-1 pt-3 text-sm font-bold uppercase tracking-wide text-muted-foreground">
            Posts
          </h2>
          {results.posts.map((p) => (
            <PostCard key={`${p.id}:${p.repostedBy?.id ?? ''}`} post={p} />
          ))}
        </section>
      )}
    </>
  );
}

export default function SearchPage() {
  return (
    <AuthGuard>
      <TopBar title="Search" />
      <Suspense fallback={<PostSkeletonList count={3} />}>
        <SearchResults />
      </Suspense>
    </AuthGuard>
  );
}

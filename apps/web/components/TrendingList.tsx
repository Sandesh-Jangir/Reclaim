'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { TrendingHashtag } from '@reclaim/shared';
import { api } from '@/lib/api';
import { FlameIcon } from './icons';

/** Right-rail "Trending" card: top hashtags linking to /hashtag/<tag>. */
export function TrendingList({ limit = 8 }: { limit?: number }) {
  const [items, setItems] = useState<TrendingHashtag[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .trending()
      .then((res) => {
        if (!cancelled) setItems(res.hashtags);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (failed) return null; // rail is decorative — hide quietly on API errors

  return (
    <section className="card p-4" aria-label="Trending">
      <h2 className="flex items-center gap-2 text-lg font-bold">
        <FlameIcon className="h-5 w-5 text-brand-600 dark:text-brand-400" />
        Trending
      </h2>
      {!items ? (
        <div className="mt-3 space-y-3" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-8 w-full rounded-lg" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">No trending hashtags yet.</p>
      ) : (
        <ul className="mt-2">
          {items.slice(0, limit).map((t) => (
            <li key={t.tag}>
              <Link
                href={`/hashtag/${encodeURIComponent(t.tag)}`}
                className="-mx-2 flex items-center justify-between gap-2 rounded-lg px-2 py-2 transition-colors hover:bg-muted"
              >
                <span className="chip">#{t.tag}</span>
                <span className="text-xs tabular-nums text-muted-foreground">{t.count} posts</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Link href="/explore" className="link-underline mt-2 inline-block text-sm">
        Show more
      </Link>
    </section>
  );
}

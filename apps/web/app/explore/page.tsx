'use client';

import { AuthGuard } from '@/components/AuthGuard';
import { PostFeed } from '@/components/PostFeed';
import { TopBar } from '@/components/TopBar';
import { api } from '@/lib/api';

/** /explore — newest posts across everyone. */
export default function ExplorePage() {
  return (
    <AuthGuard>
      <TopBar title="Explore" />
      <PostFeed
        fetchPage={(cursor) => api.explore(cursor)}
        emptyTitle="Nothing to explore yet"
        emptyDescription="Posts from across Reclaim will show up here."
      />
    </AuthGuard>
  );
}

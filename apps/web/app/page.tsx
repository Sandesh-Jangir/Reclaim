'use client';

import { AuthGuard } from '@/components/AuthGuard';
import { PostFeed } from '@/components/PostFeed';
import { TopBar } from '@/components/TopBar';
import { api } from '@/lib/api';

/** Home — composer + personalized feed with cursor pagination. */
export default function HomePage() {
  return (
    <AuthGuard>
      <TopBar title="Home" />
      <PostFeed
        fetchPage={(cursor) => api.feed(cursor)}
        showComposer
        emptyTitle="Your feed is quiet"
        emptyDescription="Follow people or post something to get the conversation going."
      />
    </AuthGuard>
  );
}

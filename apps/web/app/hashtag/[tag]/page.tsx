'use client';

import { useParams } from 'next/navigation';
import { AuthGuard } from '@/components/AuthGuard';
import { PostFeed } from '@/components/PostFeed';
import { TopBar } from '@/components/TopBar';
import { api } from '@/lib/api';

/** /hashtag/[tag] — posts containing the hashtag. */
export default function HashtagPage() {
  const params = useParams<{ tag: string }>();
  const tag = params.tag;

  return (
    <AuthGuard>
      <TopBar title={`#${tag}`} showBack />
      <PostFeed
        key={tag}
        fetchPage={(cursor) => api.hashtag(tag, cursor)}
        emptyTitle={`No posts with #${tag} yet`}
        emptyDescription="Be the first to use this hashtag."
      />
    </AuthGuard>
  );
}

'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { ApiPost } from '@reclaim/shared';
import { AuthGuard } from '@/components/AuthGuard';
import { EmptyState } from '@/components/EmptyState';
import { PostCard } from '@/components/PostCard';
import { PostFeed } from '@/components/PostFeed';
import { PostSkeletonList } from '@/components/PostSkeleton';
import { TopBar } from '@/components/TopBar';
import { MessageCircleIcon } from '@/components/icons';
import { ApiError, api } from '@/lib/api';

function PostDetail({ id }: { id: string }) {
  const router = useRouter();
  const [post, setPost] = useState<ApiPost | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setPost(null);
    setError(null);
    api
      .post(id)
      .then((res) => {
        if (!cancelled) setPost(res);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof ApiError ? e.message : 'Failed to load post');
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (error) {
    return (
      <>
        <TopBar title="Post" showBack />
        <EmptyState
          icon={<MessageCircleIcon className="h-10 w-10" />}
          title="Post not found"
          description={error}
        />
      </>
    );
  }

  if (!post) {
    return (
      <>
        <TopBar title="Post" showBack />
        <PostSkeletonList count={2} />
      </>
    );
  }

  return (
    <>
      <TopBar title="Post" showBack />
      <PostCard
        post={post}
        onChanged={setPost}
        onDeleted={() => router.push('/')}
        className="!border-b-0"
      />
      <PostFeed
        fetchPage={(cursor) => api.replies(id, cursor)}
        showComposer
        composerParentId={id}
        emptyTitle="No replies yet"
        emptyDescription="Be the first to reply."
      />
    </>
  );
}

export default function PostPage() {
  const params = useParams<{ id: string }>();
  return (
    <AuthGuard>
      <PostDetail id={params.id} />
    </AuthGuard>
  );
}

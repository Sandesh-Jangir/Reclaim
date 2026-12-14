'use client';

import { useState } from 'react';
import type { ApiPost } from '@reclaim/shared';
import { ApiError, api } from '@/lib/api';
import { cx } from '@/lib/utils';
import { HeartIcon } from './icons';
import { useToast } from './Toast';

/**
 * Like toggle — optimistic, heart fills text-destructive and plays
 * animate-heart-burst when liking.
 */
export function LikeButton({
  post,
  onChanged,
}: {
  post: ApiPost;
  onChanged: (post: ApiPost) => void;
}) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [burst, setBurst] = useState(false);

  const toggle = async () => {
    if (busy) return;
    setBusy(true);
    const optimistic: ApiPost = {
      ...post,
      likedByMe: !post.likedByMe,
      likesCount: post.likesCount + (post.likedByMe ? -1 : 1),
    };
    onChanged(optimistic);
    if (!post.likedByMe) {
      setBurst(true);
      window.setTimeout(() => setBurst(false), 400);
    }
    try {
      const res = post.likedByMe ? await api.unlike(post.id) : await api.like(post.id);
      onChanged({ ...post, likedByMe: res.liked, likesCount: res.likesCount });
    } catch (e) {
      onChanged(post); // roll back
      toast(e instanceof ApiError ? e.message : 'Could not update like');
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={post.likedByMe}
      aria-label={`${post.likesCount} likes`}
      className={cx(
        'flex items-center gap-1.5 rounded-full px-2 py-1 transition-colors',
        post.likedByMe
          ? 'text-destructive'
          : 'text-muted-foreground hover:bg-destructive/10 hover:text-destructive',
      )}
    >
      <HeartIcon
        className={cx('h-[18px] w-[18px]', burst && 'animate-heart-burst')}
        fill={post.likedByMe ? 'currentColor' : 'none'}
      />
      <span className="text-xs tabular-nums">{post.likesCount}</span>
    </button>
  );
}

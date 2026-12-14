'use client';

import { useState } from 'react';
import type { ApiPost } from '@reclaim/shared';
import { ApiError, api } from '@/lib/api';
import { cx } from '@/lib/utils';
import { RepeatIcon } from './icons';
import { useToast } from './Toast';

/**
 * Repost toggle — optimistic, brand-colored when active. The API unwraps
 * repost rows, so post.id is always the original post's id.
 */
export function RepostButton({
  post,
  onChanged,
}: {
  post: ApiPost;
  onChanged: (post: ApiPost) => void;
}) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    if (busy) return;
    setBusy(true);
    const optimistic: ApiPost = {
      ...post,
      repostedByMe: !post.repostedByMe,
      repostsCount: post.repostsCount + (post.repostedByMe ? -1 : 1),
    };
    onChanged(optimistic);
    try {
      const res = post.repostedByMe ? await api.unrepost(post.id) : await api.repost(post.id);
      onChanged({ ...post, repostedByMe: res.reposted, repostsCount: res.repostsCount });
      if (res.reposted) toast('Reposted to your profile');
    } catch (e) {
      onChanged(post); // roll back
      toast(e instanceof ApiError ? e.message : 'Could not update repost');
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={post.repostedByMe}
      aria-label={`${post.repostsCount} reposts`}
      className={cx(
        'flex items-center gap-1.5 rounded-full px-2 py-1 transition-colors',
        post.repostedByMe
          ? 'text-brand-600 dark:text-brand-400'
          : 'text-muted-foreground hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-brand-950 dark:hover:text-brand-400',
      )}
    >
      <RepeatIcon className="h-[18px] w-[18px]" />
      <span className="text-xs tabular-nums">{post.repostsCount}</span>
    </button>
  );
}

'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { ApiPost } from '@reclaim/shared';
import { ApiError, api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { cx, timeAgo } from '@/lib/utils';
import { Avatar } from './Avatar';
import { LikeButton } from './LikeButton';
import { RepostButton } from './RepostButton';
import { RepostBanner } from './RepostBanner';
import { RichText } from './RichText';
import { MessageCircleIcon, ShareIcon, TrashIcon } from './icons';
import { useToast } from './Toast';

/**
 * PostCard — DESIGN.md §7 blueprint. Repost entries show a RepostBanner;
 * like/repost are optimistic; own posts get a danger delete button.
 */
export function PostCard({
  post: initial,
  onChanged,
  onDeleted,
  className,
}: {
  post: ApiPost;
  onChanged?: (post: ApiPost) => void;
  onDeleted?: (id: string) => void;
  className?: string;
}) {
  const [post, setPost] = useState<ApiPost>(initial);
  const { user } = useAuth();
  const toast = useToast();
  const isOwn = user?.id === post.author.id;

  const changed = (next: ApiPost) => {
    setPost(next);
    onChanged?.(next);
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/post/${post.id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast('Link copied to clipboard');
    } catch {
      toast('Could not copy link');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post? This cannot be undone.')) return;
    try {
      await api.deletePost(post.id);
      toast('Post deleted');
      onDeleted?.(post.id);
    } catch (e) {
      toast(e instanceof ApiError ? e.message : 'Could not delete post');
    }
  };

  return (
    <article
      className={cx(
        'animate-fade-in border-b border-border px-4 py-3 transition-colors hover:bg-muted/50',
        className,
      )}
    >
      {post.repostedBy && <RepostBanner user={post.repostedBy} />}
      <div className="flex gap-3">
        <Link
          href={`/${encodeURIComponent(post.author.username)}`}
          className="shrink-0"
          aria-label={post.author.displayName}
        >
          <Avatar user={post.author} size="md" />
        </Link>
        <div className="min-w-0 flex-1">
          <header className="flex items-center gap-1 text-sm">
            <Link
              href={`/${encodeURIComponent(post.author.username)}`}
              className="truncate font-bold hover:underline"
            >
              {post.author.displayName}
            </Link>
            <span className="truncate text-muted-foreground">@{post.author.username}</span>
            <span className="shrink-0 text-muted-foreground" aria-hidden="true">
              ·
            </span>
            <time dateTime={post.createdAt} className="shrink-0 text-muted-foreground">
              {timeAgo(post.createdAt)}
            </time>
            {isOwn && (
              <span className="ml-auto">
                <button
                  type="button"
                  aria-label="Delete post"
                  onClick={handleDelete}
                  className="icon-btn !h-8 !w-8 hover:!bg-destructive/10 hover:!text-destructive"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </span>
            )}
          </header>
          <div className="mt-0.5">
            <RichText content={post.content} />
          </div>
          <div className="mt-2 flex max-w-md items-center justify-between">
            <Link
              href={`/post/${post.id}`}
              aria-label={`${post.repliesCount} replies`}
              className="flex items-center gap-1.5 rounded-full px-2 py-1 text-muted-foreground transition-colors hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-brand-950 dark:hover:text-brand-400"
            >
              <MessageCircleIcon className="h-[18px] w-[18px]" />
              <span className="text-xs tabular-nums">{post.repliesCount}</span>
            </Link>
            <RepostButton post={post} onChanged={changed} />
            <LikeButton post={post} onChanged={changed} />
            <button
              type="button"
              onClick={handleShare}
              aria-label="Share post"
              className="flex items-center gap-1.5 rounded-full px-2 py-1 text-muted-foreground transition-colors hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-brand-950 dark:hover:text-brand-400"
            >
              <ShareIcon className="h-[18px] w-[18px]" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

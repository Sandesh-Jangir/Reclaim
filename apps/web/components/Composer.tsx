'use client';

import { useEffect, useRef, useState } from 'react';
import { MAX_POST_LENGTH } from '@reclaim/shared';
import type { ApiPost } from '@reclaim/shared';
import { ApiError, api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { cx } from '@/lib/utils';
import { Avatar } from './Avatar';
import { Spinner } from './Spinner';
import { useToast } from './Toast';

/**
 * Composer — auto-growing textarea with a live 280-char counter (turns
 * text-destructive past 260) and a Post button disabled when empty or over
 * the limit. New posts are appended optimistically via onPosted.
 */
export function Composer({
  parentId,
  onPosted,
  autoFocus,
  placeholder = "What are you reclaiming today?",
}: {
  parentId?: string;
  onPosted?: (post: ApiPost) => void;
  autoFocus?: boolean;
  placeholder?: string;
}) {
  const { user } = useAuth();
  const toast = useToast();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const remaining = MAX_POST_LENGTH - text.length;
  const overLimit = remaining < 0;
  const nearLimit = text.length > 260;

  // Auto-grow the textarea as the content grows.
  useEffect(() => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    }
  }, [text]);

  if (!user) return null;

  const submit = async () => {
    const content = text.trim();
    if (!content || overLimit || busy) return;
    setBusy(true);
    try {
      const post = await api.createPost({ content, ...(parentId ? { parentId } : {}) });
      setText('');
      onPosted?.(post);
      toast('Posted!');
    } catch (e) {
      toast(e instanceof ApiError ? e.message : 'Could not publish post');
    } finally {
      setBusy(false);
      textareaRef.current?.focus();
    }
  };

  return (
    <div className="card p-4">
      <div className="flex gap-3">
        <Avatar user={user} size="md" />
        <div className="min-w-0 flex-1">
          <textarea
            ref={textareaRef}
            value={text}
            rows={2}
            autoFocus={autoFocus}
            placeholder={placeholder}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') void submit();
            }}
            aria-label="Post content"
            className="input resize-none border-0 bg-transparent px-0 text-base ring-0 focus-visible:ring-0"
          />
          <div className="mt-2 flex items-center justify-between gap-3 border-t border-border pt-3">
            <span className="hidden text-xs text-muted-foreground sm:inline">
              #hashtags and @mentions are linked automatically
            </span>
            <div className="ml-auto flex items-center gap-3">
              <span
                aria-live="polite"
                className={cx(
                  'text-sm tabular-nums text-muted-foreground',
                  nearLimit && 'font-semibold text-destructive',
                )}
              >
                {remaining}
              </span>
              <button
                type="button"
                onClick={() => void submit()}
                disabled={busy || !text.trim() || overLimit}
                className="btn btn-primary btn-sm"
              >
                {busy ? <Spinner className="h-4 w-4" /> : 'Post'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

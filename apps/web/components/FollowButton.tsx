'use client';

import { useEffect, useState } from 'react';
import type { ApiUser } from '@reclaim/shared';
import { ApiError, api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { cx } from '@/lib/utils';
import { useToast } from './Toast';

/**
 * Follow / Following ↔ Unfollow (danger on hover). Hidden on your own profile.
 * The API toggles follow with a single POST and returns the new state.
 */
export function FollowButton({
  target,
  onChanged,
  className,
}: {
  target: ApiUser;
  onChanged?: (following: boolean, followersCount: number) => void;
  className?: string;
}) {
  const { user } = useAuth();
  const toast = useToast();
  const [following, setFollowing] = useState<boolean>(target.isFollowing ?? false);
  const [busy, setBusy] = useState(false);
  const [hover, setHover] = useState(false);

  useEffect(() => {
    setFollowing(target.isFollowing ?? false);
  }, [target.id, target.isFollowing]);

  if (!user || user.id === target.id) return null;

  const toggle = async () => {
    if (busy) return;
    setBusy(true);
    const next = !following;
    setFollowing(next);
    try {
      const res = await api.follow(target.username);
      setFollowing(res.following);
      onChanged?.(res.following, res.followersCount);
      toast(res.following ? `Following @${target.username}` : `Unfollowed @${target.username}`);
    } catch (e) {
      setFollowing(!next); // roll back
      toast(e instanceof ApiError ? e.message : 'Could not update follow');
    } finally {
      setBusy(false);
    }
  };

  const variant = following ? (hover ? 'btn-danger-ghost' : 'btn-ghost') : 'btn-primary';
  const label = following ? (hover ? 'Unfollow' : 'Following') : 'Follow';

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={following}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      className={cx('btn btn-sm', variant, className)}
    >
      {label}
    </button>
  );
}

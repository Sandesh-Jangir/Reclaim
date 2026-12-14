'use client';

import { useParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import type { UserProfile } from '@reclaim/shared';
import { AuthGuard } from '@/components/AuthGuard';
import { Avatar } from '@/components/Avatar';
import { EmptyState } from '@/components/EmptyState';
import { FollowButton } from '@/components/FollowButton';
import { PostFeed } from '@/components/PostFeed';
import { PostSkeletonList } from '@/components/PostSkeleton';
import { TopBar } from '@/components/TopBar';
import { UserIcon } from '@/components/icons';
import { ApiError, api } from '@/lib/api';
import { joinedLabel } from '@/lib/utils';

function ProfileContent({ username }: { username: string }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setProfile(null);
    setError(null);
    api
      .user(username)
      .then((res) => {
        if (!cancelled) setProfile(res);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof ApiError ? e.message : 'Failed to load profile');
      });
    return () => {
      cancelled = true;
    };
  }, [username]);

  const handleFollowChanged = useCallback((following: boolean, followersCount: number) => {
    setProfile((p) =>
      p ? { ...p, user: { ...p.user, isFollowing: following, followersCount } } : p,
    );
  }, []);

  if (error) {
    return (
      <>
        <TopBar title="Profile" showBack />
        <EmptyState
          icon={<UserIcon className="h-10 w-10" />}
          title="Profile not found"
          description={error}
        />
      </>
    );
  }

  if (!profile) {
    return (
      <>
        <TopBar title="Profile" showBack />
        <div className="h-32 bg-gradient-to-r from-brand-700 via-brand-600 to-brand-400" aria-hidden="true" />
        <div className="px-4">
          <div className="skeleton -mt-12 h-24 w-24 rounded-full border-4 border-background" />
          <div className="mt-3 space-y-2">
            <div className="skeleton h-5 w-40" />
            <div className="skeleton h-4 w-28" />
          </div>
        </div>
        <div className="mt-4">
          <PostSkeletonList count={2} />
        </div>
      </>
    );
  }

  const { user } = profile;

  return (
    <>
      <TopBar title={user.displayName} showBack />
      {/* Cover strip */}
      <div
        className="h-32 bg-gradient-to-r from-brand-700 via-brand-600 to-brand-400"
        aria-hidden="true"
      />
      <div className="px-4">
        <div className="flex items-start justify-between">
          <Avatar
            user={user}
            size="xl"
            className="-mt-12 border-4 border-background"
          />
          <div className="pt-3">
            <FollowButton target={user} onChanged={handleFollowChanged} />
          </div>
        </div>
        <h1 className="mt-2 text-xl font-bold">{user.displayName}</h1>
        <p className="text-sm text-muted-foreground">@{user.username}</p>
        {user.bio && <p className="mt-2 whitespace-pre-wrap break-words text-sm">{user.bio}</p>}
        <p className="mt-2 text-sm text-muted-foreground">
          Joined {joinedLabel(user.createdAt)}
        </p>
        <p className="mt-1 text-sm">
          <span className="font-bold tabular-nums">{user.followingCount}</span>{' '}
          <span className="text-muted-foreground">Following</span>
          <span className="mx-2 text-muted-foreground" aria-hidden="true">·</span>
          <span className="font-bold tabular-nums">{user.followersCount}</span>{' '}
          <span className="text-muted-foreground">Followers</span>
        </p>
      </div>
      <div className="mt-4 border-t border-border">
        <PostFeed
          key={username}
          fetchPage={async (cursor) => {
            const res = await api.user(username, cursor);
            return { items: res.posts, nextCursor: res.nextCursor };
          }}
          emptyTitle="No posts yet"
          emptyDescription={`@${user.username} hasn't posted anything yet.`}
        />
      </div>
    </>
  );
}

export default function ProfilePage() {
  const params = useParams<{ username: string }>();
  const username = params.username;
  return (
    <AuthGuard>
      <ProfileContent username={username} />
    </AuthGuard>
  );
}

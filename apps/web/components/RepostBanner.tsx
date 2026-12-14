import Link from 'next/link';
import type { ApiUser } from '@reclaim/shared';
import { RepeatIcon } from './icons';

/** "🔁 {name} reposted" banner above a repost feed entry. */
export function RepostBanner({ user }: { user: ApiUser }) {
  return (
    <div className="mb-1 flex items-center gap-1.5 pl-1 text-sm text-muted-foreground">
      <RepeatIcon className="h-4 w-4 shrink-0" />
      <Link href={`/${encodeURIComponent(user.username)}`} className="font-medium hover:underline">
        {user.displayName}
      </Link>
      <span>reposted</span>
    </div>
  );
}

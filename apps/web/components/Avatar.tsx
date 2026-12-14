import { avatarColor, cx, initials } from '@/lib/utils';

/**
 * Avatar — img when avatarUrl is set, otherwise initials on a deterministic
 * brand-colored circle. Sizes per DESIGN.md §7: sm 32 / md 40 / lg 48 / xl 96.
 */

export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';

const SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-24 w-24 text-3xl',
};

interface AvatarUser {
  displayName: string;
  username: string;
  avatarUrl: string | null;
}

export function Avatar({
  user,
  size = 'md',
  className,
}: {
  user: AvatarUser;
  size?: AvatarSize;
  className?: string;
}) {
  const sizeClass = SIZE_CLASSES[size];
  if (user.avatarUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={user.avatarUrl}
        alt={user.displayName}
        className={cx('shrink-0 rounded-full object-cover', sizeClass, className)}
      />
    );
  }
  return (
    <div
      aria-hidden="true"
      className={cx(
        'flex shrink-0 select-none items-center justify-center rounded-full font-semibold',
        sizeClass,
        avatarColor(user.username),
        className,
      )}
    >
      {initials(user.displayName)}
    </div>
  );
}

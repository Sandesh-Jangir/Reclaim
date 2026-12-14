'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { cx } from '@/lib/utils';
import { CompassIcon, HomeIcon, SearchIcon, UserIcon } from './icons';

/** Mobile fixed bottom nav — hidden on lg and up. */
export function BottomNav() {
  const pathname = usePathname();
  const { user } = useAuth();
  const profileHref = user ? `/${encodeURIComponent(user.username)}` : '/login';

  const items = [
    { href: '/', label: 'Home', Icon: HomeIcon },
    { href: '/explore', label: 'Explore', Icon: CompassIcon },
    { href: '/search', label: 'Search', Icon: SearchIcon },
    { href: profileHref, label: 'Profile', Icon: UserIcon },
  ];

  return (
    <nav
      aria-label="Mobile"
      className="fixed inset-x-0 bottom-0 z-sticky flex items-center justify-around border-t border-border bg-background/90 px-2 pb-[env(safe-area-inset-bottom)] pt-1 backdrop-blur lg:hidden"
    >
      {items.map(({ href, label, Icon }) => {
        const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
        return (
          <Link
            key={label}
            href={href}
            aria-label={label}
            aria-current={active ? 'page' : undefined}
            className={cx(
              'icon-btn',
              active && '!text-brand-600 dark:!text-brand-400',
            )}
          >
            <Icon className="h-6 w-6" />
          </Link>
        );
      })}
    </nav>
  );
}

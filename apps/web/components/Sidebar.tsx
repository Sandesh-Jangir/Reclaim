'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { cx } from '@/lib/utils';
import { Avatar } from './Avatar';
import { ThemeToggle } from './ThemeToggle';
import {
  CompassIcon,
  HomeIcon,
  LogOutIcon,
  LogoIcon,
  PenSquareIcon,
  SearchIcon,
  UserIcon,
} from './icons';

/** Desktop left sidebar — hidden below lg (mobile uses BottomNav). */
export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const profileHref = user ? `/${encodeURIComponent(user.username)}` : '/login';
  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  const navItems = [
    { href: '/', label: 'Home', Icon: HomeIcon },
    { href: '/explore', label: 'Explore', Icon: CompassIcon },
    { href: '/search', label: 'Search', Icon: SearchIcon },
    { href: profileHref, label: 'Profile', Icon: UserIcon, profile: true },
  ] as const;

  return (
    <aside className="sticky top-0 hidden h-screen w-[240px] shrink-0 flex-col py-4 pr-4 lg:flex">
      <Link href="/" className="mb-4 flex w-fit items-center gap-2 px-4" aria-label="Reclaim home">
        <LogoIcon className="h-8 w-8 text-brand-600 dark:text-brand-400" />
        <span className="text-2xl font-bold tracking-tight">Reclaim</span>
      </Link>

      <nav aria-label="Primary" className="flex flex-col gap-1">
        {navItems.map(({ href, label, Icon, ...rest }) => (
          <Link
            key={label}
            href={href}
            aria-current={isActive(href) ? 'page' : undefined}
            className={cx('nav-link', isActive(href) && 'nav-link-active')}
          >
            <Icon className="h-6 w-6" />
            <span>{label}</span>
            {'profile' in rest && rest.profile && user && (
              <span className="ml-auto truncate text-sm font-normal text-muted-foreground">
                @{user.username}
              </span>
            )}
          </Link>
        ))}
      </nav>

      <Link href="/" className="btn btn-primary btn-lg mt-6 w-full">
        <PenSquareIcon className="h-5 w-5" />
        Post
      </Link>

      <div className="mt-auto flex items-center gap-1 pt-4">
        <ThemeToggle />
        {user && (
          <Link
            href={profileHref}
            className="flex min-w-0 flex-1 items-center gap-2 rounded-full px-2 py-1 transition-colors hover:bg-muted"
          >
            <Avatar user={user} size="sm" />
            <span className="truncate text-sm text-muted-foreground">@{user.username}</span>
          </Link>
        )}
        <button
          type="button"
          aria-label="Log out"
          className="icon-btn"
          onClick={() => {
            logout();
            router.push('/login');
          }}
        >
          <LogOutIcon className="h-5 w-5" />
        </button>
      </div>
    </aside>
  );
}

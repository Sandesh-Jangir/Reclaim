'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { BottomNav } from './BottomNav';
import { SearchBar } from './SearchBar';
import { Sidebar } from './Sidebar';
import { TrendingList } from './TrendingList';

/**
 * App shell: auth pages render bare; everything else gets the 3-column
 * desktop layout (sticky Sidebar / bordered main max-w-feed / right rail
 * hidden below lg) plus the fixed mobile BottomNav.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = pathname === '/login' || pathname === '/signup';

  if (isAuthPage) return <>{children}</>;

  return (
    <div className="mx-auto flex w-full max-w-shell lg:px-6">
      <Sidebar />
      <main
        id="main"
        className="min-h-screen w-full max-w-feed border-border pb-20 lg:border-x lg:pb-0"
      >
        {children}
      </main>
      <aside className="sticky top-0 hidden h-screen w-[320px] shrink-0 space-y-4 overflow-y-auto py-4 pl-2 lg:block">
        <SearchBar />
        <TrendingList />
      </aside>
      <BottomNav />
    </div>
  );
}

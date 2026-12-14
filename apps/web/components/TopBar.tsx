'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeftIcon } from './icons';

/** Sticky top bar with page title and optional back button. */
export function TopBar({ title, showBack = false }: { title: string; showBack?: boolean }) {
  const router = useRouter();
  return (
    <header className="sticky top-0 z-sticky flex h-14 items-center gap-2 border-b border-border bg-background/80 px-4 backdrop-blur">
      {showBack && (
        <button
          type="button"
          aria-label="Back"
          className="icon-btn !h-9 !w-9"
          onClick={() => router.back()}
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </button>
      )}
      <h1 className="truncate text-lg font-bold">{title}</h1>
    </header>
  );
}

'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { cx } from '@/lib/utils';
import { SearchIcon } from './icons';

/** Pill search field that navigates to /search?q=… */
export function SearchBar({ initialQ = '', autoFocus }: { initialQ?: string; autoFocus?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState(initialQ);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const query = q.trim();
    if (!query) return;
    router.push(`/search?q=${encodeURIComponent(query)}`);
  };

  return (
    <form onSubmit={submit} role="search" className="relative">
      <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        type="search"
        value={q}
        autoFocus={autoFocus}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search Reclaim"
        aria-label="Search Reclaim"
        className={cx('input rounded-full pl-10')}
      />
    </form>
  );
}

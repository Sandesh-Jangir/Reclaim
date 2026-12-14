'use client';

import { useEffect, useState } from 'react';
import { cx } from '@/lib/utils';
import { MoonIcon, SunIcon } from './icons';

/**
 * Dark-mode toggle: flips the .dark class on <html> and persists
 * localStorage("reclaim-theme"). The layout's inline init script sets the
 * initial theme before hydration (no FOUC).
 */
export function ThemeToggle({ className }: { className?: string }) {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains('dark'));
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      window.localStorage.setItem('reclaim-theme', next ? 'dark' : 'light');
    } catch {
      /* ignore */
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={dark}
      className={cx('icon-btn', className)}
    >
      {dark ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
    </button>
  );
}

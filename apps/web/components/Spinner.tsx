import { cx } from '@/lib/utils';

/** Loading spinner. */
export function Spinner({ className }: { className?: string }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={cx(
        'inline-block h-5 w-5 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-brand-600',
        className,
      )}
    />
  );
}

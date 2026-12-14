import type { ReactNode } from 'react';

/** Centered empty state: icon + title + muted description + optional CTA. */
export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex animate-fade-in flex-col items-center gap-2 px-6 py-16 text-center">
      {icon && <div className="text-muted-foreground">{icon}</div>}
      <h2 className="text-lg font-bold">{title}</h2>
      {description && <p className="max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

import Link from 'next/link';
import { EmptyState } from '@/components/EmptyState';

export default function NotFound() {
  return (
    <EmptyState
      title="Page not found"
      description="This page doesn't exist or was moved."
      action={
        <Link href="/" className="btn btn-primary btn-sm">
          Back home
        </Link>
      }
    />
  );
}

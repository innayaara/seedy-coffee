import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export default function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-foam/60 p-10 text-center">
      <p className="font-serif text-lg font-semibold">{title}</p>
      {description && <p className="mx-auto mt-1 max-w-sm text-sm text-cocoa">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

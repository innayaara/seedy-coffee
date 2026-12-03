export default function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-2xl bg-sand ${className}`} />;
}

export function SkeletonGrid({
  count = 4,
  className = 'h-80',
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div
      className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
      role="status"
      aria-label="Memuat data"
    >
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className={className} />
      ))}
    </div>
  );
}

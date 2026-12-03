import type { ReactNode } from 'react';
import type { UseQueryResult } from '@tanstack/react-query';
import ErrorState from './ErrorState';
import Spinner from '@/components/ui/Spinner';

interface AsyncViewProps<T> {
  query: UseQueryResult<T>;
  /** Jika mengembalikan true, `empty` ditampilkan sebagai ganti children. */
  isEmpty?: (data: T) => boolean;
  empty?: ReactNode;
  loading?: ReactNode;
  children: (data: T) => ReactNode;
}

/** Pola loading / error / kosong / sukses yang seragam untuk semua tampilan data. */
export default function AsyncView<T>({
  query,
  isEmpty,
  empty,
  loading,
  children,
}: AsyncViewProps<T>) {
  if (query.isPending) return <>{loading ?? <Spinner />}</>;
  if (query.isError) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />;
  if (isEmpty?.(query.data)) return <>{empty}</>;
  return <>{children(query.data)}</>;
}

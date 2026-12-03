import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { PATHS } from '@/app/paths';
import Spinner from '@/components/ui/Spinner';
import ErrorState from '@/components/feedback/ErrorState';
import { useCurrentUser } from '@/features/auth/hooks';

/**
 * Hanya untuk UX. Penjagaan sebenarnya ada di backend (authenticate + authorize).
 */
export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const location = useLocation();
  const { data: user, isPending, isError, error, refetch } = useCurrentUser();

  if (isPending) return <Spinner label="Memeriksa sesi…" />;
  if (isError) return <ErrorState error={error} onRetry={() => void refetch()} />;
  if (!user) {
    return <Navigate to={PATHS.dashboard.login} replace state={{ from: location.pathname }} />;
  }
  return <>{children}</>;
}

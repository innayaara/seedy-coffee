import { Navigate, Outlet } from 'react-router-dom';
import { PATHS } from '@/app/paths';
import { useCurrentUser } from '@/features/auth/hooks';
import type { Role } from '@/features/auth/types';

/** Dipakai sebagai layout route: `<Route element={<RoleRoute allow={['admin']} />}>`. */
export default function RoleRoute({ allow }: { allow: Role[] }) {
  const { data: user } = useCurrentUser();

  if (!user || !allow.includes(user.role)) {
    return <Navigate to={PATHS.dashboard.orders} replace />;
  }
  return <Outlet />;
}

import { Link, Outlet, useNavigate } from 'react-router-dom';
import { ExternalLink, LogOut } from 'lucide-react';
import { PATHS } from '@/app/paths';
import Sidebar from '@/components/dashboard/Sidebar';
import { toast } from '@/components/ui/toast.store';
import { useCurrentUser, useLogout } from '@/features/auth/hooks';
import { getErrorMessage } from '@/lib/errorMessages';

export default function DashboardLayout() {
  const navigate = useNavigate();
  const { data: user } = useCurrentUser();
  const logout = useLogout();

  if (!user) return null; // ProtectedRoute sudah memastikan user ada

  const handleLogout = () =>
    logout.mutate(undefined, {
      onSuccess: () => navigate(PATHS.dashboard.login, { replace: true }),
      onError: (error) => toast.error(getErrorMessage(error)),
    });

  return (
    <div className="min-h-screen md:grid md:grid-cols-[15rem_1fr]">
      <aside className="bg-espresso p-4 text-cream md:sticky md:top-0 md:flex md:h-screen md:flex-col md:p-5">
        <div className="mb-4 flex items-center justify-between md:mb-8 md:block">
          <div>
            <p className="font-serif text-xl font-semibold tracking-[0.2em]">SEEDY</p>
            <p className="text-[0.55rem] tracking-[0.28em] text-cream/55 uppercase">Dashboard</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Keluar"
            className="rounded-full p-2 text-cream/75 hover:bg-cream/10 md:hidden"
          >
            <LogOut className="size-4" />
          </button>
        </div>

        <Sidebar role={user.role} />

        <div className="mt-auto hidden space-y-3 border-t border-cream/10 pt-4 md:block">
          <Link
            to={PATHS.home}
            target="_blank"
            className="flex items-center gap-2 text-xs text-cream/65 hover:text-cream"
          >
            <ExternalLink className="size-3.5" /> Lihat website
          </Link>
          <div>
            <p className="text-sm font-medium">{user.name}</p>
            <p className="text-xs text-cream/55">{user.role === 'admin' ? 'Admin' : 'Staf'}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={logout.isPending}
            className="flex w-full items-center gap-2 rounded-xl border border-cream/20 px-3 py-2 text-xs hover:bg-cream/10 disabled:opacity-60"
          >
            <LogOut className="size-3.5" /> Keluar
          </button>
        </div>
      </aside>

      <main className="min-w-0 p-4 sm:p-6 lg:p-9">
        <Outlet />
      </main>
    </div>
  );
}

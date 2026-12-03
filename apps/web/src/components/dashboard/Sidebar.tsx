import { NavLink } from 'react-router-dom';
import { ClipboardList, History, Image, LayoutGrid, Store, Tags } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { PATHS } from '@/app/paths';
import type { Role } from '@/features/auth/types';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  roles: Role[];
}

const ITEMS: NavItem[] = [
  {
    to: PATHS.dashboard.orders,
    label: 'Pesanan masuk',
    icon: ClipboardList,
    roles: ['staff', 'admin'],
  },
  {
    to: PATHS.dashboard.history,
    label: 'Riwayat pesanan',
    icon: History,
    roles: ['staff', 'admin'],
  },
  { to: PATHS.dashboard.admin.menus, label: 'Menu', icon: LayoutGrid, roles: ['admin'] },
  { to: PATHS.dashboard.admin.categories, label: 'Kategori', icon: Tags, roles: ['admin'] },
  { to: PATHS.dashboard.admin.promotions, label: 'Promosi', icon: Image, roles: ['admin'] },
  { to: PATHS.dashboard.admin.businessInfo, label: 'Info usaha', icon: Store, roles: ['admin'] },
];

export default function Sidebar({ role }: { role: Role }) {
  return (
    <nav
      aria-label="Navigasi dashboard"
      className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible"
    >
      {ITEMS.filter((item) => item.roles.includes(role)).map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition-colors ${
              isActive
                ? 'bg-cream text-espresso'
                : 'text-cream/75 hover:bg-cream/10 hover:text-cream'
            }`
          }
        >
          <item.icon className="size-4" strokeWidth={1.75} />
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}

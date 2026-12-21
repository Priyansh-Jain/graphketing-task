import clsx from 'clsx';
import { LayoutDashboard, Package, ReceiptText, Users } from 'lucide-react';
import { Suspense } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { PageLoader } from '@/components/ui/Spinner';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/orders', label: 'Orders', icon: ReceiptText },
  { to: '/admin/users', label: 'Users', icon: Users },
];

/**
 * The frame around the admin pages: the section links, then the page.
 * The links sit in a sidebar on large screens and in a scrollable row on small ones.
 */
export function AdminLayout() {
  return (
    <div className="grid gap-6 lg:grid-cols-[13rem_1fr] lg:items-start">
      <nav aria-label="Admin" className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
        <ul className="flex gap-1 lg:flex-col">
          {ADMIN_LINKS.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium',
                    isActive ? 'bg-brand-600 text-white' : 'text-slate-700 hover:bg-slate-200',
                  )
                }
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="min-w-0">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </div>
    </div>
  );
}

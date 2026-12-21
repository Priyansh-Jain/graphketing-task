import { ShoppingCart, Store } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { ButtonLink } from '@/components/ui/Button';
import { useCart } from '@/features/cart/hooks';
import { selectIsAuthenticated, useAuthStore } from '@/stores/authStore';
import { useUiStore } from '@/stores/uiStore';
import { AccountMenu } from './AccountMenu';

export function Header() {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:gap-6 sm:px-6">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
          <Store className="h-6 w-6 text-brand-600" aria-hidden="true" />
          Mini Store
        </Link>

        <nav aria-label="Main" className="flex-1">
          <NavLink
            to="/products"
            className={({ isActive }) =>
              `rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-100 ${
                isActive ? 'text-brand-700' : 'text-slate-700'
              }`
            }
          >
            Products
          </NavLink>
        </nav>

        <CartButton />

        {isAuthenticated ? (
          <AccountMenu />
        ) : (
          <div className="flex items-center gap-2">
            <ButtonLink to="/login" variant="ghost">
              Log in
            </ButtonLink>
            <ButtonLink to="/register" className="hidden sm:inline-flex">
              Sign up
            </ButtonLink>
          </div>
        )}
      </div>
    </header>
  );
}

/** The cart icon with the number of items on it. Opens the cart drawer. */
function CartButton() {
  const openCartDrawer = useUiStore((state) => state.openCartDrawer);
  const { data: cart } = useCart();
  const itemCount = cart?.itemCount ?? 0;

  return (
    <button
      type="button"
      onClick={openCartDrawer}
      aria-label={`Open cart, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
      className="relative flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100"
    >
      <ShoppingCart className="h-5 w-5" aria-hidden="true" />
      {itemCount > 0 && (
        <span
          aria-hidden="true"
          className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-xs font-semibold text-white"
        >
          {itemCount}
        </span>
      )}
    </button>
  );
}

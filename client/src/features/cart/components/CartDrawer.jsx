import { ShoppingCart } from 'lucide-react';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ButtonLink } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatMoney } from '@/lib/format';
import { useUiStore } from '@/stores/uiStore';
import { useCart } from '../hooks';
import { CartLineItem } from './CartLineItem';

/** The slide-over cart. It opens when something is added and from the header icon. */
export function CartDrawer() {
  const isOpen = useUiStore((state) => state.isCartDrawerOpen);
  const close = useUiStore((state) => state.closeCartDrawer);
  const { pathname } = useLocation();

  // Following a link inside the drawer (or anywhere else) closes it.
  useEffect(() => {
    close();
  }, [pathname, close]);

  return (
    <Drawer isOpen={isOpen} onClose={close} title="Your cart">
      <CartDrawerBody />
    </Drawer>
  );
}

function CartDrawerBody() {
  const { data: cart, isPending, isError, error, refetch } = useCart();

  if (isPending) {
    return (
      <div className="space-y-4 p-4">
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-4">
        <ErrorState error={error} onRetry={refetch} title="We could not load your cart" />
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="p-4">
        <EmptyState
          icon={ShoppingCart}
          title="Your cart is empty"
          description="Add something you like and it will show up here."
          action={<ButtonLink to="/products">Browse products</ButtonLink>}
        />
      </div>
    );
  }

  return (
    <>
      <ul className="flex-1 divide-y divide-slate-200 overflow-y-auto px-4">
        {cart.items.map((item) => (
          <CartLineItem key={item.product._id} item={item} />
        ))}
      </ul>

      <footer className="space-y-3 border-t border-slate-200 p-4">
        <div className="flex justify-between text-base font-semibold">
          <span>Subtotal</span>
          <span className="tabular-nums">{formatMoney(cart.subtotal)}</span>
        </div>
        <p className="text-sm text-slate-600">Shipping is added on the cart page.</p>
        <ButtonLink to="/checkout" size="lg" className="w-full">
          Checkout
        </ButtonLink>
        <ButtonLink to="/cart" variant="secondary" className="w-full">
          View cart
        </ButtonLink>
      </footer>
    </>
  );
}

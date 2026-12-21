import { formatMoney } from '@/lib/format';

function Row({ label, children }) {
  return (
    <div className="flex justify-between text-sm">
      <dt className="text-slate-600">{label}</dt>
      <dd className="font-medium tabular-nums">{children}</dd>
    </div>
  );
}

/**
 * Subtotal, shipping and total. Used for the cart, the checkout review and orders:
 * all three objects carry the same `{ subtotal, shipping, total }` (integer cents).
 */
export function PriceSummary({ subtotal, shipping, total }) {
  return (
    <dl className="space-y-2">
      <Row label="Subtotal">{formatMoney(subtotal)}</Row>
      <Row label="Shipping">{shipping === 0 ? 'Free' : formatMoney(shipping)}</Row>
      <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-semibold">
        <dt>Total</dt>
        <dd className="tabular-nums">{formatMoney(total)}</dd>
      </div>
    </dl>
  );
}

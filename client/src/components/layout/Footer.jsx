export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-2 px-4 py-6 text-sm text-slate-600 sm:px-6">
        <p>© {new Date().getFullYear()} Mini Store. A demo shop: no real orders are shipped.</p>
        <p>Payments run in Stripe test mode.</p>
      </div>
    </footer>
  );
}

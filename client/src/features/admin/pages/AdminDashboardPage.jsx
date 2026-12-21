import { CircleDollarSign, PackageMinus, ShoppingBag, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { ErrorState } from '@/components/ui/ErrorState';
import { PageHeader } from '@/components/ui/PageHeader';
import { Skeleton } from '@/components/ui/Skeleton';
import { ProductImage } from '@/features/products/components/ProductImage';
import { usePageTitle } from '@/hooks/usePageTitle';
import { LOW_STOCK_THRESHOLD } from '@/lib/constants';
import { formatMoney } from '@/lib/format';
import { RevenueChart } from '../components/RevenueChart';
import { StatCard } from '../components/StatCard';
import { useDashboardStats } from '../hooks';

export default function AdminDashboardPage() {
  usePageTitle('Admin dashboard');

  return (
    <>
      <PageHeader title="Dashboard" />
      <Dashboard />
    </>
  );
}

function Dashboard() {
  const { data: stats, isPending, isError, error, refetch } = useDashboardStats();

  if (isPending) return <DashboardSkeleton />;
  if (isError) return <ErrorState error={error} onRetry={refetch} />;

  const { totalRevenue, ordersToday, topProducts, lowStockProducts, revenueByDay } = stats;
  const recentRevenue = revenueByDay.reduce((sum, day) => sum + day.revenue, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Total revenue"
          value={formatMoney(totalRevenue)}
          hint="All paid orders"
          icon={CircleDollarSign}
        />
        <StatCard
          label={`Last ${revenueByDay.length} days`}
          value={formatMoney(recentRevenue)}
          hint="Revenue"
          icon={TrendingUp}
        />
        <StatCard
          label="Orders today"
          value={ordersToday}
          hint="Since midnight UTC"
          icon={ShoppingBag}
        />
        <StatCard
          label="Low stock"
          value={lowStockProducts.length}
          hint={`Products with fewer than ${LOW_STOCK_THRESHOLD} left`}
          icon={PackageMinus}
        />
      </div>

      <Panel title={`Revenue per day, last ${revenueByDay.length} days`}>
        <RevenueChart days={revenueByDay} />
      </Panel>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Top 5 selling products">
          {topProducts.length === 0 ? (
            <p className="text-sm text-slate-600">No sales yet.</p>
          ) : (
            <ol className="divide-y divide-slate-100">
              {topProducts.map((product, index) => (
                <li key={product.productId} className="flex items-center gap-3 py-2.5">
                  <span className="w-5 text-sm font-semibold text-slate-500">{index + 1}</span>
                  <div className="w-10 shrink-0">
                    <ProductImage src={product.image} alt="" size={40} />
                  </div>
                  <p className="min-w-0 flex-1 truncate text-sm font-medium">{product.name}</p>
                  <div className="text-right">
                    <p className="text-sm font-semibold tabular-nums">{product.unitsSold} sold</p>
                    <p className="text-xs tabular-nums text-slate-600">
                      {formatMoney(product.revenue)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </Panel>

        <Panel
          title="Low stock"
          action={
            <Link
              to="/admin/products"
              className="text-sm font-medium text-brand-700 hover:underline"
            >
              Restock
            </Link>
          }
        >
          {lowStockProducts.length === 0 ? (
            <p className="text-sm text-slate-600">Every product is well stocked.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {lowStockProducts.map((product) => (
                <li key={product._id} className="flex items-center gap-3 py-2.5">
                  <div className="w-10 shrink-0">
                    <ProductImage src={product.images[0]} alt="" size={40} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{product.name}</p>
                    <p className="text-xs text-slate-600">{product.sku}</p>
                  </div>
                  <Badge tone={product.stock === 0 ? 'danger' : 'warning'}>
                    {product.stock === 0 ? 'Sold out' : `${product.stock} left`}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}

function Panel({ title, action, children }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-28" />
        ))}
      </div>
      <Skeleton className="h-80" />
      <div className="grid gap-6 xl:grid-cols-2">
        <Skeleton className="h-72" />
        <Skeleton className="h-72" />
      </div>
    </div>
  );
}

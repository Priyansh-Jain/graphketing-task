import clsx from 'clsx';
import { PackageSearch, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { SearchBox } from '@/components/ui/SearchBox';
import { usePageTitle } from '@/hooks/usePageTitle';
import { ProductFilters } from '../components/ProductFilters';
import { ProductGrid, ProductGridSkeleton } from '../components/ProductGrid';
import { countActiveFilters, PAGE_SIZE, SORT_OPTIONS, toApiParams } from '../filters';
import { useProducts } from '../hooks';
import { useProductFilters } from '../useProductFilters';

export default function ProductListPage() {
  usePageTitle('Products');
  const { filters, setFilters, clearFilters } = useProductFilters();
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false); // phones and tablets only
  const activeFilterCount = countActiveFilters(filters);

  return (
    <>
      <PageHeader title="Products" />

      <div className="grid gap-6 lg:grid-cols-[15rem_1fr] lg:items-start">
        <aside aria-label="Filters">
          <Button
            variant="secondary"
            className="w-full lg:hidden"
            aria-expanded={isFilterPanelOpen}
            aria-controls="product-filters"
            onClick={() => setIsFilterPanelOpen((isOpen) => !isOpen)}
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Filters{activeFilterCount > 0 && ` (${activeFilterCount})`}
          </Button>

          <div
            id="product-filters"
            className={clsx(
              'rounded-xl border border-slate-200 bg-white p-4 max-lg:mt-3',
              !isFilterPanelOpen && 'max-lg:hidden',
            )}
          >
            <ProductFilters filters={filters} onChange={setFilters} />
            {activeFilterCount > 0 && (
              <Button variant="ghost" size="sm" className="mt-4 w-full" onClick={clearFilters}>
                Clear all filters
              </Button>
            )}
          </div>
        </aside>

        <section aria-label="Results" className="min-w-0">
          <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_auto]">
            <SearchBox
              value={filters.search}
              onSearch={(search) => setFilters({ search })}
              label="Search products"
              placeholder="Search by name or description"
            />
            <select
              aria-label="Sort by"
              value={filters.sort}
              onChange={(event) => setFilters({ sort: event.target.value })}
              className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <ProductResults
            filters={filters}
            onPageChange={(page) => setFilters({ page })}
            onClearFilters={clearFilters}
          />
        </section>
      </div>
    </>
  );
}

function ProductResults({ filters, onPageChange, onClearFilters }) {
  const { data, isPending, isError, error, refetch, isPlaceholderData } = useProducts(
    toApiParams(filters),
  );

  if (isPending) return <ProductGridSkeleton count={PAGE_SIZE} columns={3} />;
  if (isError) return <ErrorState error={error} onRetry={refetch} />;

  const { items: products, pagination } = data;

  if (products.length === 0) {
    return (
      <EmptyState
        icon={PackageSearch}
        title="No products match your filters"
        description="Try a different search term or remove some filters."
        action={
          <Button variant="secondary" onClick={onClearFilters}>
            Clear all filters
          </Button>
        }
      />
    );
  }

  return (
    <>
      <p className="mb-3 text-sm text-slate-600" role="status">
        {pagination.total} {pagination.total === 1 ? 'product' : 'products'}
      </p>

      {/* Dimmed while the next page or filter result is on its way. */}
      <div className={clsx('transition-opacity', isPlaceholderData && 'opacity-60')}>
        <ProductGrid products={products} columns={3} prioritizeFirstRow />
      </div>

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        onPageChange={(page) => {
          onPageChange(page);
          window.scrollTo({ top: 0 });
        }}
      />
    </>
  );
}

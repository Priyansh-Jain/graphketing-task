import { PackageSearch, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { Button, ButtonLink } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { SearchBox } from '@/components/ui/SearchBox';
import { Table, TableSkeleton, Td, Th } from '@/components/ui/Table';
import { ProductImage } from '@/features/products/components/ProductImage';
import { useCategories, useProducts } from '@/features/products/hooks';
import { usePageParam } from '@/hooks/usePageParam';
import { usePageTitle } from '@/hooks/usePageTitle';
import { activeFilters, useUrlFilters } from '@/hooks/useUrlFilters';
import { getErrorMessage } from '@/lib/errors';
import { formatMoney } from '@/lib/format';
import { StockEditor } from '../components/StockEditor';
import { useDeleteProduct } from '../hooks';

const PRODUCTS_PER_PAGE = 10;

export default function AdminProductsPage() {
  usePageTitle('Admin · Products');
  const [filters, setFilters] = useUrlFilters(['search', 'category']);
  const { data: categories } = useCategories();

  return (
    <>
      <PageHeader
        title="Products"
        action={
          <ButtonLink to="/admin/products/new">
            <Plus className="h-4 w-4" aria-hidden="true" />
            New product
          </ButtonLink>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_14rem]">
        <SearchBox
          value={filters.search}
          onSearch={(search) => setFilters({ search })}
          label="Search products"
          placeholder="Search by name or description"
        />
        <select
          aria-label="Filter by category"
          value={filters.category}
          onChange={(event) => setFilters({ category: event.target.value })}
          className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
        >
          <option value="">All categories</option>
          {categories?.map((category) => (
            <option key={category._id} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <ProductTable filters={filters} />
    </>
  );
}

function ProductTable({ filters }) {
  const [page, setPage] = usePageParam();
  const [productToDelete, setProductToDelete] = useState(null);
  const deleteProduct = useDeleteProduct();
  const { data, isPending, isError, error, refetch } = useProducts({
    ...activeFilters(filters),
    page,
    limit: PRODUCTS_PER_PAGE,
  });

  if (isPending) return <TableSkeleton rows={PRODUCTS_PER_PAGE} />;
  if (isError) return <ErrorState error={error} onRetry={refetch} />;

  const { items: products, pagination } = data;

  if (products.length === 0) {
    return (
      <EmptyState
        icon={PackageSearch}
        title="No products found"
        description="Try a different search, or add a new product."
      />
    );
  }

  const handleDelete = () =>
    deleteProduct.mutate(productToDelete._id, {
      onSuccess: () => toast.success(`"${productToDelete.name}" was deleted`),
      onError: (deleteError) => toast.error(getErrorMessage(deleteError)),
      onSettled: () => setProductToDelete(null),
    });

  return (
    <>
      <Table label="Products">
        <thead>
          <tr>
            <Th>Product</Th>
            <Th>Category</Th>
            <Th className="text-right">Price</Th>
            <Th>Stock</Th>
            <Th className="text-right">Actions</Th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product._id}>
              <Td>
                <div className="flex items-center gap-3">
                  <div className="w-10 shrink-0">
                    <ProductImage src={product.images[0]} alt="" size={40} />
                  </div>
                  <div>
                    <Link
                      to={`/products/${product.slug}`}
                      className="block max-w-64 truncate font-medium hover:underline"
                    >
                      {product.name}
                    </Link>
                    <p className="text-xs text-slate-600">{product.sku}</p>
                  </div>
                </div>
              </Td>
              <Td>{product.category.name}</Td>
              <Td className="text-right tabular-nums">{formatMoney(product.price)}</Td>
              <Td>
                <StockEditor product={product} />
              </Td>
              <Td>
                <div className="flex justify-end gap-1">
                  <ButtonLink
                    to={`/admin/products/${product.slug}/edit`}
                    variant="ghost"
                    size="sm"
                    aria-label={`Edit ${product.name}`}
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                    Edit
                  </ButtonLink>
                  <Button
                    variant="dangerGhost"
                    size="sm"
                    aria-label={`Delete ${product.name}`}
                    onClick={() => setProductToDelete(product)}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Delete
                  </Button>
                </div>
              </Td>
            </tr>
          ))}
        </tbody>
      </Table>

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        onPageChange={setPage}
      />

      <ConfirmDialog
        isOpen={productToDelete !== null}
        title={`Delete "${productToDelete?.name}"?`}
        description="The product disappears from the store. Past orders that contain it are not affected."
        confirmLabel="Delete product"
        isConfirming={deleteProduct.isPending}
        onConfirm={handleDelete}
        onCancel={() => setProductToDelete(null)}
      />
    </>
  );
}

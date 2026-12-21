import { useParams } from 'react-router-dom';
import { ErrorState } from '@/components/ui/ErrorState';
import { PageHeader } from '@/components/ui/PageHeader';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCategories, useProduct } from '@/features/products/hooks';
import { usePageTitle } from '@/hooks/usePageTitle';
import { ProductForm } from '../components/ProductForm';

/** One page for two routes: /admin/products/new and /admin/products/:slug/edit. */
export default function AdminProductFormPage() {
  const { slug } = useParams();

  return <div className="max-w-3xl">{slug ? <EditProduct slug={slug} /> : <NewProduct />}</div>;
}

function NewProduct() {
  usePageTitle('Admin · New product');
  const { isPending } = useCategories();

  return (
    <>
      <PageHeader title="New product" />
      {/* The form needs the category list for its dropdown. */}
      {isPending ? <Skeleton className="h-[36rem] w-full" /> : <ProductForm />}
    </>
  );
}

function EditProduct({ slug }) {
  usePageTitle('Admin · Edit product');
  const { isPending: isLoadingCategories } = useCategories();
  const { data: product, isPending, isError, error, refetch } = useProduct(slug);

  return (
    <>
      <PageHeader title="Edit product" description={product?.name} />
      {isPending || isLoadingCategories ? (
        <Skeleton className="h-[36rem] w-full" />
      ) : isError ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : (
        // `key` gives the form a fresh start if a different product is opened.
        <ProductForm key={product._id} product={product} />
      )}
    </>
  );
}

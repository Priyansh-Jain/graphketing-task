import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCategories } from '@/features/products/hooks';

/** "Shop by category": one link per category to the filtered product list. */
export function CategoryLinks() {
  const { data: categories, isPending, isError } = useCategories();

  // The home page still works without this section, so a failure only hides it.
  if (isError) return null;

  return (
    <section aria-labelledby="categories-heading" className="mt-10">
      <h2 id="categories-heading" className="mb-4 text-xl font-bold tracking-tight">
        Shop by category
      </h2>

      {isPending ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-3">
          {categories.map((category) => (
            <li key={category._id}>
              <Link
                to={`/products?category=${category.slug}`}
                className="group flex h-20 items-center justify-between rounded-xl border border-slate-200 bg-white px-5 font-semibold transition-colors hover:border-brand-600 hover:text-brand-700"
              >
                {category.name}
                <ArrowRight
                  className="h-5 w-5 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-brand-700"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

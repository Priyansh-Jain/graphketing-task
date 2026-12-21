import { ButtonLink } from '@/components/ui/Button';
import { usePageTitle } from '@/hooks/usePageTitle';
import { CategoryLinks } from '../components/CategoryLinks';
import { FeaturedProducts } from '../components/FeaturedProducts';

export default function HomePage() {
  usePageTitle();

  return (
    <>
      <section className="rounded-2xl bg-brand-700 px-6 py-10 text-white sm:px-10 sm:py-14">
        <h1 className="max-w-xl text-3xl font-bold tracking-tight sm:text-4xl">
          Everyday essentials, delivered to your door
        </h1>
        <p className="mt-3 max-w-xl text-brand-100">
          Electronics, fashion and home goods at honest prices. Free shipping on orders over $50.
        </p>
        <ButtonLink to="/products" size="lg" variant="secondary" className="mt-6">
          Shop all products
        </ButtonLink>
      </section>

      <CategoryLinks />
      <FeaturedProducts />
    </>
  );
}

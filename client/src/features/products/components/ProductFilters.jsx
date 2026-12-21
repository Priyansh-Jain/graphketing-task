import { Skeleton } from '@/components/ui/Skeleton';
import { RATING_OPTIONS } from '../filters';
import { useCategories } from '../hooks';
import { PriceRangeForm } from './PriceRangeForm';

function FilterGroup({ title, children }) {
  return (
    <fieldset className="border-b border-slate-200 py-4 first:pt-0 last:border-b-0 last:pb-0">
      <legend className="mb-2 text-sm font-semibold text-slate-900">{title}</legend>
      {children}
    </fieldset>
  );
}

function RadioOption({ name, label, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 py-1 text-sm text-slate-700">
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 accent-brand-600"
      />
      {label}
    </label>
  );
}

/**
 * The filter panel of the product list: category, price range, rating and stock.
 * It does not hold any state: it shows `filters` and reports changes through `onChange`.
 */
export function ProductFilters({ filters, onChange }) {
  const { data: categories, isPending } = useCategories();

  return (
    <div>
      <FilterGroup title="Category">
        {isPending ? (
          <Skeleton className="h-24 w-full" />
        ) : (
          <>
            <RadioOption
              name="category"
              label="All categories"
              checked={filters.category === ''}
              onChange={() => onChange({ category: '' })}
            />
            {categories?.map((category) => (
              <RadioOption
                key={category._id}
                name="category"
                label={category.name}
                checked={filters.category === category.slug}
                onChange={() => onChange({ category: category.slug })}
              />
            ))}
          </>
        )}
      </FilterGroup>

      <FilterGroup title="Price">
        <PriceRangeForm
          minPrice={filters.minPrice}
          maxPrice={filters.maxPrice}
          onApply={onChange}
        />
      </FilterGroup>

      <FilterGroup title="Rating">
        <RadioOption
          name="minRating"
          label="Any rating"
          checked={filters.minRating === 0}
          onChange={() => onChange({ minRating: 0 })}
        />
        {RATING_OPTIONS.map((rating) => (
          <RadioOption
            key={rating}
            name="minRating"
            label={`${rating} ${rating === 1 ? 'star' : 'stars'} & up`}
            checked={filters.minRating === rating}
            onChange={() => onChange({ minRating: rating })}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Availability">
        <label className="flex cursor-pointer items-center gap-2 py-1 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={filters.inStock}
            onChange={(event) => onChange({ inStock: event.target.checked })}
            className="h-4 w-4 rounded accent-brand-600"
          />
          In stock only
        </label>
      </FilterGroup>
    </div>
  );
}

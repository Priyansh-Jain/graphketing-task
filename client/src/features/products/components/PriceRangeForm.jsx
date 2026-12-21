import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { DOLLAR_AMOUNT_PATTERN, dollarsToCents } from '@/lib/money';

const optionalPrice = z
  .string()
  .trim()
  .refine((value) => value === '' || DOLLAR_AMOUNT_PATTERN.test(value), 'Enter a price like 25');

const priceRangeSchema = z
  .object({ minPrice: optionalPrice, maxPrice: optionalPrice })
  .refine(
    ({ minPrice, maxPrice }) =>
      !minPrice || !maxPrice || dollarsToCents(minPrice) <= dollarsToCents(maxPrice),
    { message: 'Max must not be below min', path: ['maxPrice'] },
  );

/** "Min – Max" price inputs (in dollars). The filter is applied when the form is submitted. */
export function PriceRangeForm({ minPrice, maxPrice, onApply }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(priceRangeSchema), defaultValues: { minPrice, maxPrice } });

  // Follow the URL when it changes from outside (back button, "Clear filters").
  useEffect(() => reset({ minPrice, maxPrice }), [minPrice, maxPrice, reset]);

  return (
    <form onSubmit={handleSubmit(onApply)} noValidate>
      <div className="grid grid-cols-2 gap-2">
        <Input
          label="Min ($)"
          inputMode="decimal"
          placeholder="0"
          error={errors.minPrice?.message}
          {...register('minPrice')}
        />
        <Input
          label="Max ($)"
          inputMode="decimal"
          placeholder="Any"
          error={errors.maxPrice?.message}
          {...register('maxPrice')}
        />
      </div>
      <Button type="submit" variant="secondary" size="sm" className="mt-2 w-full">
        Apply price
      </Button>
    </form>
  );
}

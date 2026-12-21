import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { getErrorMessage } from '@/lib/errors';
import { useUpdateStock } from '../hooks';

const stockSchema = z.object({
  stock: z
    .number({ invalid_type_error: 'Enter a number' })
    .int('Whole numbers only')
    .min(0, 'Cannot be negative'),
});

/**
 * The stock cell of the admin product table: type a new number and save,
 * without leaving the table. The "Save" button appears once the number differs.
 */
export function StockEditor({ product }) {
  const updateStock = useUpdateStock();
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(stockSchema),
    // `values` keeps the input in step with the server, for example after an order lowers the stock.
    values: { stock: product.stock },
  });

  const onSubmit = ({ stock }) =>
    updateStock.mutate(
      { productId: product._id, stock },
      {
        onSuccess: () => toast.success(`Stock of "${product.name}" set to ${stock}`),
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="flex items-center gap-2">
        <input
          type="number"
          min="0"
          step="1"
          aria-label={`Stock of ${product.name}`}
          aria-invalid={errors.stock ? true : undefined}
          className="h-9 w-20 rounded-lg border border-slate-300 px-2 text-sm tabular-nums"
          {...register('stock', { valueAsNumber: true })}
        />
        {isDirty && (
          <Button type="submit" size="sm" isLoading={updateStock.isPending}>
            Save
          </Button>
        )}
      </div>
      {errors.stock && (
        <p role="alert" className="mt-1 text-xs text-red-700">
          {errors.stock.message}
        </p>
      )}
    </form>
  );
}

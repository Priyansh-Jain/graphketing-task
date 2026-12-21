import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { Button, ButtonLink } from '@/components/ui/Button';
import { FormError } from '@/components/ui/FormError';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { useCategories } from '@/features/products/hooks';
import { applyServerErrors } from '@/lib/errors';
import { useSaveProduct } from '../hooks';
import { productFormSchema, toApiProduct, toFormValues } from '../productForm';
import { ImageUploader } from './ImageUploader';

/**
 * Creates a product, or edits `product` when one is passed.
 * @param {{ product?: object }} props
 */
export function ProductForm({ product }) {
  const isEditing = Boolean(product);
  const navigate = useNavigate();
  const { data: categories } = useCategories();
  const saveProduct = useSaveProduct(product?._id);

  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(productFormSchema), defaultValues: toFormValues(product) });

  const onSubmit = (values) =>
    saveProduct.mutate(toApiProduct(values), {
      onSuccess: (savedProduct) => {
        toast.success(isEditing ? 'Product updated' : `"${savedProduct.name}" was created`);
        navigate('/admin/products');
      },
      onError: (error) => applyServerErrors(error, setError),
    });

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <FormError message={errors.root?.server?.message} />

      <Input label="Name" error={errors.name?.message} {...register('name')} />

      <Input
        label="URL slug (optional)"
        hint="The last part of the product's address, for example wireless-headphones. Leave empty to generate it from the name."
        error={errors.slug?.message}
        {...register('slug')}
      />

      <Textarea
        label="Description"
        rows={5}
        error={errors.description?.message}
        {...register('description')}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Price (USD)"
          inputMode="decimal"
          placeholder="19.99"
          error={errors.price?.message}
          {...register('price')}
        />
        <Input
          label="Stock"
          type="number"
          min="0"
          step="1"
          error={errors.stock?.message}
          {...register('stock', { valueAsNumber: true })}
        />
        <Select label="Category" error={errors.category?.message} {...register('category')}>
          <option value="">Choose a category</option>
          {categories?.map((category) => (
            <option key={category._id} value={category._id}>
              {category.name}
            </option>
          ))}
        </Select>
        <Input
          label="SKU"
          hint="A unique stock code, for example ELEC-0042."
          error={errors.sku?.message}
          {...register('sku')}
        />
      </div>

      <Controller
        control={control}
        name="images"
        render={({ field }) => (
          <ImageUploader
            value={field.value}
            onChange={field.onChange}
            error={errors.images?.message}
          />
        )}
      />

      <div className="flex gap-3 border-t border-slate-200 pt-5">
        <Button type="submit" isLoading={saveProduct.isPending}>
          {isEditing ? 'Save changes' : 'Create product'}
        </Button>
        <ButtonLink to="/admin/products" variant="secondary">
          Cancel
        </ButtonLink>
      </div>
    </form>
  );
}

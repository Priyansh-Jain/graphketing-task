import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { AddressFields } from '@/components/forms/AddressFields';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { addressSchema, EMPTY_ADDRESS } from '@/lib/validation';
import { selectUser, useAuthStore } from '@/stores/authStore';

const shippingAddressSchema = addressSchema.extend({
  fullName: z.string().trim().min(2, 'Full name is required').max(80),
});

/**
 * Checkout step 1: where should the order go?
 * Starts from the address saved in the profile, or from what was entered before.
 */
export function AddressStep({ initialAddress, onContinue }) {
  const user = useAuthStore(selectUser);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(shippingAddressSchema),
    defaultValues: initialAddress ?? { ...EMPTY_ADDRESS, ...user.address, fullName: user.name },
  });

  return (
    <form
      onSubmit={handleSubmit(onContinue)}
      noValidate
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <h2 className="mb-4 text-lg font-semibold">Shipping address</h2>

      <div className="space-y-4">
        <Input
          label="Full name"
          autoComplete="name"
          error={errors.fullName?.message}
          {...register('fullName')}
        />
        <AddressFields register={register} errors={errors} />
      </div>

      <Button type="submit" size="lg" className="mt-6 w-full sm:w-auto">
        Continue to review
      </Button>
    </form>
  );
}

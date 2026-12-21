import { Input } from '@/components/ui/Input';

/**
 * The address inputs, shared by the profile page and the checkout.
 * Pass `register` and `errors` from the React Hook Form that owns them.
 */
export function AddressFields({ register, errors }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Input
        label="Address line 1"
        autoComplete="address-line1"
        className="sm:col-span-2"
        error={errors.line1?.message}
        {...register('line1')}
      />
      <Input
        label="Address line 2 (optional)"
        autoComplete="address-line2"
        className="sm:col-span-2"
        error={errors.line2?.message}
        {...register('line2')}
      />
      <Input
        label="City"
        autoComplete="address-level2"
        error={errors.city?.message}
        {...register('city')}
      />
      <Input
        label="State"
        autoComplete="address-level1"
        error={errors.state?.message}
        {...register('state')}
      />
      <Input
        label="Postal code"
        autoComplete="postal-code"
        error={errors.postalCode?.message}
        {...register('postalCode')}
      />
      <Input
        label="Country"
        autoComplete="country-name"
        error={errors.country?.message}
        {...register('country')}
      />
    </div>
  );
}

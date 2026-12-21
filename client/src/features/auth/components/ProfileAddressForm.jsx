import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { AddressFields } from '@/components/forms/AddressFields';
import { Button } from '@/components/ui/Button';
import { FormError } from '@/components/ui/FormError';
import { applyServerErrors } from '@/lib/errors';
import { addressSchema, EMPTY_ADDRESS } from '@/lib/validation';
import { selectUser, useAuthStore } from '@/stores/authStore';
import { useUpdateProfile } from '../hooks';

export function ProfileAddressForm() {
  const user = useAuthStore(selectUser);
  const updateProfile = useUpdateProfile();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
    reset,
  } = useForm({
    resolver: zodResolver(addressSchema),
    defaultValues: { ...EMPTY_ADDRESS, ...user.address },
  });

  const onSubmit = (address) =>
    updateProfile.mutate(
      { address },
      {
        onSuccess: (updatedUser) => {
          reset({ ...EMPTY_ADDRESS, ...updatedUser.address });
          toast.success('Address saved');
        },
        onError: (error) => applyServerErrors(error, setError),
      },
    );

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <FormError message={errors.root?.server?.message} />
      <AddressFields register={register} errors={errors} />
      <Button type="submit" disabled={!isDirty} isLoading={updateProfile.isPending}>
        Save address
      </Button>
    </form>
  );
}

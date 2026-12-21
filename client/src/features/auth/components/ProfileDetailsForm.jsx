import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { FormError } from '@/components/ui/FormError';
import { Input } from '@/components/ui/Input';
import { applyServerErrors } from '@/lib/errors';
import { selectUser, useAuthStore } from '@/stores/authStore';
import { useUpdateProfile } from '../hooks';
import { profileSchema } from '../schemas';

export function ProfileDetailsForm() {
  const user = useAuthStore(selectUser);
  const updateProfile = useUpdateProfile();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
    reset,
  } = useForm({ resolver: zodResolver(profileSchema), defaultValues: { name: user.name } });

  const onSubmit = (values) =>
    updateProfile.mutate(values, {
      onSuccess: (updatedUser) => {
        reset({ name: updatedUser.name });
        toast.success('Profile updated');
      },
      onError: (error) => applyServerErrors(error, setError),
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <FormError message={errors.root?.server?.message} />
      <Input
        label="Full name"
        autoComplete="name"
        error={errors.name?.message}
        {...register('name')}
      />
      <Input
        label="Email"
        value={user.email}
        disabled
        readOnly
        hint="Your email cannot be changed."
      />
      <Button type="submit" disabled={!isDirty} isLoading={updateProfile.isPending}>
        Save changes
      </Button>
    </form>
  );
}

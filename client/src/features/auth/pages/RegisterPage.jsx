import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { FormError } from '@/components/ui/FormError';
import { Input } from '@/components/ui/Input';
import { usePageTitle } from '@/hooks/usePageTitle';
import { applyServerErrors } from '@/lib/errors';
import { AuthCard } from '../components/AuthCard';
import { useRegister } from '../hooks';
import { registerSchema } from '../schemas';

export default function RegisterPage() {
  usePageTitle('Create account');
  const location = useLocation();
  const registerAccount = useRegister();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(registerSchema) });

  // After a successful registration the <GuestOnly> route guard redirects away from this page.
  const onSubmit = ({ name, email, password }) =>
    registerAccount.mutate(
      { name, email, password },
      {
        onSuccess: ({ user }) => toast.success(`Welcome, ${user.name}!`),
        onError: (error) => applyServerErrors(error, setError),
      },
    );

  return (
    <AuthCard
      title="Create your account"
      subtitle="Track orders, check out faster and review what you buy."
      footer={
        <>
          Already have an account?{' '}
          <Link
            to="/login"
            state={location.state}
            className="font-medium text-brand-700 hover:underline"
          >
            Log in
          </Link>
        </>
      }
    >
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
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters."
          error={errors.password?.message}
          {...register('password')}
        />
        <Input
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button type="submit" className="w-full" isLoading={registerAccount.isPending}>
          Create account
        </Button>
      </form>
    </AuthCard>
  );
}

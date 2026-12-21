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
import { useLogin } from '../hooks';
import { loginSchema } from '../schemas';

export default function LoginPage() {
  usePageTitle('Log in');
  const location = useLocation();
  const login = useLogin();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema) });

  // After a successful login the <GuestOnly> route guard redirects away from this page.
  const onSubmit = (credentials) =>
    login.mutate(credentials, {
      onSuccess: ({ user }) => toast.success(`Welcome back, ${user.name}!`),
      onError: (error) => applyServerErrors(error, setError),
    });

  return (
    <AuthCard
      title="Log in"
      subtitle="Welcome back. Your cart is waiting."
      footer={
        <>
          New here?{' '}
          <Link
            to="/register"
            state={location.state}
            className="font-medium text-brand-700 hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormError message={errors.root?.server?.message} />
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
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" className="w-full" isLoading={login.isPending}>
          Log in
        </Button>
      </form>
    </AuthCard>
  );
}

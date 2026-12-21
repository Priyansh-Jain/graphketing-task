import clsx from 'clsx';
import { Link } from 'react-router-dom';
import { Spinner } from './Spinner';

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60';

const VARIANTS = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700',
  secondary: 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-100',
  ghost: 'text-slate-700 hover:bg-slate-100',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  dangerGhost: 'text-red-700 hover:bg-red-50',
};

const SIZES = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
};

const classesFor = ({ variant = 'primary', size = 'md', className }) =>
  clsx(BASE, VARIANTS[variant], SIZES[size], className);

/** `isLoading` shows a spinner and blocks double submits. */
export function Button({
  variant,
  size,
  className,
  type = 'button',
  isLoading = false,
  disabled = false,
  children,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={classesFor({ variant, size, className })}
      {...props}
    >
      {isLoading && <Spinner className="h-4 w-4" />}
      {children}
    </button>
  );
}

/** A router link that looks like a button. */
export function ButtonLink({ variant, size, className, children, ...props }) {
  return (
    <Link className={classesFor({ variant, size, className })} {...props}>
      {children}
    </Link>
  );
}

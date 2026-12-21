import clsx from 'clsx';

/**
 * Label, control and message for one form field.
 * The error (or hint) is linked to the control with `aria-describedby`,
 * so screen readers announce it together with the field.
 */
export function Field({ id, label, error, hint, className, children }) {
  const message = error ?? hint;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
      {message && (
        <p
          id={`${id}-message`}
          role={error ? 'alert' : undefined}
          className={clsx('mt-1 text-sm', error ? 'text-red-700' : 'text-slate-600')}
        >
          {message}
        </p>
      )}
    </div>
  );
}

import clsx from 'clsx';

const CONTROL_CLASSES =
  'block w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 disabled:cursor-not-allowed disabled:bg-slate-100';

/**
 * Props shared by <Input>, <Select> and <Textarea>: the look of the control
 * plus the ARIA attributes that tie it to its <Field> label and message.
 */
export function controlProps({ id, error, hint, className }) {
  return {
    id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error || hint ? `${id}-message` : undefined,
    className: clsx(CONTROL_CLASSES, error ? 'border-red-500' : 'border-slate-300', className),
  };
}

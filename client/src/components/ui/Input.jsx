import { forwardRef, useId } from 'react';
import { Field } from './Field';
import { controlProps } from './fieldProps';

/**
 * Labelled text input. Works directly with React Hook Form:
 * `<Input label="Email" error={errors.email?.message} {...register('email')} />`
 */
export const Input = forwardRef(function Input(
  { label, error, hint, className, id: providedId, ...props },
  ref,
) {
  const generatedId = useId();
  const id = providedId ?? generatedId;

  return (
    <Field id={id} label={label} error={error} hint={hint} className={className}>
      <input ref={ref} {...controlProps({ id, error, hint })} {...props} />
    </Field>
  );
});

import { forwardRef, useId } from 'react';
import { Field } from './Field';
import { controlProps } from './fieldProps';

export const Textarea = forwardRef(function Textarea(
  { label, error, hint, className, id: providedId, rows = 4, ...props },
  ref,
) {
  const generatedId = useId();
  const id = providedId ?? generatedId;

  return (
    <Field id={id} label={label} error={error} hint={hint} className={className}>
      <textarea ref={ref} rows={rows} {...controlProps({ id, error, hint })} {...props} />
    </Field>
  );
});

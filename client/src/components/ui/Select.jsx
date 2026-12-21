import { forwardRef, useId } from 'react';
import { Field } from './Field';
import { controlProps } from './fieldProps';

/** Labelled native select. Pass the <option> elements as children. */
export const Select = forwardRef(function Select(
  { label, error, hint, className, id: providedId, children, ...props },
  ref,
) {
  const generatedId = useId();
  const id = providedId ?? generatedId;

  return (
    <Field id={id} label={label} error={error} hint={hint} className={className}>
      <select ref={ref} {...controlProps({ id, error, hint })} {...props}>
        {children}
      </select>
    </Field>
  );
});

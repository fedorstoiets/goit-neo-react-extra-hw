import { useId } from 'react';
import { Field, useField } from 'formik';
import css from './AuthField.module.css';

export default function AuthField({ name, label, type = 'text', autoComplete, disabled }) {
  const id = useId();
  const [, meta] = useField(name);
  const invalid = Boolean(meta.touched && meta.error);
  return (
    <div className={css.field}>
      <label htmlFor={id}>{label}</label>
      <Field
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        disabled={disabled}
        aria-required="true"
        aria-invalid={invalid}
        aria-describedby={invalid ? `${id}-error` : undefined}
      />
      {invalid && (
        <span id={`${id}-error`} role="alert" className={css.error}>
          {meta.error}
        </span>
      )}
    </div>
  );
}

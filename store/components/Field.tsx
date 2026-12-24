import { useId, type InputHTMLAttributes, type SelectHTMLAttributes, type ReactNode } from 'react';
import { Icon } from './Icon';

type FieldProps = { label: string; hint?: string; error?: string; force?: 'hover' | 'focus' };

export function TextField({
  label,
  hint,
  error,
  force,
  ...rest
}: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  const noteId = `${id}-note`;
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className="input"
        aria-invalid={error ? true : undefined}
        aria-describedby={hint || error ? noteId : undefined}
        data-force={force}
        {...rest}
      />
      {error ? (
        <p id={noteId} className="field__error">
          {error}
        </p>
      ) : hint ? (
        <p id={noteId} className="field__hint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function SelectField({
  label,
  force,
  children,
  ...rest
}: FieldProps & SelectHTMLAttributes<HTMLSelectElement> & { children: ReactNode }) {
  const id = useId();
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <span className="select-wrap">
        <select id={id} className="select" data-force={force} {...rest}>
          {children}
        </select>
        <Icon name="chevron-right" />
      </span>
    </div>
  );
}

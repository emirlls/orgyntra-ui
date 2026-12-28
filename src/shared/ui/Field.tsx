import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cx } from './cx';

const control = 'min-h-11 w-full rounded-md border bg-white px-3 text-ink placeholder:text-muted/70 disabled:bg-glaze';

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
}

function Wrapper({ id, label, hint, error, children }: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-medium">{label}</label>
      {children}
      {error ? (
        <p id={`${id}-note`} className="mt-1.5 text-sm font-medium text-coral-700">{error}</p>
      ) : (
        hint && <p id={`${id}-note`} className="mt-1.5 text-sm text-muted">{hint}</p>
      )}
    </div>
  );
}

const described = (id: string, { hint, error }: FieldProps) => ({
  id,
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error || hint ? `${id}-note` : undefined,
  className: cx(control, error ? 'border-coral-700' : 'border-line'),
});

export function Input({ label, hint, error, ...rest }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <Wrapper id={id} label={label} hint={hint} error={error}>
      <input {...rest} {...described(id, { label, hint, error })} />
    </Wrapper>
  );
}

export function Select({ label, hint, error, children, ...rest }: FieldProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <Wrapper id={id} label={label} hint={hint} error={error}>
      <select {...rest} {...described(id, { label, hint, error })}>{children}</select>
    </Wrapper>
  );
}

export function Textarea({ label, hint, error, ...rest }: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  const field = described(id, { label, hint, error });
  return (
    <Wrapper id={id} label={label} hint={hint} error={error}>
      <textarea {...rest} {...field} className={cx(field.className, 'block py-2')} />
    </Wrapper>
  );
}

export const controlClass = cx(control, 'border-line');

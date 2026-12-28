import type { ButtonHTMLAttributes } from 'react';
import { cx } from './cx';

type Look = 'primary' | 'secondary' | 'quiet' | 'danger' | 'light' | 'outline';

const looks: Record<Look, string> = {
  primary: 'bg-primary text-white hover:bg-primary-hover',
  secondary: 'border border-line bg-surface text-ink hover:border-accent',
  quiet: 'text-accent hover:bg-tint',
  danger: 'bg-danger text-white hover:bg-danger/90',
  // On cobalt.
  light: 'bg-white text-cobalt-900 hover:bg-cobalt-100',
  outline: 'border border-white/60 text-white hover:bg-white/10',
};

export const buttonClass = (look: Look, className?: string) =>
  cx(
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 font-semibold whitespace-nowrap transition duration-150 not-disabled:active:scale-[0.97] disabled:opacity-55',
    looks[look],
    className,
  );

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  look?: Look;
  busy?: boolean;
}

export const Button = ({ look = 'primary', busy, className, disabled, type = 'button', ...rest }: Props) => (
  <button type={type} className={buttonClass(look, className)} disabled={disabled || busy} aria-busy={busy || undefined} {...rest} />
);

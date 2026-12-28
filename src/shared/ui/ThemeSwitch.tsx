import { Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cx } from './cx';
import { setTheme, useTheme } from './theme';

export function ThemeSwitch({ onDark }: { onDark?: boolean }) {
  const { t } = useTranslation();
  const other = useTheme((s) => s.theme) === 'dark' ? 'light' : 'dark';
  const Icon = other === 'dark' ? Moon : Sun;
  return (
    <button
      type="button"
      title={t(`theme.${other}`)}
      aria-label={t(`theme.${other}`)}
      className={cx('rounded-lg p-2 transition-colors', onDark ? 'text-white/85 hover:bg-white/10' : 'text-muted hover:bg-tint')}
      onClick={() => setTheme(other)}
    >
      <Icon className="size-5" aria-hidden />
    </button>
  );
}

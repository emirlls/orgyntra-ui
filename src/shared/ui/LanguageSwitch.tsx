import { useTranslation } from 'react-i18next';
import { setLanguage } from '@/shared/i18n';
import { cx } from './cx';

export function LanguageSwitch({ onDark }: { onDark?: boolean }) {
  const { i18n } = useTranslation();
  const [code, name] = i18n.language === 'tr' ? (['en', 'English'] as const) : (['tr', 'Türkçe'] as const);
  return (
    <button
      type="button"
      lang={code}
      className={cx('rounded text-sm font-medium underline-offset-4 hover:underline', onDark ? 'text-white/85' : 'text-muted')}
      onClick={() => setLanguage(code)}
    >
      {name}
    </button>
  );
}

import { useTranslation } from 'react-i18next';

/** Numbers as the current language writes them. */
export const useNumbers = () => {
  const { language } = useTranslation().i18n;
  return {
    whole: (value: number) => new Intl.NumberFormat(language).format(value),
    share: (part: number, whole: number) =>
      new Intl.NumberFormat(language, { style: 'percent', maximumFractionDigits: 0 }).format(whole === 0 ? 0 : Math.min(1, part / whole)),
    score: (value: number) => new Intl.NumberFormat(language, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(value),
  };
};

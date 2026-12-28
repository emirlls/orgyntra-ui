import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { en } from './en';
import { tr } from './tr';

export type Language = 'tr' | 'en';

const StorageKey = 'orgyntra.language';

void i18n.use(initReactI18next).init({
  resources: { tr: { translation: tr }, en: { translation: en } },
  lng: localStorage.getItem(StorageKey) === 'en' ? 'en' : 'tr',
  fallbackLng: 'tr',
  interpolation: { escapeValue: false },
});

const markPage = (language: string) => {
  document.documentElement.lang = language;
};
markPage(i18n.language);
i18n.on('languageChanged', markPage);

export const setLanguage = (language: Language) => {
  localStorage.setItem(StorageKey, language);
  void i18n.changeLanguage(language);
};

export default i18n;

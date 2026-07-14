import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  fr: { translation: {} },
  en: { translation: {} },
  ar: { translation: {} },
  es: { translation: {} },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'fr',
    supportedLngs: ['fr', 'en', 'ar', 'es'],
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
    interpolation: {
      escapeValue: false,
    },
  });

// Load translations dynamically
export const loadTranslations = async () => {
  const response = await fetch('/locales/translations.json');
  const allTranslations = await response.json();
  
  Object.keys(allTranslations).forEach((lang) => {
    i18n.addResourceBundle(lang, 'translation', allTranslations[lang], true, true);
  });
  
  // Set RTL for Arabic
  const handleLanguageChange = (lang: string) => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  };
  
  i18n.on('languageChanged', handleLanguageChange);
  handleLanguageChange(i18n.language);
};

export default i18n;

import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState } from 'react';
import { en } from './en.ts';
import { ta } from './ta.ts';

const LanguageContext = createContext(null);
const LANGUAGE_STORAGE_KEY = 'sns_language_v1';

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    try {
      const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
      return stored === 'ta' || stored === 'en' ? stored : 'en';
    } catch (error) {
      console.error('Unable to read the saved language preference.', error);
      return 'en';
    }
  });

  const setLanguage = useCallback((nextLanguage) => {
    if (nextLanguage !== 'en' && nextLanguage !== 'ta') return;
    setLanguageState(nextLanguage);
    document.documentElement.lang = nextLanguage;
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
    } catch (error) {
      console.error('Unable to save the language preference.', error);
    }
  }, []);

  useLayoutEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const translations = language === 'ta' ? ta : en;
  const t = useCallback((key, params = {}) => {
    const template = translations[key] ?? en[key] ?? key;
    return String(template).replace(/\{(\w+)\}/g, (match, name) => (
      params[name] === undefined ? match : String(params[name])
    ));
  }, [translations]);

  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider.');
  return context;
}

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const catalogTerms = Object.keys(en)
  .filter((key) => /^[A-Za-z][A-Za-z' -]*$/.test(key))
  .sort((left, right) => right.length - left.length);

export function localizeCatalogText(value, t) {
  const source = String(value || '');
  const translated = t(source);
  if (translated !== source) return translated;
  return catalogTerms.reduce((text, term) => (
    text.replace(new RegExp(`\\b${escapeRegExp(term)}\\b`, 'gi'), () => t(term))
  ), source);
}

export function localizeSize(value, t) {
  return value === 'Free' ? t('One size') : value;
}

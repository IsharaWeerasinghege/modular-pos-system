import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import Backend from 'i18next-http-backend';
import en from '../../locales/en.json';
import si from '../../locales/si.json';
import ta from '../../locales/ta.json';

// Language configuration
const languages = ['en', 'si', 'ta'];
const defaultLanguage = 'en';

const resources = {
  en: { translation: en },
  si: { translation: si },
  ta: { translation: ta }
};

// Detection options for language detector
const detectionOptions = {
  order: ['localStorage', 'sessionStorage', 'navigator', 'htmlTag', 'path', 'subdomain'],
  lookupLocalStorage: 'i18nextLng',
  lookupSessionStorage: 'i18nextLng',
  caches: ['localStorage', 'sessionStorage'],
  excludeCacheFor: ['cimode'],
  checkWhitelist: true
};

i18n
  .use(Backend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    lng: undefined, // Let language detector decide
    fallbackLng: defaultLanguage,
    whitelist: languages,
    load: 'languageOnly', // Strip region codes (en-US -> en)

    detection: detectionOptions,

    interpolation: {
      escapeValue: false // React already escapes values
    },

    // React specific options
    react: {
      useSuspense: false,
      bindI18n: 'languageChanged loaded',
      bindI18nStore: 'added removed',
      transEmptyNodeValue: '',
      transSupportBasicHtmlNodes: true,
      transKeepBasicHtmlNodesFor: ['br', 'strong', 'i', 'em']
    },

    debug: process.env.NODE_ENV === 'development',

    // Backend options (for future dynamic loading)
    backend: {
      loadPath: '/locales/{{lng}}.json',
    }
  });

// Language management utilities
export const getAvailableLanguages = () => languages;
export const getCurrentLanguage = () => i18n.language || defaultLanguage;
export const isLanguageSupported = (lng) => languages.includes(lng);

// Change language with validation and persistence
export const changeLanguage = async (lng) => {
  if (!isLanguageSupported(lng)) {
    console.warn(`Language '${lng}' is not supported. Available languages:`, languages);
    return false;
  }

  try {
    await i18n.changeLanguage(lng);

    // Also save to Electron settings if available
    if (window.electronAPI && window.electronAPI.settings) {
      try {
        await window.electronAPI.settings.setSetting('language', lng);
      } catch (error) {
        console.warn('Could not save language to Electron settings:', error);
      }
    }

    return true;
  } catch (error) {
    console.error('Failed to change language:', error);
    return false;
  }
};

// Initialize language from Electron settings if available
const initializeLanguageFromSettings = async () => {
  if (window.electronAPI && window.electronAPI.settings) {
    try {
      const response = await window.electronAPI.settings.getSetting('language');
      if (response.success && response.data && isLanguageSupported(response.data)) {
        await changeLanguage(response.data);
      }
    } catch (error) {
      console.warn('Could not load language from Electron settings:', error);
    }
  }
};

// Initialize when DOM is ready
if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeLanguageFromSettings);
  } else {
    initializeLanguageFromSettings();
  }
}

export default i18n;
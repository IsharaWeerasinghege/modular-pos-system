import { useTranslation } from 'react-i18next';
import { useState, useCallback, useEffect } from 'react';
import {
  changeLanguage,
  getCurrentLanguage,
  getAvailableLanguages,
  isLanguageSupported
} from '../utils/i18n';

/**
 * Enhanced i18n hook with additional utilities
 * @returns {Object} Enhanced translation utilities
 */
export const useI18n = () => {
  const { t, i18n, ready } = useTranslation();
  const [isChangingLanguage, setIsChangingLanguage] = useState(false);

  const currentLanguage = getCurrentLanguage();
  const availableLanguages = getAvailableLanguages();

  // Enhanced language change with loading state
  const handleChangeLanguage = useCallback(async (lng) => {
    if (!isLanguageSupported(lng) || lng === currentLanguage || isChangingLanguage) {
      return false;
    }

    setIsChangingLanguage(true);
    try {
      const success = await changeLanguage(lng);
      return success;
    } catch (error) {
      console.error('Failed to change language:', error);
      return false;
    } finally {
      setIsChangingLanguage(false);
    }
  }, [currentLanguage, isChangingLanguage]);

  // Get language info with native names
  const getLanguageInfo = useCallback((lng) => {
    const languageMap = {
      en: {
        code: 'en',
        name: 'English',
        nativeName: 'English',
        flag: '🇺🇸',
        rtl: false
      },
      si: {
        code: 'si',
        name: 'Sinhala',
        nativeName: 'සිංහල',
        flag: '🇱🇰',
        rtl: false
      },
      ta: {
        code: 'ta',
        name: 'Tamil',
        nativeName: 'தமிழ்',
        flag: '🇱🇰',
        rtl: false
      }
    };
    return languageMap[lng] || {
      code: lng,
      name: lng,
      nativeName: lng,
      flag: '🌐',
      rtl: false
    };
  }, []);

  // Translation with fallback
  const translate = useCallback((key, options = {}) => {
    try {
      const translation = t(key, options);
      // Return the key itself if translation is missing and not in production
      if (translation === key && process.env.NODE_ENV === 'development') {
        console.warn(`Missing translation for key: ${key}`);
      }
      return translation;
    } catch (error) {
      console.error(`Translation error for key "${key}":`, error);
      return key;
    }
  }, [t]);

  // Pluralization helper
  const translatePlural = useCallback((key, count, options = {}) => {
    return translate(key, { count, ...options });
  }, [translate]);

  // Date formatting with locale
  const formatDate = useCallback((date, options = {}) => {
    const locale = currentLanguage === 'si' ? 'si-LK' :
                  currentLanguage === 'ta' ? 'ta-LK' : 'en-US';

    try {
      return new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        ...options
      }).format(new Date(date));
    } catch (error) {
      console.error('Date formatting error:', error);
      return new Date(date).toLocaleDateString('en-US', options);
    }
  }, [currentLanguage]);

  // Number formatting with locale
  const formatNumber = useCallback((number, options = {}) => {
    const locale = currentLanguage === 'si' ? 'si-LK' :
                  currentLanguage === 'ta' ? 'ta-LK' : 'en-US';

    try {
      return new Intl.NumberFormat(locale, options).format(number);
    } catch (error) {
      console.error('Number formatting error:', error);
      return new Intl.NumberFormat('en-US', options).format(number);
    }
  }, [currentLanguage]);

  // Currency formatting
  const formatCurrency = useCallback((amount, currency = 'LKR') => {
    return formatNumber(amount, {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }, [formatNumber]);

  // Check if current language is RTL
  const isRTL = useCallback(() => {
    const langInfo = getLanguageInfo(currentLanguage);
    return langInfo.rtl;
  }, [currentLanguage, getLanguageInfo]);

  return {
    // Standard react-i18next exports
    t,
    i18n,
    ready,

    // Enhanced utilities
    translate,
    translatePlural,

    // Language management
    currentLanguage,
    availableLanguages,
    changeLanguage: handleChangeLanguage,
    isChangingLanguage,
    getLanguageInfo,
    isLanguageSupported,
    isRTL,

    // Formatting utilities
    formatDate,
    formatNumber,
    formatCurrency
  };
};

/**
 * Hook for managing language preferences in forms
 */
export const useLanguageForm = () => {
  const { currentLanguage, availableLanguages, changeLanguage, isChangingLanguage, getLanguageInfo } = useI18n();

  const languageOptions = availableLanguages.map(lng => {
    const info = getLanguageInfo(lng);
    return {
      value: lng,
      label: info.nativeName,
      flag: info.flag,
      name: info.name
    };
  });

  return {
    currentLanguage,
    languageOptions,
    changeLanguage,
    isChangingLanguage,
    getLanguageInfo
  };
};

/**
 * Hook for translation keys validation (development only)
 */
export const useTranslationValidator = () => {
  const { t, currentLanguage } = useI18n();
  const [missingKeys, setMissingKeys] = useState(new Set());

  const validateKey = useCallback((key) => {
    if (process.env.NODE_ENV !== 'development') return true;

    const translation = t(key);
    const isMissing = translation === key || translation.startsWith('TODO:');

    if (isMissing) {
      setMissingKeys(prev => new Set(prev).add(`${currentLanguage}:${key}`));
      return false;
    }
    return true;
  }, [t, currentLanguage]);

  const getMissingKeys = useCallback(() => {
    return Array.from(missingKeys);
  }, [missingKeys]);

  const clearMissingKeys = useCallback(() => {
    setMissingKeys(new Set());
  }, []);

  // Log missing keys in development
  useEffect(() => {
    if (process.env.NODE_ENV === 'development' && missingKeys.size > 0) {
      console.group(`🌐 Missing translations for ${currentLanguage}:`);
      missingKeys.forEach(key => {
        console.warn(`Missing: ${key}`);
      });
      console.groupEnd();
    }
  }, [missingKeys, currentLanguage]);

  return {
    validateKey,
    getMissingKeys,
    clearMissingKeys,
    missingCount: missingKeys.size
  };
};

export default useI18n;
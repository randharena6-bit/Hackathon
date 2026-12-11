import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { storage } from './storage';
import { dictionaries, type Lang, type TranslationKey } from './translations';

export type { Lang, TranslationKey } from './translations';

const LANG_KEY = 'mahery.lang';

export type TranslateParams = Record<string, string | number>;

type I18nValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Texte traduit ; les {variables} sont remplacées par params. */
  t: (key: TranslationKey, params?: TranslateParams) => string;
};

const I18nContext = createContext<I18nValue | null>(null);

function interpolate(text: string, params?: TranslateParams): string {
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (match, name: string) => (name in params ? String(params[name]) : match));
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('fr');

  useEffect(() => {
    storage.get(LANG_KEY).then((saved) => {
      if (saved === 'fr' || saved === 'mg') setLangState(saved);
    });
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    storage.set(LANG_KEY, next);
  }, []);

  const value = useMemo<I18nValue>(
    () => ({ lang, setLang, t: (key, params) => interpolate(dictionaries[lang][key], params) }),
    [lang, setLang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n doit être utilisé dans <I18nProvider>');
  return ctx;
}

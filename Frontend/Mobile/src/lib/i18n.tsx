import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { storage } from './storage';
import { dictionaries, type Lang, type TranslationKey } from './translations';

export type { Lang, TranslationKey } from './translations';

const LANG_KEY = 'mahery.lang';

type I18nValue = { lang: Lang; setLang: (lang: Lang) => void; t: (key: TranslationKey) => string };

const I18nContext = createContext<I18nValue | null>(null);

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
    () => ({ lang, setLang, t: (key) => dictionaries[lang][key] }),
    [lang, setLang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n doit être utilisé dans <I18nProvider>');
  return ctx;
}

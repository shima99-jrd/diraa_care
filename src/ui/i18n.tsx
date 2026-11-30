// Language context: current language, direction, and both string tables.
import { createContext, useContext, type ReactNode } from 'react';
import { safetyStrings, type Lang, type SafetyStrings } from '../i18n/safetyStrings';
import { uiStrings, type UiStrings } from '../i18n/uiStrings';

export interface I18n {
  lang: Lang;
  dir: 'ltr' | 'rtl';
  ui: UiStrings;
  safety: SafetyStrings;
}

export const dirOf = (lang: Lang): 'ltr' | 'rtl' => (lang === 'ar' ? 'rtl' : 'ltr');
export const makeI18n = (lang: Lang): I18n => ({ lang, dir: dirOf(lang), ui: uiStrings[lang], safety: safetyStrings[lang] });

const Ctx = createContext<I18n>(makeI18n('en'));

export function I18nProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  // lang and dir are set on the wrapper too, so the right font and direction apply even in tests.
  const value = makeI18n(lang);
  return (
    <Ctx.Provider value={value}>
      <div lang={lang} dir={value.dir}>
        {children}
      </div>
    </Ctx.Provider>
  );
}

export const useI18n = () => useContext(Ctx);

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { toAppError } from '@shared/errors';
import { enUS } from './locales/en-US';
import { zhCN } from './locales/zh-CN';

export type MessageKey = keyof typeof zhCN;
export type MessageParams = Record<string, string | number>;
export type Locale = 'zh-CN' | 'en-US';

export type Translate = (key: MessageKey, params?: MessageParams) => string;

const dictionaries: Record<Locale, Record<MessageKey, string>> = {
  'zh-CN': zhCN,
  'en-US': enUS,
};

const STORAGE_KEY = 'aqian.locale';

/** Replace `{name}` placeholders and pick the singular/plural form from `count`. */
export function formatMessage(template: string, params?: MessageParams): string {
  let chosen = template;
  if (template.includes('|')) {
    const [one, other] = template.split('|');
    const count = params?.count;
    chosen = typeof count === 'number' && count === 1 ? one : (other ?? one);
  }
  return chosen.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = params?.[key];
    return value === undefined || value === null ? match : String(value);
  });
}

export function detectLocale(): Locale {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'zh-CN' || stored === 'en-US') return stored;
  } catch {
    // Storage can be unavailable; fall through to the system language.
  }
  const language = typeof navigator === 'undefined' ? '' : navigator.language.toLowerCase();
  return language.startsWith('zh') ? 'zh-CN' : 'en-US';
}

export function translate(locale: Locale, key: MessageKey, params?: MessageParams): string {
  return formatMessage(dictionaries[locale][key] ?? key, params);
}

/** Turn a coded error into text in the active locale. */
export function errorText(error: unknown, t: Translate): string {
  const appError = toAppError(error);
  let params = appError.params;
  if (params && typeof params.fieldKey === 'string') {
    params = { ...params, field: t(params.fieldKey as MessageKey) };
    delete params.fieldKey;
  }
  const base = t(appError.code as MessageKey, params);
  return appError.detail ? `${base} (${appError.detail})` : base;
}

interface I18nValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Translate;
}

const fallback: I18nValue = {
  locale: 'zh-CN',
  setLocale: () => undefined,
  t: (key, params) => translate('zh-CN', key, params),
};

const I18nContext = createContext<I18nValue>(fallback);

export function LocaleProvider({
  children,
  initialLocale,
}: {
  children: ReactNode;
  initialLocale?: Locale;
}) {
  const [locale, setLocale] = useState<Locale>(() => initialLocale ?? detectLocale());

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = translate(locale, 'app.name');
    try {
      localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // Ignore storage failures: the choice simply won't persist.
    }
  }, [locale]);

  const t = useCallback<Translate>((key, params) => translate(locale, key, params), [locale]);
  const value = useMemo(() => ({ locale, setLocale, t }), [locale, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  return useContext(I18nContext);
}

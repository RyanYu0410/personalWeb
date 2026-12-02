import { useCallback } from 'react';
import { useLang } from './context';

/** Picks the English or Chinese string for the current language. */
export type Tx = (en: string, zh: string) => string;

export function useTx(): Tx {
  const { lang } = useLang();
  return useCallback((en: string, zh: string) => (lang === 'zh' ? zh : en), [lang]);
}

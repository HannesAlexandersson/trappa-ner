import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMemo, useSyncExternalStore } from "react";

import { isLanguage, languageFor, translate, type TKey, type TParams } from "@/lib/i18n-core";
import type { Language } from "@/locales";

export { languageCodes, type TKey, type TParams } from "@/lib/i18n-core";
export { type Language, languages } from "@/locales";

const STORED = "trappa.language";

function phoneLanguage(): Language {
  try {
    return languageFor(Intl.DateTimeFormat().resolvedOptions().locale);
  } catch {
    return languageFor(null);
  }
}

const phone = phoneLanguage();
/** The language picked in Settings; null follows the phone. */
let choice: Language | null = null;
let ready = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

AsyncStorage.getItem(STORED)
  .then((stored) => {
    if (isLanguage(stored)) choice = stored;
  })
  .catch(() => {})
  .finally(() => {
    ready = true;
    emit();
  });

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** The language the app shows right now. */
export function getLanguage(): Language {
  return choice ?? phone;
}

/** Text outside a component (formatters, reminders). Screens use `useI18n().t`, which re-renders on a switch. */
export function t(key: TKey, params?: TParams): string {
  return translate(getLanguage(), key, params);
}

/** Pick a language, or null to follow the phone again. Every screen updates at once. */
export function setLanguage(next: Language | null) {
  choice = next;
  emit();
  void (next ? AsyncStorage.setItem(STORED, next) : AsyncStorage.removeItem(STORED)).catch(() => {});
}

/** False for the first few milliseconds, until the saved choice has been read. */
export function useLanguageReady(): boolean {
  return useSyncExternalStore(subscribe, () => ready, () => ready);
}

export function useI18n() {
  const language = useSyncExternalStore(subscribe, getLanguage, getLanguage);
  const picked = useSyncExternalStore(subscribe, () => choice, () => choice);
  return useMemo(
    () => ({
      language,
      /** null while the app follows the phone. */
      choice: picked,
      t: (key: TKey, params?: TParams) => translate(language, key, params),
      setLanguage,
    }),
    [language, picked],
  );
}

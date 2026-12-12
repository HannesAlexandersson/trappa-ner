import de from "./de.json";
import en from "./en.json";
import sv from "./sv.json";

/**
 * Every language the app speaks. To add one: copy en.json to <code>.json, translate the values
 * (keep the keys and the {{placeholders}}), import it here and add one line below.
 * A key a dictionary leaves out is shown in English; `bun test` in expo/ lists what is missing.
 */
export const languages = {
  en: { name: "English", dictionary: en },
  sv: { name: "Svenska", dictionary: sv },
  de: { name: "Deutsch", dictionary: de },
} satisfies Record<string, { name: string; dictionary: Partial<Record<keyof typeof en, string>> }>;

export type Language = keyof typeof languages;
export const fallbackLanguage: Language = "en";
export type RawKey = keyof typeof en;

import { fallbackLanguage, type Language, languages, type RawKey } from "@/locales";

type Strip<K> = K extends `${infer Base}_one` | `${infer Base}_other` ? Base : K;
/** A dictionary key; counted keys are named without their `_one` / `_other` ending. */
export type TKey = Strip<RawKey>;
export type TParams = Record<string, string | number>;

export const languageCodes = Object.keys(languages) as Language[];

export function isLanguage(code: string | null | undefined): code is Language {
  return !!code && Object.hasOwn(languages, code);
}

/** The app language for a locale tag such as "sv-SE", or English when the app does not speak it. */
export function languageFor(tag: string | null | undefined): Language {
  const base = tag?.toLowerCase().split(/[-_]/)[0];
  return isLanguage(base) ? base : fallbackLanguage;
}

type PluralRulesLike = new (locale: string) => { select(n: number): string };

/** "one", "other", or a further form (few, many) where the phone knows the language's rules. */
function pluralForm(language: Language, count: number): string {
  const Rules = (Intl as unknown as { PluralRules?: PluralRulesLike }).PluralRules;
  if (Rules) {
    try {
      return new Rules(language).select(count);
    } catch {
      // Falls through to the two-form rule.
    }
  }
  return count === 1 ? "one" : "other";
}

function lookup(language: Language, key: string, count: number | undefined): string | undefined {
  const dictionary: Record<string, string | undefined> = languages[language].dictionary;
  if (count !== undefined) {
    return dictionary[`${key}_${pluralForm(language, count)}`] ?? dictionary[`${key}_other`] ?? dictionary[key];
  }
  return dictionary[key];
}

/** The text for `key` in `language`, in English when that dictionary lacks it. Pass `count` for counted keys. */
export function translate(language: Language, key: TKey, params?: TParams): string {
  const count = typeof params?.["count"] === "number" ? params["count"] : undefined;
  const text = lookup(language, key, count) ?? lookup(fallbackLanguage, key, count) ?? key;
  if (!params) return text;
  return text.replace(/\{\{(\w+)\}\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole));
}

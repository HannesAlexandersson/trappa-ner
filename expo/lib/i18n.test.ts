import { expect, test } from "bun:test";

import { languageFor, translate } from "./i18n-core";
import { languages } from "../locales";

const english: Record<string, string> = languages.en.dictionary;
const placeholders = (text: string) => [...text.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]).sort();

for (const [code, { dictionary }] of Object.entries(languages)) {
  const entries: Record<string, string> = dictionary;

  test(`${code} has every key English has, and no others`, () => {
    expect(Object.keys(entries).sort()).toEqual(Object.keys(english).sort());
  });

  test(`${code} keeps the placeholders of each English text`, () => {
    for (const [key, text] of Object.entries(entries)) {
      expect([key, placeholders(text)]).toEqual([key, placeholders(english[key] ?? "")]);
    }
  });
}

test("fills in placeholders", () => {
  expect(translate("en", "today.dayOf", { day: 2, total: 30 })).toBe("Day 2 of 30");
  expect(translate("sv", "today.dayOf", { day: 2, total: 30 })).toBe("Dag 2 av 30");
});

test("picks the singular or plural text from count", () => {
  expect(translate("en", "forum.threads", { count: 1 })).toBe("1 thread");
  expect(translate("en", "forum.threads", { count: 4 })).toBe("4 threads");
  expect(translate("de", "forum.threads", { count: 4 })).toBe("4 Themen");
});

test("a phone language the app does not speak falls back to English", () => {
  expect(languageFor("sv-SE")).toBe("sv");
  expect(languageFor("de_AT")).toBe("de");
  expect(languageFor("fr-FR")).toBe("en");
  expect(languageFor(undefined)).toBe("en");
});

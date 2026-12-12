import { getLanguage, t } from "@/lib/i18n";

const two = (n: number) => String(n).padStart(2, "0");

/** The phone's calendar date and UTC offset, which the plan needs to know which day it is. */
export function localClock(now = new Date()) {
  return {
    localDate: `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`,
    utcOffsetMinutes: -now.getTimezoneOffset(),
  };
}

export function timeOfDay(date: Date): string {
  return date.toLocaleTimeString(getLanguage(), { hour: "2-digit", minute: "2-digit" });
}

export function gapText(minutes: number): string {
  if (minutes < 60) return t("time.min", { m: minutes });
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? t("time.hours", { h }) : t("time.hoursMin", { h, m });
}

export function dayText(date: string): string {
  const [y = 1970, m = 1, d = 1] = date.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(getLanguage(), { weekday: "short", day: "numeric", month: "short" });
}

/** A forum date such as 12/12/2026, in the app's language. */
export function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString(getLanguage());
}

export type Product = "snus" | "cigarettes";

/** Which product's wording to use; dictionaries hold one text per product, since the grammar differs. */
export function productOf(productType: string | undefined): Product {
  return productType === "cigarettes" ? "cigarettes" : "snus";
}

export type Pace = "gentle" | "normal" | "fast";

export function paceOf(pace: string | null | undefined): Pace | null {
  return pace === "gentle" || pace === "normal" || pace === "fast" ? pace : null;
}

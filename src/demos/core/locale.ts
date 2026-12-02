import type { Locale } from "../../i18n";

let current: Locale = "en";

export function setLocale(lang: Locale): void {
  current = lang;
}

export function t(en: string, es: string): string {
  return current === "es" ? es : en;
}

import { defaultLocale, type Locale } from "../i18n";

const base = import.meta.env.BASE_URL.replace(/\/?$/, "/");

const trimLeadingSlashes = (path: string) => path.replace(/^\/+/, "");

export function withBase(path: string): string {
  return base + trimLeadingSlashes(path);
}

export function localeHref(lang: Locale, path = ""): string {
  const localized = lang === defaultLocale ? path : `${lang}/${trimLeadingSlashes(path)}`;
  return withBase(localized);
}

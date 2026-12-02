import { getCollection } from "astro:content";
import type { Locale } from "../i18n";
import { sortByOrder } from "./order";

type Localized<T extends Record<Locale, object>> = Omit<T, Locale> & T["en"];

function localize<T extends Record<Locale, object>>(item: T, lang: Locale): Localized<T> {
  const { en, es, ...shared } = item;
  return { ...shared, ...(lang === "en" ? en : es) } as Localized<T>;
}

const withIds = <T>(entries: { id: string; data: T }[]) =>
  entries.map(({ id, data }) => ({ id, ...data }));

const demoIds = new Set(
  Object.keys(import.meta.glob("/src/demos/*/index.ts")).map((file) => file.split("/").at(-2)),
);

export async function getProjects(lang: Locale) {
  const entries = withIds(await getCollection("projects"));
  return sortByOrder(entries, "projects").map((project) => ({
    ...localize(project, lang),
    hasDemo: demoIds.has(project.id),
  }));
}

export type ProjectView = Awaited<ReturnType<typeof getProjects>>[number];

export async function getExperience(lang: Locale) {
  const entries = withIds(await getCollection("experience"));
  return sortByOrder(entries, "experience").map((item) => localize(item, lang));
}

export async function getBadges(lang: Locale) {
  const entries = withIds(await getCollection("badges"));
  return sortByOrder(entries, "badges").map((item) => localize(item, lang));
}

export async function getCourses(lang: Locale) {
  const entries = withIds(await getCollection("courses"));
  return sortByOrder(entries, "courses").map((item) => localize(item, lang));
}

export async function getToolkit(lang: Locale) {
  const entries = withIds(await getCollection("toolkit"));
  return sortByOrder(entries, "toolkit").map((item) => localize(item, lang));
}

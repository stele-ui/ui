import type { Locale } from "./i18n";

export const demoSources = import.meta.glob<string>(["../demos/*.tsx", "../demos/ru/*.tsx"], {
  query: "?raw",
  import: "default",
});

export function demoKey(name: string, locale: Locale): string {
  const clean = name.trim().replace(/\.tsx$/, "");
  const russian = `../demos/ru/${clean}.tsx`;
  return locale === "ru" && russian in demoSources ? russian : `../demos/${clean}.tsx`;
}

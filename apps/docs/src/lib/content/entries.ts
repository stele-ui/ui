import { getCollection } from "astro:content";

import type { Locale } from "../i18n";
import type { ComponentMeta, NavOptions } from "../nav";

export type LocaleContent = {
  /** id pages that actually exist on the disk. */
  documentedIds: string[];
  /** Descriptions and key words from these pages’ caps. */
  meta: Map<string, ComponentMeta>;
  /** Ready options for `buildNavGroups`. */
  options: NavOptions;
};

export async function localeEntries(locale: Locale): Promise<LocaleContent> {
  const entries = await getCollection(locale === "ru" ? "componentsRu" : "components");

  const meta = new Map<string, ComponentMeta>(
    entries.map((entry) => [
      entry.id,
      { description: entry.data.description, keywords: entry.data.keywords },
    ]),
  );

  return {
    documentedIds: entries.map((entry) => entry.id),
    meta,
    options: { locale, meta },
  };
}

import { getCollection } from "astro:content";

import { demoKey, demoSources } from "../demo-sources";
import { translate, type Locale } from "../i18n";
import { buildNavGroups, GUIDE_IDS, GUIDE_PATHS, localizedHref, type GuideId } from "../nav";
import type { SearchPage } from "../search";
import { ACCESSIBILITY } from "./accessibility";
import { blockHref, blockIds, blocks } from "./blocks";
import { CATALOG } from "./catalog";
import { HOME } from "./home";
import { INSTALLATION } from "./installation";
import { RECIPES } from "./recipes";
import { THEMING } from "./theming";

function compact(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function strings(value: unknown): string[] {
  if (typeof value === "string") {
    return [value.replace(/<\/?(?:a|code|strong|em)\b[^>]*>/g, "")];
  }
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

async function componentText(body: string, locale: Locale): Promise<string> {
  const demos = new Set<string>();
  const preview = /<Preview\s+([^>]*?)\/>/g;
  const markdown = body
    .replace(preview, (_, props: string) => {
      const name = props.match(/\bname=["']([^"']+)["']/)?.[1];
      if (name) demos.add(demoKey(name, locale));
      return props.match(/\btitle=["']([^"']+)["']/)?.[1] ?? "";
    })
    .replace(/<InstallationLink\s*\/>/g, "")
    .replace(/^\s*```[^\n]*$/gm, "")
    .replace(/^\s*#{1,6}\s+/gm, "")
    .replace(/\[([^\]\n]+)\]\([^)\n]*\)/g, "$1")
    .replace(/`|\*\*/g, "");

  const sources = await Promise.all([...demos].map((key) => demoSources[key]?.()));
  return compact([markdown, ...sources].join(" "));
}

export async function buildSearchIndex(locale: Locale): Promise<SearchPage[]> {
  const guides = {
    installation: INSTALLATION,
    theming: THEMING,
    accessibility: ACCESSIBILITY,
    components: CATALOG,
    ...RECIPES,
  } satisfies Record<GuideId, Record<Locale, { title: string }>>;

  const documentationTitle = translate(locale, "section.docs");
  const pages = GUIDE_IDS.map((id) => {
    const content = guides[id][locale];
    return {
      id,
      label: translate(locale, `guide.${id}.label`),
      href: localizedHref(GUIDE_PATHS[id], locale),
      groupTitle: documentationTitle,
      description: translate(locale, `guide.${id}.description`),
      keywords: [content.title],
      text: compact(strings(content).join(" ")),
    };
  });

  const entries = await getCollection(locale === "ru" ? "componentsRu" : "components");
  const groups = buildNavGroups(
    entries.map(({ id }) => id),
    { locale },
  );
  const components = new Map(
    groups.flatMap(({ shortTitle, components }) =>
      components.map(
        (component) => [component.id, { ...component, groupTitle: shortTitle }] as const,
      ),
    ),
  );
  const componentPages = await Promise.all(
    entries.map(async ({ id, data, body }) => {
      const component = components.get(id);
      return {
        id,
        label: data.title ?? component?.label ?? id,
        href: localizedHref(`/components/${id}`, locale),
        groupTitle: component?.groupTitle ?? translate(locale, "section.components"),
        description: data.description ?? component?.description ?? "",
        keywords: data.keywords ?? component?.keywords ?? [],
        text: await componentText(body ?? "", locale),
      };
    }),
  );
  const upcoming = [...components.values()]
    .filter((component) => !component.documented)
    .map((component) => ({
      id: component.id,
      label: component.label,
      href: `${localizedHref(GUIDE_PATHS.components, locale)}#${component.group}`,
      groupTitle: translate(locale, "common.soon"),
      description: component.description,
      keywords: component.keywords,
      text: "",
    }));

  const examplesTitle = translate(locale, "guide.blocks.label");
  const examples = blockIds.flatMap((id) => {
    const block = blocks[id];
    return block.layouts.map((layout, index) => ({
      id: index === 0 ? id : `${id}/${layout.id}`,
      label: index === 0 ? block.title[locale] : `${block.title[locale]} · ${layout.label[locale]}`,
      href: blockHref(id, locale, layout.id),
      groupTitle: examplesTitle,
      description: block.description[locale],
      keywords: index === 0 ? [layout.label[locale], ...Object.values(block.components)] : [],
      text: "",
    }));
  });

  const home = HOME[locale];
  return [
    ...pages,
    ...componentPages,
    ...examples,
    ...upcoming,
    {
      id: "home",
      label: translate(locale, "crumbs.home"),
      href: localizedHref("/", locale),
      groupTitle: documentationTitle,
      description: home.metaDescription,
      keywords: [home.title],
      text: compact(strings(home).join(" ")),
    },
  ];
}

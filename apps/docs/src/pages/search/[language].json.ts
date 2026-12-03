import type { APIRoute, GetStaticPaths } from "astro";

import { buildSearchIndex } from "../../lib/content/search-index";
import type { Locale } from "../../lib/i18n";

export const getStaticPaths = (() => [
  { params: { language: "en" }, props: { locale: "canonical" } },
  { params: { language: "ru" }, props: { locale: "ru" } },
]) satisfies GetStaticPaths;

export const GET: APIRoute<{ locale: Locale }> = async ({ props }) =>
  Response.json(await buildSearchIndex(props.locale));

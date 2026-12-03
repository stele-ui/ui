import { DEFAULT_LOCALE, LOCALE_META, translate, type Locale } from "./i18n";
import { COUNTS, VERSION } from "./nav";

/* ────────────────────────────────────────────────────────────────────────────
   METADAN SITE

   One Source of Truth for `<title>`, Open Graph, JSON-LD and Robots.txt.
   Address taken from Astro’s seizure(`site` + `base`), so the dock is the same
   Correctly assigns canonical urLs both to the root domain and to the sub-catalogue
   GitHub Pages.

   The title and description depend on the language of the page: their texts live in
   dictionary(`lib/i18n`), The only collection here is a collection of the register’s counters.

   IMPORTANT: The file also reaches the customer gangs (through `nav.ts`), so here
   There can be no `node:*`, and no access to the file system, just
   constants and clean functions.
   ──────────────────────────────────────────────────────────────────────────── */

export const SITE_NAME = "Stele UI";
export const SITE_VERSION = VERSION;

/** Subtitle for main: “Moonochrome UI-kit for SolidJS“. */
export function siteTagline(locale: Locale = DEFAULT_LOCALE): string {
  return translate(locale, "site.tagline");
}

/** The default description of the site goes to `description`, OG and JSON-LD. */
export function siteDescription(locale: Locale = DEFAULT_LOCALE): string {
  return translate(locale, "site.description", { total: COUNTS.total });
}

/** Open Graph language for the documentation routes. */
export function siteOgLocale(locale: Locale = DEFAULT_LOCALE): string {
  return LOCALE_META[locale].ogLocale;
}

/** Repository — Like In `packages/stele-ui/package.json`. */
export const REPOSITORY_HTTP = "https://github.com/stele-ui/ui";

/*
 * The color of the address line is not deliberately announced here: it is read from
 * `theme.css` assembly in `theme-tokens.server.ts`, and this file is file
 * system not available (see above) — `node:*` You can’t have a client bandage.
 */

/**
 * Absolute URL internal page `canonical`: is moving from
 * `Astro.url.pathname` and **already contains** base of publication, so second time
 * It’s not adding.
 */
export function absoluteUrl(path: string, site: URL | undefined): string {
  const origin = site?.origin ?? "https://stele-ui.github.io";
  return new URL(`/${path.replace(/^\/+/, "")}`, origin).toString();
}

/** Publication: `/stele-ui` Or an empty line if the base is the root. */
function basePrefix(base: string): string {
  const trimmed = (base ?? "/").trim().replace(/^\/+|\/+$/g, "");
  return trimmed ? `/${trimmed}` : "";
}

/**
 * The absolute UrL path, **relative base of publication**: files from `public/`
 * (`/og.png`, `/fonts/…`) and the root of the site.
 *
 * Separate from `absoluteUrl` It’s because of the base: `Astro.site` - is an origin without
 * A sub-catalogue, so the naive tape gave `https://host/og.png` For
 * `https://host/stele-ui/og.png`, and the OG picture and `Sitemap:` in `robots.txt`
 * They left at 404. `import.meta.env.BASE_URL` in this project comes without
 * tail slash (b(`/stele-ui`), so you can stick it by hand too
 * No: it worked `/stele-uifavicon.svg`.
 */
export function assetUrl(
  path: string,
  site: URL | undefined,
  base: string = import.meta.env.BASE_URL ?? "/",
): string {
  const origin = site ?? new URL("https://stele-ui.github.io");
  const relative = path.replace(/^\/+/, "");
  return `${origin.origin}${basePrefix(base)}/${relative}`;
}

/** Path for `href` inside the site: same as `assetUrl`, but no origin. */
export function assetPath(path: string, base: string = import.meta.env.BASE_URL ?? "/"): string {
  return `${basePrefix(base)}/${path.replace(/^\/+/, "")}`;
}

/** He’s collecting `<title>` “Button - Stele UI.“ Without a title, the slogan is “Language“. */
export function pageTitle(title?: string, locale: Locale = DEFAULT_LOCALE): string {
  return title ? `${title} — ${SITE_NAME}` : `${SITE_NAME} — ${siteTagline(locale)}`;
}

/** Cuts the description to a reasonable length without breaking the word in the middle. */
export function clampDescription(value: string, max = 300): string {
  const text = value.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return `${cut.slice(0, space > 0 ? space : max)}…`;
}

import type { APIRoute } from "astro";

import { assetUrl } from "../lib/site";

/* ────────────────────────────────────────────────────────────────────────────
   robots.txt

   Generated, not in `public/`: site map address depending on
   `DOCS_SITE` / `DOCS_BASE`, and when you’re in the GitHub Pages sub-catalogue
   (`/stele-ui/`) the static file would have been listed in nowhere.

   The robot can request a service page and read its status and no index.
   ──────────────────────────────────────────────────────────────────────────── */

export const GET: APIRoute = ({ site }) => {
  const body = [
    "# Stele UI is the rules for search robots",
    "",
    "User-agent: *",
    "Allow: /",
    "",
    `Sitemap: ${assetUrl("/sitemap-index.xml", site)}`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};

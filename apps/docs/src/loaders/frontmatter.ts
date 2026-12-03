/**
 * FRONTMATTTER COUNTRY COUNTRY
 * ────────────────────────────────────────────────────────────────────────────
 * The component pages are written by eight independent groups in parallel, and the hat
 * regularly goes beyond the strict YAML:
 *
 *     Descriction: The back component of the forms: mark, control, clue and error.
 *                                       ♪ colons inside the value
 *
 * Sticker parser on that line falls, and a single page of hat falls
 * should stop the whole dock assembly.
 *
 * There are two tools here, and both are needed:
 *
 *   · `parseFrontmatterLoose` - reads the hat with tolerance: the key goes to the first
 *     The colon, the whole meaning, without trying to interpret it as YAML.
 *     Used by a content downloader.
 *
 *   · `sanitizeFrontmatter` - rewrites the same hat into a known valdian hat
 *     YAML. Needed because the MDX compiler(`@astrojs/mdx`) deals with
 *     Frantmater is his strict parser, and before it, the tolerance of the downloader is not
 *     It’s coming `mdx-frontmatter` Runs the file through this function
 *     before the compiler.
 *
 * Both functions are clean: neither file system nor Astro — they are used and
 * a downloader, and a Vite-plagin.
 */

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

export type FrontmatterValue = string | string[] | boolean | number | null;
export type Frontmatter = Record<string, FrontmatterValue>;

const GROUP_IDS = new Set([
  "foundation",
  "forms",
  "overlays",
  "navigation",
  "data",
  "feedback",
  "ai",
]);

const STATUSES = new Set(["stable", "beta", "experimental", "draft"]);

/** Removes the quotations if the whole value is wrapped in them. */
function unquote(value: string): string {
  const trimmed = value.trim();
  if (trimmed.length >= 2) {
    const first = trimmed[0];
    const last = trimmed[trimmed.length - 1];
    if ((first === '"' && last === '"') || (first === "'" && last === "'")) {
      return trimmed.slice(1, -1);
    }
  }
  return trimmed;
}

/**
 * Patiencely dissecting the hat, the key to the first colon, the value is everything
 * The rest of it: the colones inside the description no longer break the page.
 *
 * Separately treats the multi-string array -- YAML allows the transfer
 * `[a, b, c]` The following line is used by groups:
 *
 *     keywords:
 *       [button, button, steel ui]
 */
export function parseFrontmatterLoose(source: string): { data: Frontmatter; body: string } {
  const match = FRONTMATTER.exec(source);
  if (!match) return { data: {}, body: source };

  const data: Frontmatter = {};
  const lines = (match[1] ?? "").split(/\r?\n/);

  for (let index = 0; index < lines.length; index += 1) {
    const line = (lines[index] ?? "").trim();
    if (!line || line.startsWith("#")) continue;

    const separator = line.indexOf(":");
    if (separator === -1) continue;

    const key = line.slice(0, separator).trim();
    if (!key) continue;

    let raw = line.slice(separator + 1).trim();

    // The value went to the next line and starts with `[`.
    if (raw === "") {
      const next = (lines[index + 1] ?? "").trim();
      if (next.startsWith("[")) {
        raw = next;
        index += 1;
      }
    }

    if (raw.startsWith("[") && raw.endsWith("]")) {
      data[key] = raw
        .slice(1, -1)
        .split(",")
        .map((item) => unquote(item))
        .filter(Boolean);
      continue;
    }

    const value = unquote(raw);
    if (value === "" || value === "null" || value === "~") data[key] = null;
    else if (value === "true") data[key] = true;
    else if (value === "false") data[key] = false;
    else data[key] = value;
  }

  return { data, body: source.slice(match[0].length) };
}

/**
 * Brings the removed hat to canonical appearance: unknown group or
 * The only thing that loses its status is its field, `keywords` becomes a mass, empty
 * The page is not lost because of the deviation from the diagram.
 */
export function normalizeFrontmatter(data: Frontmatter): Frontmatter {
  const out: Frontmatter = { ...data };

  for (const key of ["group", "status"] as const) {
    const value = out[key];
    const allowed = key === "group" ? GROUP_IDS : STATUSES;
    if (typeof value !== "string" || !allowed.has(value)) delete out[key];
  }

  const keywords = out["keywords"];
  if (typeof keywords === "string") {
    out["keywords"] = keywords
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  } else if (!Array.isArray(keywords)) {
    delete out["keywords"];
  }

  // `since` and number (`0.1`), and line - line, otherwise
  // The version will lose its tail.
  if (typeof out["since"] === "number") out["since"] = String(out["since"]);

  for (const [key, value] of Object.entries(out)) {
    if (value === null || value === "") delete out[key];
  }

  return out;
}

/** The JSON string is also the valide YAML. */
function toYaml(key: string, value: FrontmatterValue): string {
  if (Array.isArray(value)) {
    if (value.length === 0) return `${key}: []`;
    return `${key}:\n${value.map((item) => `  - ${JSON.stringify(item)}`).join("\n")}`;
  }
  if (typeof value === "boolean" || typeof value === "number") return `${key}: ${value}`;
  return `${key}: ${JSON.stringify(value)}`;
}

/**
 * He rewrites the hat into a known valdial YAML, keeping the file body as it is.
 * The file without the hat returns unchanged.
 */
export function sanitizeFrontmatter(source: string): string {
  const match = FRONTMATTER.exec(source);
  if (!match) return source;

  const { data, body } = parseFrontmatterLoose(source);
  const normalized = normalizeFrontmatter(data);

  const keys = Object.keys(normalized);
  if (keys.length === 0) return source;

  const yaml = keys.map((key) => toYaml(key, normalized[key] ?? null)).join("\n");
  return `---\n${yaml}\n---\n${body}`;
}

/**
 * Whether this module touches the file: only the pages of the doc components.
 *
 * The investment is intentionally authorized: the English pages are next to the Russians,
 * in `content/components/en/*.mdx`, and they need the same two corrections - tolerant
 * Hat and virtual imports `<Preview>`I’m thinking of the way to import the plagin itself
 * The book is a page, so the catalogue is not breaking it.
 */
export function isDocsContentFile(id: string): boolean {
  return /apps[/\\]docs[/\\]src[/\\]content[/\\]components[/\\](?:[^/\\]+[/\\])*[^/\\]+\.mdx?$/.test(id);
}

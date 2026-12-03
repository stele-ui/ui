/**
 * STELE UI - TRAINING OF MDX BORDERS FOR COMPILATION
 * ────────────────────────────────────────────────────────────────────────────
 * Plagin is before MDX (the MDX compiler(`enforce: "pre"`) and fixes three things,
 * The three are about what the pages write
 * eight independent groups in parallel, and assembly is required to complete at
 * Any condition they have.
 *
 * 1. FRONTMATTER.
 *    The content downloader takes the hat out of tolerance, but the pages themselves compile
 *    `@astrojs/mdx`, and his plagin reads the frontmatter strict YAML
 *    description (`Descriction: Form Component: Mark, Control...`) c) the assembly with
 *    “Nestedcapings are not allowed in contractcaps“
 *    The body is not touched.
 *
 * 2. IMPORT `<Preview>`.
 *    The contract (CONTRACT.md §7.2) records the call without import:
 *
 *        <Preview client:only="solid" name="button" />
 *
 *    MDX compiler requires “matching import“ for any component with
 *    Directive `client:*` - otherwise “Exspected a machine for component
 *    `Preview`Imports are added virtually, at the moment of transformation: files
 *    The groups remain exactly the same as they were written `components` y
 *    `<Content />` It doesn’t help, the compiler only sees the import of the file.
 *
 * 3. COAL SHORTS IN TEXT.
 *    In the normal text `<Name>` - it’s just a text, but MDX thinks it’s the beginning
 *    JSX tag and drop on the debrief(`&lt;`), i.e., the following:
 *    Only in the text: inside the block code and the string code they stay as they are,
 *    Otherwise, the examples on the dock will start showing the XML entities instead of the code.
 *
 * All the corrections exist in the memory of the assembly: on the disk, the other’s files do not change.
 */

import { dirname, relative } from "node:path";

import { isDocsContentFile, parseFrontmatterLoose, sanitizeFrontmatter } from "../src/loaders/frontmatter";

import type { Plugin } from "vite";

/** A file that is placed in the component pages. */
const PREVIEW_MODULE = "src/components/Preview.tsx";


/** Used `<Preview …>` I’m going to go to the page. */
const USES_PREVIEW = /<Preview[\s/>]/;

/** There is already a Preview import, either by hand or by past passage. */
const HAS_PREVIEW_IMPORT = /^\s*import\s[^\n]*\bPreview\b[^\n]*$/m;

/**
 * JSX tag name: Latin, `_`, `$`, the point and the hyphen (web components), not
 * first symbol.
 */
const VALID_TAG_START = /[A-Za-z_$]/;

/** Opening or closing the entire tag: `<Preview …>`, `</Preview>`, `<br/>`. */
const TAG = /^<\/?[A-Za-z_$][\w$.-]*(\s[^<>]*?)?\/?>/;

/**
 * The XML tags that in the MDX prose really mean marking
 * and that it’s not like a component (in the capital letter) or a self-closed tag,
 * is considered as follows: `<name>`, `<File>`, `<value>` - it’s the playholdrs, not the ones
 * JSX.
 *
 * Why the list, not “any tag“: MDX falls on `<name>` c “Exspected a review
 * Tag, because it’s sort of a JSX element
 * Drops the whole dock assembly, which has happened on the English page
 * `code-block`, and the red assembly blocked ten groups at once.
 */
const HTML_TAGS = new Set([
  "a", "abbr", "b", "blockquote", "br", "caption", "cite", "code", "col", "colgroup",
  "dd", "del", "details", "dfn", "div", "dl", "dt", "em", "figcaption", "figure",
  "h1", "h2", "h3", "h4", "h5", "h6", "hr", "i", "img", "ins", "kbd", "li", "mark",
  "ol", "p", "picture", "pre", "q", "s", "samp", "small", "source", "span", "strong",
  "sub", "summary", "sup", "table", "tbody", "td", "tfoot", "th", "thead", "tr", "u",
  "ul", "var", "video", "wbr",
]);

/** Could the piece found remain a JSX tag, not a text. */
function staysAsTag(raw: string): boolean {
  // The closed tag MDX is dealing with without a pair, it’s safe.
  if (raw.endsWith("/>")) return true;
  const name = /^<\/?([A-Za-z_$][\w$.-]*)/.exec(raw)?.[1] ?? "";
  // The whale components are written with the title: `<Preview>`, `</Dialog>`.
  if (/^[A-Z_$]/.test(name)) return true;
  return HTML_TAGS.has(name.toLowerCase());
}

/**
 * Checks `<`, which cannot start the JSX tag in text sections
 * MDX. Code(```` ``` ````- blocks and `` `...` ``) b) Passed: the corner brackets
 * - part of the example.
 */
export function escapeStrayAngles(body: string): string {
  const lines = body.split("\n");
  const out: string[] = [];
  let fence: string | null = null;

  for (const line of lines) {
    const fenceMatch = /^\s*(```+|~~~+)/.exec(line);

    if (fence) {
      out.push(line);
      if (fenceMatch && line.trim().startsWith(fence)) fence = null;
      continue;
    }
    if (fenceMatch) {
      fence = fenceMatch[1] ?? "```";
      out.push(line);
      continue;
    }

    out.push(escapeLine(line));
  }

  return out.join("\n");
}

/** Process one line: outside `` `code` `` screen the wrong `<`. */
function escapeLine(line: string): string {
  let result = "";
  let index = 0;
  let inCode = false;

  while (index < line.length) {
    const char = line[index] ?? "";

    if (char === "`") {
      inCode = !inCode;
      result += char;
      index += 1;
      continue;
    }

    if (char === "<" && !inCode) {
      const rest = line.slice(index);
      // Fragment `<>` - valide JSX, let’s leave it at that.
      if (rest.startsWith("<>") || rest.startsWith("</>")) {
        result += "<>";
        index += 2;
        continue;
      }
      const tag = TAG.exec(rest);
      // The tag only leaves the compiler if it really does mark,
      // Not a playholdr like `<name>`: on the playhold MDX drops.
      if (tag && staysAsTag(tag[0])) {
        result += tag[0];
        index += tag[0].length;
        continue;
      }
      const next = rest[1] ?? "";
      if (next === "" || !VALID_TAG_START.test(next) || tag) {
        result += "&lt;";
        index += 1;
        continue;
      }
    }

    result += char;
    index += 1;
  }

  return result;
}

export function mdxContent(): Plugin {
  let root = process.cwd();

  return {
    name: "stele-mdx-content",
    enforce: "pre",

    configResolved(config) {
      root = config.root;
    },

    transform(code, id) {
      if (!isDocsContentFile(id)) return null;

      const withFrontmatter = sanitizeFrontmatter(code);
      const { data, body } = parseFrontmatterLoose(withFrontmatter);
      const escaped = escapeStrayAngles(body);

      // We’re recaptured, it’s already normalized `sanitizeFrontmatter`.
      const frontmatter = withFrontmatter.slice(0, withFrontmatter.length - body.length);
      let next = `${frontmatter}${escaped}`;

      if (USES_PREVIEW.test(escaped) && !HAS_PREVIEW_IMPORT.test(escaped)) {
        // The way we think about it is that the content folders that you’ve put in there aren’t gonna break.
        const specifier = relative(dirname(id), `${root}/${PREVIEW_MODULE}`)
          .replace(/\\/g, "/")
          .replace(/\.tsx$/, "");
        const importLine = `import { Preview } from ${JSON.stringify(
          specifier.startsWith(".") ? specifier : `./${specifier}`,
        )};`;

        // Imports are just after the hat, and the compiler won’t see it before it.
        next = `${frontmatter}${importLine}\n${escaped}`;
      }

      void data;
      if (next === code) return null;
      return { code: next, map: null };
    },
  };
}

export default mdxContent;

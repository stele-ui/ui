import { createMemo, createSignal, For, Show, type JSX } from "solid-js";

import { cn } from "@stele-ui/ui";

import { currentLocale, translator } from "../lib/i18n";

/* ────────────────────────────────────────────────────────────────────────────
   CODE SET-ATTENDANCE

   Shiki is dragged into the client band WASM and hundreds of kilobytes of grammar:
   The code switch on the dock is not appropriate
   Lighted up by a tiny tokenizer.

   Colors — Tokens `--code-*` library, not literals: the surface of the code follows the topic
   The docs (lightly light, dark dark) are the same shades of the same subject
   Shiki, standing in `astro.config.mjs` (`github-light-default` /
   `github-dark-default`), The following table shows the number of cases (i.e., the number of cases of the case file, the number of cases of the case file, the number of cases of the case file, the number of cases of the case file, the number of cases of the case file, the number of cases of the case file, the number of cases of the case file, the number of cases of the case file, the number of cases of the case file, the number of cases of the case file, the number of cases of the case file, the number of cases of the case file, the number of cases of the case file, the number of cases of the case file, the number of cases of the case file, the number of cases of the case file, the number of cases of the case file, the number of the case file, the number of the case of
   Looks the same.
   ──────────────────────────────────────────────────────────────────────────── */

type TokenKind =
  | "comment"
  | "string"
  | "keyword"
  | "constant"
  | "number"
  | "function"
  | "tag"
  | "attr"
  | "type"
  | "plain";

type Token = { kind: TokenKind; value: string };

const KEYWORDS = new Set([
  "import",
  "from",
  "export",
  "default",
  "const",
  "let",
  "var",
  "function",
  "return",
  "if",
  "else",
  "for",
  "while",
  "switch",
  "case",
  "break",
  "continue",
  "of",
  "in",
  "new",
  "await",
  "async",
  "yield",
  "throw",
  "try",
  "catch",
  "finally",
  "type",
  "interface",
  "extends",
  "implements",
  "as",
  "satisfies",
  "keyof",
  "readonly",
  "typeof",
  "instanceof",
  "class",
  "void",
  "delete",
  "this",
  "super",
  "static",
  "get",
  "set",
]);

/** Literaries: In GitHub themes, they are painted in the same color as the numbers. */
const CONSTANTS = new Set(["true", "false", "null", "undefined", "NaN", "Infinity"]);

const TOKEN_PATTERN = new RegExp(
  [
    "(?<comment>\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/)",
    "(?<string>\"(?:[^\"\\\\\\n]|\\\\.)*\"|'(?:[^'\\\\\\n]|\\\\.)*'|`(?:[^`\\\\]|\\\\.)*`)",
    "(?<tag><\\/?[A-Za-z][\\w.:-]*)",
    "(?<attr>[A-Za-z_$][\\w$:-]*(?=\\s*=(?![=>])))",
    "(?<number>\\b\\d[\\w.]*\\b)",
    "(?<word>[A-Za-z_$][\\w$]*)",
  ].join("|"),
  "g",
);

/** Context words: After that, the name is type, not meaning. */
const TYPE_CONTEXT = new Set([
  "type",
  "interface",
  "extends",
  "implements",
  "as",
  "satisfies",
  "keyof",
  "typeof",
]);

/** Nearest infuriated symbol before position `at`. */
function charBefore(source: string, at: number): string {
  for (let index = at - 1; index >= 0; index -= 1) {
    const char = source[index];
    if (char !== undefined && !/\s/.test(char)) return char;
  }
  return "";
}

/** Last word before position `at` - context like `type Props`. */
function wordBefore(source: string, at: number): string {
  return /([A-Za-z_$][\w$]*)\s*$/.exec(source.slice(0, at))?.[1] ?? "";
}

/**
 * What kind of identifier is in front of us: the key word, the challenge of function, the type or
 * It’s just a variable. The call is recognized by the box right behind the name, type by
 * position (annotation, generic, word-context): separate wood
 * I don’t need it.
 *
 * The capital letter itself is not considered to be: `Button` subject
 * GitHub leaves the usual text.
 */
function classifyWord(word: string, source: string, start: number, end: number): TokenKind {
  if (KEYWORDS.has(word)) return "keyword";
  if (CONSTANTS.has(word)) return "constant";
  if (/^\s*\(/.test(source.slice(end, end + 2))) return "function";

  if (/^[A-Z]/.test(word)) {
    const before = charBefore(source, start);
    const isTypePosition =
      before === ":" || before === "<" || before === "|" || TYPE_CONTEXT.has(wordBefore(source, start));
    if (isTypePosition) return "type";
  }

  return "plain";
}

/**
 * It’s a source for currents. It’s impossible to make mistakes.
 *
 * The only thing is “we’re inside the JSX tag“ -- the names of the attributes are painted
 * It’s not like the variables in the expressions. `{…}` inside the tag is considered to be embedded
 * with the expression and the tag not closing, but `=>` - not a tag-click.
 */
function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let lastIndex = 0;
  let inTag = false;
  let braces = 0;

  for (const match of source.matchAll(TOKEN_PATTERN)) {
    const index = match.index ?? 0;
    const gap = source.slice(lastIndex, index);

    for (let at = 0; at < gap.length && inTag; at += 1) {
      const char = gap[at];
      if (char === "{") braces += 1;
      else if (char === "}") braces = Math.max(0, braces - 1);
      else if (char === ">" && braces === 0 && gap[at - 1] !== "=") inTag = false;
    }

    if (gap) tokens.push({ kind: "plain", value: gap });

    const groups = match.groups ?? {};
    const end = index + match[0].length;

    if (groups["comment"] !== undefined) {
      tokens.push({ kind: "comment", value: match[0] });
    } else if (groups["string"] !== undefined) {
      tokens.push({ kind: "string", value: match[0] });
    } else if (groups["tag"] !== undefined) {
      inTag = true;
      braces = 0;
      tokens.push({ kind: "tag", value: match[0] });
    } else if (groups["number"] !== undefined) {
      tokens.push({ kind: "number", value: match[0] });
    } else if (groups["attr"] !== undefined) {
      tokens.push({ kind: inTag ? "attr" : classifyWord(match[0], source, index, end), value: match[0] });
    } else {
      tokens.push({ kind: classifyWord(match[0], source, index, end), value: match[0] });
    }

    lastIndex = end;
  }

  if (lastIndex < source.length) tokens.push({ kind: "plain", value: source.slice(lastIndex) });
  return tokens;
}

/** Token class: only library currents, not one hex. */
const TOKEN_CLASS: Record<TokenKind, string> = {
  comment: "text-(--code-comment)",
  string: "text-(--code-string)",
  keyword: "text-(--code-keyword)",
  constant: "text-(--code-number)",
  number: "text-(--code-number)",
  function: "text-(--code-function)",
  tag: "text-(--code-tag)",
  attr: "text-(--code-attr)",
  type: "text-(--code-type)",
  plain: "text-(--code-text)",
};

export type CodeBlockProps = {
  code: string;
  /** Signature file name: `button.tsx`. */
  filename?: string;
  /** Whether to show the button “Check“. */
  copyable?: boolean;
  class?: string;
};

/**
 * Code block with syntax and copying.
 *
 * Lives in the Solid layer (not Astro) because `Preview` received the source
 * dynamic during performance: `?raw`- The import will be back in Vite already
 * - A browser bandage.
 */
export function CodeBlock(props: CodeBlockProps): JSX.Element {
  const msg = translator(currentLocale());
  const [copied, setCopied] = createSignal(false);
  const tokens = createMemo(() => tokenize(props.code));

  let resetTimer: ReturnType<typeof setTimeout> | undefined;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(props.code);
    } catch {
      // Exchange bee is not available (http://unset/unpaid) — lighting
      // The button and we don’t pretend that copying is working.
      setCopied(false);
      return;
    }
    setCopied(true);
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      data-slot="code-block"
      class={cn("relative border-t border-(--code-line) bg-(--code-bg)", props.class)}
    >
      <div class="flex items-center justify-between gap-2 border-b border-(--code-line) bg-(--code-chrome) px-3 py-1.5">
        <span class="label-mono truncate text-(--code-tab)">{props.filename ?? "tsx"}</span>
        <Show when={props.copyable !== false}>
          <button
            type="button"
            data-slot="code-block-copy"
            data-copied={copied() ? "" : undefined}
            onClick={copy}
            aria-live="polite"
            class={cn(
              "rounded-xs border border-(--code-line) px-2 py-1 text-sm text-(--code-tab) transition-colors duration-fast",
              "hover:bg-(--code-hover) hover:text-(--code-strong)",
              "data-[copied]:text-(--code-copied)",
            )}
          >
            {copied() ? msg("code.copied") : msg("code.copy")}
          </button>
        </Show>
      </div>

      <pre class="max-h-96 overflow-auto p-3 text-sm leading-relaxed text-(--code-text)">
        <code class="mono text-sm">
          <For each={tokens()}>
            {(token) => <span class={TOKEN_CLASS[token.kind]}>{token.value}</span>}
          </For>
        </code>
      </pre>
    </div>
  );
}

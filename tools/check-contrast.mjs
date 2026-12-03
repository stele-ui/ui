#!/usr/bin/env node
/**
 * STELE UI is a TOKEN CONTRACT ON WCAG 2.1
 * ────────────────────────────────────────────────────────────────────────────
 * The doc promises that the library text will be 4.5:1 (“Ability“)
 * I’ll give it to the man who thinks it’s not different with 4.47 and 4.50
 * He’s looking into it `theme.css`, composes semi-translucent currents (`muted`, `accent`,
 * `secondary`, `tag-bg`, `/10`- Status fills) on their substrate and checks
 * each pair of “text against the background“ that the library actually draws.
 *
 * Thresholds:
 *   · 4.5:1 is the text of the regular cupboard (all library: base 14px, larger than only h2);
 *   3.0:1 is a focus ring (WCAG 1.4.11: only non-text medium)
 *             The text should be used to define the meaning of the text (i.e. the meaning that must be visible without the colour of the text).
 *
 * Decorative hairline borders use `border` and `border-hover`. This check
 * covers the text and focus indicators that convey meaning.
 *
 * No exceptions to currents: if the couple fails, the current is correct.
 */

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const THEME = resolve(ROOT, "packages/stele-ui/src/styles/theme.css");

/* ── CSS screening ───────────────────────────────────────────────────────────── */

/** Text of the block on the selector at the beginning of the line (with the attached brackets in mind). */
function block(css, selector) {
  const match = new RegExp(`^\\s*${selector}[^{\\n]*\\{`, "m").exec(css);
  if (!match) throw new Error(`There’s no block in the one.csss ${selector}`);
  const open = css.indexOf("{", match.index);
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === "{") depth++;
    else if (css[i] === "}") {
      depth--;
      if (depth === 0) return css.slice(open + 1, i);
    }
  }
  throw new Error(`Block ${selector} not closed`);
}

/** Announcements `--name: value` from the block; comments are cut. */
function declarations(text) {
  const clean = text.replace(/\/\*[\s\S]*?\*\//g, "");
  const out = new Map();
  for (const m of clean.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) out.set(m[1], m[2].trim());
  return out;
}

const css = readFileSync(THEME, "utf8");
const themeDefaults = declarations(block(css, "@theme"));
const light = declarations(block(css, ":root"));
const dark = declarations(block(css, ".dark"));

/* ── Color: review, composite, contrast ─────────────────────────────────────── */

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const RGB = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[/,]\s*([\d.]+%?)\s*)?\)$/i;

/**
 * Looking for a token by name: First `--name`, and then Tailwind-mapping `--color-name`.
 * So couples can write semantic names (i.e(`tag`), The name of the variables is not the name of the variables.
 */
function lookup(name, scope) {
  return (
    scope.get(name) ??
    light.get(name) ??
    themeDefaults.get(name) ??
    themeDefaults.get(`--color-${name.replace(/^--/, "")}`)
  );
}

/** Allows `var(--x)` To the literary; looking in the subject block, then @theme. */
function raw(token, scope) {
  const name = token.startsWith("--") ? token : `--${token}`;
  let value = lookup(name, scope);
  if (value === undefined) throw new Error(`Token ${name} Not announced`);
  let guard = 0;
  while (value.startsWith("var(") && guard++ < 10) {
    const inner = value.slice(4, value.lastIndexOf(")")).split(",")[0].trim();
    value = lookup(inner, scope);
    if (value === undefined) throw new Error(`Token ${inner} Not announced`);
  }
  return value;
}

/** → { rgb: [r, g, b], a: 0..1 } */
function color(name, scope) {
  const value = raw(name, scope);
  const hex = value.match(HEX);
  if (hex) {
    let h = hex[1];
    if (h.length === 3) h = [...h].map((c) => c + c).join("");
    return { rgb: [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)), a: 1, value };
  }
  const rgb = value.match(RGB);
  if (rgb) {
    const a = rgb[4] === undefined ? 1 : rgb[4].endsWith("%") ? parseFloat(rgb[4]) / 100 : parseFloat(rgb[4]);
    return { rgb: [rgb[1], rgb[2], rgb[3]].map(Number), a, value };
  }
  throw new Error(`Token ${name}:: the meaning of “${value}“ not sRGB (need hex or rgb())`);
}

/** A semi-transpared combination on an indistinct substrate. */
const composited = (fg, bgRgb) => (fg.a < 1 ? fg.rgb.map((c, i) => c * fg.a + bgRgb[i] * (1 - fg.a)) : fg.rgb);

const channel = (c) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const luminance = (rgb) => 0.2126 * channel(rgb[0]) + 0.7152 * channel(rgb[1]) + 0.0722 * channel(rgb[2]);
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/* ── Couples that a library really draws ───────────────────────────────── */

const TEXT = 4.5;
const NON_TEXT = 3;

/**
 * Couple — `[text, background, substrate?]`.
 * Suffix `/10` In background, it means exactly what Tailwind emmitte for `bg-x/10`.
 * The semi-translucent background is composited into substrate (`background` (i) The default (i.e. default),
 * Because `muted`/`accent`/`secondary` In the dark topic, white with alpha.
 */
const pairs = [
  // Basic text
  ["foreground", "background"],
  ["foreground", "card"],
  ["card-foreground", "card"],
  ["popover-foreground", "popover"],

  // Smolder text: surface and on muted/accent
  ["muted-foreground", "background"],
  ["muted-foreground", "card"],
  ["muted-foreground", "muted", "background"],
  ["muted-foreground", "muted", "card"],
  ["muted-foreground", "accent", "background"],
  ["muted-foreground", "accent", "card"],

  // Inverted and secondary counter-rolls
  ["primary-foreground", "primary"],
  ["secondary-foreground", "secondary", "background"],
  ["secondary-foreground", "secondary", "card"],

  // Status: color itself, text and 10% fill (Bage, Alert, Callout, Meter)
  ...["success", "warning", "destructive"].flatMap((s) => [
    [s, "background"],
    [s, "card"],
    [`${s}-foreground`, s],
    [`${s}/10`, "background"],
    [`${s}/10`, "card"],
  ]),

  // Own-made chips
  ["tag-foreground", "tag", "card"],
  ["tag-foreground", "tag", "background"],
  ["banner-foreground", "banner"],
  ["banner-muted", "banner"],
  ["on-dark", "banner"],

  // Code window: surface followed by topic, text and illumination are required to read
  ["code-text", "code-bg"],
  ["code-muted", "code-bg"],
  ["code-tab", "code-chrome"],
  ["code-strong", "code-bg"],
  ...["keyword", "string", "number", "comment", "function", "attr", "tag", "type"].map((kind) => [
    `code-${kind}`,
    "code-bg",
  ]),
];

/** Nontextual meanings are a lower threshold. */
const nonText = [
  ["ring", "background", undefined, "Focus ring on page"],
  ["ring", "card", undefined, "The card focus ring"],
];

/* ── Run ───────────────────────────────────────────────────────────────── */

/** The couple’s signature is real Tailwind classes, not the names of the tokens. */
const describe = (name) => `bg-${name.replace(/\/10$/, "/10")}`;

/** He thinks it’s a couple: `fg` Maybe `token/10` (colored with an alpha 10%). */
function pairRatio(fgName, bgName, underName, scope) {
  const under = color(underName ?? "background", scope);
  const underRgb = composited(under, color("background", scope).rgb);

  const [bgToken, alpha] = bgName.endsWith("/10") ? [bgName.slice(0, -3), 0.1] : [bgName, undefined];
  const bg = color(bgToken, scope);
  const bgRgb = composited(bg, underRgb);
  const effectiveBg = alpha === undefined ? bgRgb : composited({ rgb: bg.rgb, a: alpha }, bgRgb);

  const fg = color(fgName.split("/")[0], scope);
  return { value: ratio(composited(fg, effectiveBg), effectiveBg), fg: fg.value, bg: bg.value };
}

const rows = [];
const check = (themeName, scope, [fgName, bgName, underName, what]) => {
  const need = what ? NON_TEXT : TEXT;
  const { value, fg, bg } = pairRatio(fgName, bgName, underName, scope);
  const text = what ?? `text-${fgName} as at ${describe(bgName)}${underName ? ` above bg-${underName}` : ""}`;
  rows.push({ theme: themeName, text, value, need, fg, bg, ok: value >= need });
};

for (const [themeName, scope] of [
  ["Light", light],
  ["dark", dark],
]) {
  for (const pair of pairs) check(themeName, scope, pair);
  for (const pair of nonText) check(themeName, scope, pair);
}

if (process.argv.includes("--verbose")) {
  for (const r of rows) {
    console.log(`${r.ok ? "✓" : "✗"} [${r.theme}] ${r.text.padEnd(50)} ${r.value.toFixed(2)}:1 (required) ${r.need})`);
  }
}

const failed = rows.filter((r) => !r.ok);
if (failed.length > 0) {
  console.error(`\n  Counterpoint below WCAG AA (${failed.length}):`);
  for (const r of failed) {
    console.error(`  · [${r.theme}] ${r.text}: ${r.value.toFixed(2)}:1, I need ${r.need}  (${r.fg} as at ${r.bg})`);
  }
  process.exit(1);
}

console.log(`Checked token pairs: ${rows.length} - Light and dark themes, ${pairs.length + nonText.length} on the theme of the`);
console.log("✓ Text contrast meets 4.5:1 and focus indicators meet 3:1");

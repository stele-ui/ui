import type { Locale } from "../i18n";

/* ────────────────────────────────────────────────────────────────────────────
   TEXTS OF THE TOPIC AND TOPICS

   Disbursement `packages/stele-ui/src/styles/theme.css`:: Palitrate, size scale,
   A printing press with a basic 14px, a dark theme, and, most importantly, how
   Re-identify the currents to your brand without touching the components.

   The candles are drawn through `var(--token)`, not the classes will use: page
   shows the values as they are and does not depend on whether the class is in
   Tailwind scan. The data of the candles are here, the markings are in the component.
   ──────────────────────────────────────────────────────────────────────────── */

/** Creek: name of the token, short signature and explanation. */
export type Swatch = { token: string; label: string; note: string };

export type ThemingTexts = {
  metaTitle: string;
  metaDescription: string;
  title: string;
  intro: string;
  headings: {
    tokens: string;
    surfaces: string;
    text: string;
    borders: string;
    sizes: string;
    typography: string;
    dark: string;
    override: string;
  };
  tokens: string[];
  surfaces: { lead: string; rows: Swatch[] };
  text: { lead: string; rows: Swatch[] };
  borders: { lead: string; rows: Swatch[] };
  sizes: {
    lead: string;
    columns: [string, string, string];
    sizes: string[][];
    radii: string[][];
  };
  typography: {
    lead: string;
    columns: [string, string, string];
    rows: string[][];
    fonts: string;
  };
  dark: { lead: string; snippet: string; note: string };
  override: { lead: string; snippet: string; note: string };
};

const ru: ThemingTexts = {
  metaTitle: "Настройка светлой и тёмной тем",
  metaDescription:
    "Узнайте, как настроить цвета, размеры и скругления в Stele UI через CSS-переменные и сразу показывать страницу в светлой или тёмной теме.",
  title: "Настройка темы",
  intro:
    "Хотите изменить цвет кнопок или скругление карточек во всём приложении? Задайте свои значения в одном CSS-файле, и компоненты подхватят их. " +
    "Для начала <a href=\"{installation}\">подключите стили Stele UI</a>. Ниже можно свериться с настройками по умолчанию и посмотреть пример своей темы.",
  headings: {
    tokens: "Откуда берутся цвета и размеры",
    surfaces: "Цвета фона",
    text: "Цвета текста, действий и статусов",
    borders: "Рамки и обводка фокуса",
    sizes: "Размеры и скругления",
    typography: "Шрифты и размеры текста",
    dark: "Тёмная тема",
    override: "Свои цвета и скругления",
  },
  tokens: [
    "Цвета светлой темы заданы в <code>:root</code>, а цвета тёмной — в <code>.dark</code>. В файле <code>@stele-ui/ui/theme.css</code> " +
      "блок <code>@theme inline</code> связывает эти CSS-переменные с классами Tailwind. Например, <code>bg-card</code> берёт цвет из <code>--card</code> через <code>--color-card</code>.",
    "Так же работают и общие размеры. Например, класс <code>h-control-md</code> берёт высоту из <code>--spacing-control-md</code>. " +
      "Такие именованные значения называют дизайн-токенами.",
  ],
  surfaces: {
    lead:
      "В светлой теме белые карточки выделяются на светло-сером фоне. В тёмной фон карточки чуть светлее фона страницы. " +
      "Для шапки таблицы или выделенной строки внутри карточки подойдёт <code>bg-surface</code>.",
    rows: [
      { token: "--background", label: "background", note: "фон страницы" },
      { token: "--card", label: "card", note: "фон карточки" },
      { token: "--popover", label: "popover", note: "фон всплывающей панели" },
      { token: "--surface", label: "surface", note: "подложка внутри карточки" },
      { token: "--muted", label: "muted", note: "приглушённый фон" },
      { token: "--accent", label: "accent", note: "подсветка при наведении" },
      { token: "--secondary", label: "secondary", note: "фон второстепенной кнопки" },
      { token: "--tag-bg", label: "tag", note: "фон тега" },
    ],
  },
  text: {
    lead:
      "Используйте <code>text-foreground</code> для основного текста и <code>text-muted-foreground</code> для пояснений. " +
      "Цвета <code>success</code>, <code>warning</code> и <code>danger</code> помогают заметить статус. Добавляйте подпись, например «Сохранено», чтобы статус был понятен и без цвета.",
    rows: [
      { token: "--foreground", label: "foreground", note: "основной текст" },
      { token: "--muted-foreground", label: "muted-foreground", note: "второстепенный текст" },
      { token: "--primary", label: "primary", note: "фон кнопки главного действия" },
      { token: "--success", label: "success", note: "успешный результат" },
      { token: "--warning", label: "warning", note: "предупреждение" },
      { token: "--danger", label: "danger", note: "опасность, удаление" },
    ],
  },
  borders: {
    lead:
      "Рамки толщиной 1 px отделяют элементы друг от друга. Чтобы при навигации с клавиатуры было видно, где находится фокус, " +
      "тема задаёт обводку <code>outline: 2px solid var(--ring)</code> с отступом 2 px.",
    rows: [
      { token: "--border", label: "border", note: "рамка толщиной 1 px" },
      { token: "--border-hover", label: "border-hover", note: "рамка при наведении" },
      { token: "--input", label: "input", note: "рамка поля ввода" },
      { token: "--ring", label: "ring", note: "обводка фокуса" },
    ],
  },
  sizes: {
    lead:
      "Если кнопка, поле ввода и выпадающий список стоят в одном ряду, выберите для них один размер. У всех трёх будет одинаковая высота.",
    columns: ["Класс", "Значение", "Где применяется"],
    sizes: [
      ["<code>h-control-sm</code>", "28px", "компактные кнопки и поля"],
      ["<code>h-control-md</code>", "36px", "кнопки и поля обычного размера"],
      ["<code>h-control-lg</code>", "44px", "крупные кнопки и поля"],
      ["<code>size-icon-btn</code>", "32×32px", "кнопка с иконкой без текста"],
      ["<code>h-header</code>", "56px", "шапка страницы"],
    ],
    radii: [
      ["<code>rounded-xs</code>", "2px", "теги и плашки"],
      ["<code>rounded-sm</code>", "3px", "небольшие метки"],
      ["<code>rounded-md</code>", "4px", "кнопки, поля и карточки"],
      ["<code>rounded-lg</code>", "6px", "крупные панели"],
      ["<code>rounded-xl</code>", "10px", "модальные окна"],
    ],
  },
  typography: {
    lead:
      "Основной и минимальный размер текста в Stele UI — <strong>14 px</strong>. Класс <code>label-mono</code> сохраняет этот размер и выделяет техническую подпись заглавными буквами с увеличенным расстоянием между ними. " +
      "Минимальный размер проверяет команда <code>pnpm check:fonts</code>.",
    columns: ["Класс", "Размер текста", "Назначение"],
    rows: [
      ["<code>text-sm</code>", "14px", "основной размер текста"],
      ["<code>text-xs</code>", "14px", "подписи и вспомогательный текст"],
      ["<code>text-base</code>", "16px", "вводный абзац"],
      ["<code>text-lg</code>", "18px", "заголовок карточки"],
      ["<code>label-mono</code>", "14px", "моноширинные технические подписи"],
    ],
    fonts:
      "Stele UI использует Inter для интерфейса и JetBrains Mono для кода и подписей. Оба шрифта входят в пакет под лицензией SIL OFL 1.1. " +
      'Чтобы подключить их, добавьте <code>@import "@stele-ui/ui/fonts.css"</code>.',
  },
  dark: {
    lead:
      "Чтобы включить тёмную тему, добавьте класс <code>dark</code> к элементу <code>&lt;html&gt;</code>. " +
      "Тема связывает с этим классом варианты Tailwind с префиксом <code>dark:</code> через <code>@custom-variant dark (&amp;:is(.dark *))</code>.",
    snippet: `<!-- Поместите скрипт прямо в <head>, чтобы сразу показать нужную тему. -->
<script is:inline>
  (() => {
    try {
      const stored = localStorage.getItem("stele-docs-theme");
      const dark =
        stored === "dark" || stored === "light"
          ? stored === "dark"
          : matchMedia("(prefers-color-scheme: dark)").matches;
      document.documentElement.classList.toggle("dark", dark);
    } catch {}
  })();
</script>`,
    note:
      "Скрипт сначала проверяет сохранённый выбор, а при его отсутствии берёт тему из настроек системы. " +
      "Поместите его в <code>&lt;head&gt;</code> перед стилями, чтобы браузер сразу показал страницу в нужной теме.",
  },
  override: {
    lead:
      "Добавьте свои значения в <code>:root</code> после импорта темы. Для тёмной темы укажите значения в <code>.dark</code>. " +
      "В примере меняются фон и цвет текста, оформление главной кнопки и скругление карточек.",
    snippet: `/* Значения приложения идут после импорта темы Stele UI. */
@import "tailwindcss";
@import "@stele-ui/ui/theme.css";

:root {
  --background: oklch(0.98 0 0);
  --foreground: oklch(0.2 0 0);
  --primary: oklch(0.45 0.18 264);
  --primary-foreground: oklch(0.99 0 0);
  --radius-md: 8px;
}

.dark {
  --background: oklch(0.18 0 0);
  --foreground: oklch(0.93 0 0);
}`,
    note:
      'После смены цветов <a href="{accessibility}">проверьте контраст</a> в обеих темах. ' +
      'Посмотреть, где используются эти стили, можно в <a href="{components}">каталоге компонентов</a>.',
  },
};

const en: ThemingTexts = {
  metaTitle: "Dark Mode and Design Tokens with Tailwind CSS v4",
  metaDescription:
    "Stele UI design tokens: the monochrome palette, the size scale, 2/4px radii, the 14px base size, the dark theme and how to rebrand by overriding tokens.",
  title: "Stele UI themes and design tokens",
  intro:
    "Every value in the kit lives in a single file — <code>@stele-ui/ui/theme.css</code>. Components contain no hex codes at all: " +
    "they use classes such as <code>bg-card</code> or <code>text-muted-foreground</code> backed by CSS custom properties. " +
    "After <a href=\"{installation}\">setting up Tailwind CSS v4</a>, override variables in your app stylesheet after the theme import. Components pick up the new values through the cascade.",
  headings: {
    tokens: "How the tokens are built",
    surfaces: "Surfaces",
    text: "Text and statuses",
    borders: "Borders and focus",
    sizes: "Sizes and radii",
    typography: "Typography and the 14px size",
    dark: "Dark theme",
    override: "Rebranding",
  },
  tokens: [
    "The theme has three layers. The first is CSS custom properties in <code>:root</code> and <code>.dark</code>: the real values. " +
      "The second is an <code>@theme inline</code> block that turns them into Tailwind utilities (<code>--color-card</code> → <code>bg-card</code>, " +
      "<code>--spacing-control-md</code> → <code>h-control-md</code>). The third is components, which know about utilities only.",
    "The practical consequence: override the properties of the first layer, not classes and not component styles.",
  ],
  surfaces: {
    lead:
      "Hierarchy comes from steps of grey rather than shadows or colour. The light theme moves from a grey page to a white card; " +
      "the dark theme does the opposite, from a dark page to a lighter surface, so cards never sink into the background.",
    rows: [
      { token: "--background", label: "background", note: "page background" },
      { token: "--card", label: "card", note: "content surface" },
      { token: "--popover", label: "popover", note: "floating layer" },
      { token: "--surface", label: "surface", note: "inset area inside a card" },
      { token: "--muted", label: "muted", note: "muted fill" },
      { token: "--accent", label: "accent", note: "hover highlight" },
      { token: "--secondary", label: "secondary", note: "secondary action" },
      { token: "--tag-bg", label: "tag", note: "tag chip" },
    ],
  },
  text: {
    lead:
      "Body text is <code>foreground</code>, secondary text is <code>muted-foreground</code>. There are no decorative accents in the system: " +
      "the three semantic colours (<code>success</code>, <code>warning</code>, <code>danger</code>) appear in text and status icons only " +
      "and never carry meaning alone — a label always sits next to them.",
    rows: [
      { token: "--foreground", label: "foreground", note: "body text" },
      { token: "--muted-foreground", label: "muted-foreground", note: "secondary text" },
      { token: "--primary", label: "primary", note: "inverted action" },
      { token: "--success", label: "success", note: "success (text and icons only)" },
      { token: "--warning", label: "warning", note: "warning" },
      { token: "--danger", label: "danger", note: "danger, destructive action" },
    ],
  },
  borders: {
    lead:
      "The border is the main separator in a monochrome system: 1px, with no radius above 4px on controls. " +
      "The focus ring is declared once for the whole kit in the base layer of the theme: <code>outline: 2px solid var(--ring)</code> with a 2px offset. " +
      "Components never override it.",
    rows: [
      { token: "--border", label: "border", note: "1px hairline border" },
      { token: "--border-hover", label: "border-hover", note: "border under the cursor" },
      { token: "--input", label: "input", note: "input border" },
      { token: "--ring", label: "ring", note: "focus ring" },
    ],
  },
  sizes: {
    lead:
      "Control heights come from tokens, so a button, an input and a select of the same step always line up — " +
      "which shows in forms where controls sit in a row.",
    columns: ["Class", "Value", "Where"],
    sizes: [
      ["<code>h-control-sm</code>", "28px", "compact control"],
      ["<code>h-control-md</code>", "36px", "default control"],
      ["<code>h-control-lg</code>", "44px", "large control"],
      ["<code>size-icon-btn</code>", "32×32px", "icon-only button"],
      ["<code>h-header</code>", "56px", "header"],
    ],
    radii: [
      ["<code>rounded-xs</code>", "2px", "tags and chips"],
      ["<code>rounded-sm</code>", "3px", "small badges"],
      ["<code>rounded-md</code>", "4px", "controls and cards"],
      ["<code>rounded-lg</code>", "6px", "large layers"],
      ["<code>rounded-xl</code>", "10px", "modal windows"],
    ],
  },
  typography: {
    lead:
      "The base size of the kit is <strong>14px</strong> and that rule has no exceptions: nothing in the components or in these docs goes below it. " +
      "Small technical labels are set in mono, uppercase and letter-spaced (<code>label-mono</code>) rather than shrunk. " +
      "The rule is enforced automatically — <code>pnpm check:fonts</code>.",
    columns: ["Class", "Size", "Purpose"],
    rows: [
      ["<code>text-sm</code>", "14px", "the kit's base size"],
      ["<code>text-xs</code>", "14px", "pinned: we never go smaller"],
      ["<code>text-base</code>", "16px", "lead and intro text"],
      ["<code>text-lg</code>", "18px", "card title"],
      ["<code>label-mono</code>", "14px", "uppercase, letter-spaced, mono"],
    ],
    fonts:
      "The typefaces are Inter for the interface and JetBrains Mono for code and labels. Both ship under SIL OFL 1.1 inside the package: " +
      '<code>@import "@stele-ui/ui/fonts.css"</code>.',
  },
  dark: {
    lead:
      "The theme is a <code>.dark</code> class on <code>&lt;html&gt;</code>. The kit declares " +
      "<code>@custom-variant dark (&amp;:is(.dark *))</code>, so <code>dark:</code> utilities work out of the box. " +
      "No <code>data-theme</code>, no duplicate attributes — Tailwind variants would break.",
    snippet: `<!-- Inline in <head>, before the first paint: otherwise the light theme flashes. -->
<script is:inline>
  (() => {
    try {
      const stored = localStorage.getItem("stele-docs-theme");
      const dark =
        stored === "dark" || stored === "light"
          ? stored === "dark"
          : matchMedia("(prefers-color-scheme: dark)").matches;
      document.documentElement.classList.toggle("dark", dark);
    } catch {}
  })();
</script>`,
    note:
      "The script has to be inline and has to sit in <code>&lt;head&gt;</code> before the styles: only then is the dark theme applied before the first " +
      "paint and no flash appears. The toggle in the header of these docs reads the class that is already set, so server and client markup match.",
  },
  override: {
    lead:
      "A rebrand is a second <code>:root</code> after the theme import. Overriding the properties you need is enough: components pick them up automatically, " +
      "because they contain no colour values of their own.",
    snippet: `/* A rebrand means overriding tokens, not editing components. */
@import "tailwindcss";
@import "@stele-ui/ui/theme.css";

:root {
  --background: oklch(0.98 0 0);
  --foreground: oklch(0.2 0 0);
  --primary: oklch(0.45 0.18 264);
  --primary-foreground: oklch(0.99 0 0);
  --radius-md: 8px;
}

.dark {
  --background: oklch(0.18 0 0);
  --foreground: oklch(0.93 0 0);
}`,
    note:
      "Do not add hex codes to components and do not reach for <code>!important</code>: both break the dark theme, and CI checks for them " +
      "(<code>pnpm check:tokens</code>). If a token is missing, add it to the theme instead of working around the system. " +
      'Next: the <a href="{components}">component catalog</a> and <a href="{accessibility}">accessibility</a>.',
  },
};

export const THEMING: Record<Locale, ThemingTexts> = { canonical: en, en, ru };

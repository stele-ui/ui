import type { Locale } from "../i18n";

/* ────────────────────────────────────────────────────────────────────────────
   TEXTS OF THE ELEVABLISHED

   Which guarantees library, how it’s guaranteed and how to verify it
   “Accordingly to WCAG“ is not here: the specific mechanics listed are:
   Focus, keyboard, ARIA contract Kobalte, contrast, prefers-redact-moment--
   And what’s left on the consumer’s conscience.

   Numbers in the contrast table — Conclusion `tools/check-contrast.mjs` Current
   tokens: scripts compose semi-translutable fillers on substrate and rolls CI,
   if one pair falls below 4.5:1. the values are rounded to the tenth,
   So after the change of palette, they need to be checked against the run again.
   ──────────────────────────────────────────────────────────────────────────── */

export type AccessibilityTexts = {
  metaTitle: string;
  metaDescription: string;
  title: string;
  intro: string;
  headings: {
    approach: string;
    keyboard: string;
    focus: string;
    aria: string;
    contrast: string;
    colorIndependence: string;
    motion: string;
    testing: string;
  };
  approach: string[];
  keyboard: { lead: string; columns: [string, string]; rows: [string, string][]; note: string };
  focus: { lead: string; snippet: string; note: string };
  aria: { lead: string; columns: [string, string, string]; rows: [string, string, string][]; note: string };
  contrast: {
    lead: string;
    columns: [string, string, string];
    rows: [string, string, string][];
    note: string;
  };
  colorIndependence: string;
  motion: string;
  testing: { lead: string; snippet: string; note: string; seeAlso: string };
};

const ru: AccessibilityTexts = {
  metaTitle: "Доступность UI-компонентов в SolidJS",
  metaDescription:
    "Как проверить интерфейс Stele UI с клавиатуры и скринридером, подобрать контраст для светлой и тёмной тем и учесть настройку уменьшения анимации.",
  title: "Доступность компонентов",
  intro:
    "Меню, диалоги и другие компоненты используют <a href=\"https://kobalte.dev\">@kobalte/core</a> для навигации с клавиатуры и работы со скринридерами. " +
    "На готовом экране проверьте подписи элементов, порядок перехода по Tab и контраст в обеих темах. Пример поля с сообщением об ошибке есть в <a href=\"{solidjs-forms}\">руководстве по формам SolidJS</a>.",
  headings: {
    approach: "Что уже есть в компонентах",
    keyboard: "Навигация с клавиатуры",
    focus: "Как виден фокус",
    aria: "Атрибуты и состояния компонентов",
    contrast: "Контраст текста",
    colorIndependence: "Как показать статус без цвета",
    motion: "Уменьшение анимации",
    testing: "Как проверить доступность",
  },
  approach: [
    "<strong>Стандартные HTML-элементы.</strong> Кнопки, ссылки и поля используют <code>&lt;button&gt;</code>, <code>&lt;a&gt;</code> и <code>&lt;input&gt;</code> и сохраняют их привычное поведение.",
    "<strong>Управление с клавиатуры.</strong> Меню и диалоги берут управление фокусом и клавишами из Kobalte.",
    "<strong>Общие атрибуты состояний.</strong> Для стилей и тестов можно использовать <code>data-state</code>, <code>data-disabled</code>, <code>aria-invalid</code> и <code>aria-busy</code>.",
    '<strong>Декоративные иконки.</strong> Скринридеры пропускают их благодаря <code>aria-hidden="true"</code>.',
  ],
  keyboard: {
    lead: "Пройдите экран с клавиатуры. Если поведение зависит от компонента, сверьтесь с разделом «Доступность» на его странице.",
    columns: ["Клавиши", "Действие"],
    rows: [
      ["Tab / Shift+Tab", "Переход по интерактивным элементам в порядке документа"],
      ["Enter / Space", "Нажатие кнопки или смена состояния переключателя и флажка, в зависимости от элемента"],
      ["Esc", "Закрытие диалогов, всплывающих панелей, меню и выпадающих списков"],
      ["↑ ↓ ← →", "Переход по пунктам меню, вкладкам и датам, изменение значения ползунка"],
      ["Home / End", "Первый и последний элемент списка или строки"],
      ["⌘K / Ctrl+K", "Поиск по компонентам в документации"],
    ],
    note: "Пока модальный Dialog открыт, фокус остаётся внутри окна. После закрытия по Escape проверьте, что фокус вернулся на кнопку открытия.",
  },
  focus: {
    lead: "Тема задаёт общую обводку фокуса для интерактивных элементов.",
    snippet: `:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 2px;
}`,
    note:
      "Селектор <code>:focus-visible</code> позволяет браузеру показать обводку, когда её нужно видеть, например при переходе по Tab. У некоторых полей при фокусе меняется цвет рамки.",
  },
  aria: {
    lead: "Через эти атрибуты можно найти часть компонента в разметке или проверить его состояние.",
    columns: ["Атрибут", "Значения", "Смысл"],
    rows: [
      ["<code>data-slot</code>", "<code>dialog-content</code>, <code>card-header</code>, …", "Стабильная точка для стилей и тестов"],
      ["<code>data-state</code>", "<code>open</code> / <code>closed</code> / <code>checked</code> / <code>on</code>", "Состояние слоя или переключателя"],
      ["<code>data-disabled</code>", "присутствует", "Недоступно для взаимодействия"],
      ["<code>aria-invalid</code>", "<code>true</code>", "Ошибка валидации поля"],
      ["<code>aria-busy</code>", "<code>true</code>", "Идёт асинхронная операция"],
    ],
    note:
      "Составные компоненты связывают части: <code>DialogTitle</code> подписывает диалог, <code>Label</code> — поле, " +
      "а <code>aria-describedby</code> связывает поле с подсказкой или сообщением об ошибке. " +
      "Если компонент принимает <code>aria-label</code>, этот атрибут задаёт доступное имя интерактивного элемента.",
  },
  contrast: {
    lead:
      "Для обычного текста WCAG AA требует контраста не ниже <strong>4.5:1</strong>. В таблице показаны примеры сочетаний текста и фона в обеих темах.",
    columns: ["Пара", "Светлая", "Тёмная"],
    rows: [
      ["foreground на background", "17.3:1", "14.4:1"],
      ["muted-foreground на card", "5.7:1", "6.6:1"],
      ["muted-foreground на плашке muted", "4.9:1", "4.9:1"],
      ["primary-foreground на primary", "18.9:1", "14.4:1"],
      ["warning на background (худший статус)", "5.6:1", "6.9:1"],
      ["success на bg-success/10", "6.2:1", "6.9:1"],
    ],
    note:
      "Команда <code>pnpm check:contrast</code> проверяет обе темы, в том числе полупрозрачные фоны вроде <code>bg-muted</code> и <code>bg-success/10</code>. " +
      "Если вы меняете цвета темы, повторно проверьте контраст текста и обводки фокуса.",
  },
  colorIndependence:
    "Дополняйте цвет понятной подписью. Рядом с полем с ошибкой напишите, что нужно исправить, и задайте <code>aria-invalid</code>. " +
    "Рядом с зелёной точкой можно написать «Сохранено». Тогда статус будет понятен людям, которые по-разному воспринимают цвета.",
  motion:
    "Если пользователь включил уменьшение движения (<code>prefers-reduced-motion: reduce</code>), тема убирает плавную прокрутку и сводит анимацию к минимуму. " +
    "Переходы цвета и прозрачности сохраняются, чтобы реакция элементов на наведение оставалась заметной.",
  testing: {
    lead:
      "В тестах ищите элементы по роли и доступному имени. Например, тест ниже находит кнопку «Сохранить» по тому же имени, по которому её объявит скринридер. " +
      "Затем проверьте основные действия и состояния компонента, например <code>disabled</code> или <code>invalid</code>.",
    snippet: `import { render, screen } from "@solidjs/testing-library";
import { Button } from "@stele-ui/ui";

// Ищем кнопку по роли и доступному имени.
render(() => <Button>Сохранить</Button>);
screen.getByRole("button", { name: "Сохранить" });`,
    note:
      "После автоматических тестов пройдите готовый экран с клавиатуры. Проверьте порядок переходов и убедитесь, что фокус виден на каждом шаге.",
    seeAlso: "См. также <a href=\"{theming}\">настройку темы</a> и <a href=\"{components}\">каталог компонентов</a>.",
  },
};

const en: AccessibilityTexts = {
  metaTitle: "Accessible UI Components in SolidJS",
  metaDescription:
    "Accessibility in Stele UI: keyboard navigation, a single focus ring, the Kobalte ARIA contract, text contrast and prefers-reduced-motion support across {total} components.",
  title: "Component accessibility in SolidJS",
  intro:
    "Many interactive Stele UI components use <a href=\"https://kobalte.dev\">@kobalte/core</a> for keyboard behaviour and ARIA. " +
    "Check accessible names, focus order and readability in both themes when composing a screen. For field errors, follow the <a href=\"{solidjs-forms}\">SolidJS forms guide</a>.",
  headings: {
    approach: "Approach",
    keyboard: "Keyboard",
    focus: "Focus",
    aria: "ARIA contract",
    contrast: "Contrast",
    colorIndependence: "Colour is never the only signal",
    motion: "Motion",
    testing: "How it is tested",
  },
  approach: [
    "<strong>Real elements.</strong> Interactive parts are <code>&lt;button&gt;</code>, <code>&lt;a&gt;</code> and <code>&lt;input&gt;</code>, never <code>&lt;div onClick&gt;</code>.",
    "<strong>Primitives over homegrown code.</strong> If Kobalte already implements a behaviour, we take it. A custom implementation is allowed only when it keeps the ARIA contract and keyboard navigation intact.",
    "<strong>One contract across the kit.</strong> States are marked the same way everywhere: <code>data-state</code>, <code>data-disabled</code>, <code>aria-invalid</code>, <code>aria-busy</code>. Both styles and tests are written against those attributes.",
    '<strong>Decorative icons are hidden.</strong> Anything that carries no meaning is marked <code>aria-hidden="true"</code> and stays out of the screen reader.',
  ],
  keyboard: {
    lead: "Anything you can do with a mouse you can do with a keyboard. This is the baseline the Kobalte primitives provide.",
    columns: ["Keys", "Action"],
    rows: [
      ["Tab / Shift+Tab", "Move through interactive elements in document order"],
      ["Enter / Space", "Activate buttons, toggles, checkboxes"],
      ["Esc", "Close dialogs, popovers, menus and selects"],
      ["↑ ↓ ← →", "Move inside menus, lists, tabs, the calendar, the slider"],
      ["Home / End", "First and last item of a list or row"],
      ["⌘K", "Search components in these docs"],
    ],
    note: "A modal Dialog keeps focus inside while open. Check that Escape returns focus to the trigger. Keyboard behaviour in Popover, Menu and Select depends on the component's role and settings.",
  },
  focus: {
    lead: "The focus ring is declared once, in the base layer of the theme, and every component inherits it:",
    snippet: `:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 2px;
}`,
    note:
      "Two consequences follow. The ring only shows up during keyboard navigation: <code>:focus-visible</code> does not fire on a mouse click. " +
      "And components never override the ring — except where it would be invisible anyway (an input with its own border changes the border colour instead). " +
      "Focus is never removed with <code>outline: none</code> unless something replaces it.",
  },
  aria: {
    lead: "The state vocabulary is the same across the kit: tests and external selectors rely on it.",
    columns: ["Attribute", "Values", "Meaning"],
    rows: [
      ["<code>data-slot</code>", "<code>dialog-content</code>, <code>card-header</code>, …", "A stable hook for styles and tests"],
      ["<code>data-state</code>", "<code>open</code> / <code>closed</code> / <code>checked</code> / <code>on</code>", "State of an overlay or a toggle"],
      ["<code>data-disabled</code>", "present", "Not available for interaction"],
      ["<code>aria-invalid</code>", "<code>true</code>", "The field failed validation"],
      ["<code>aria-busy</code>", "<code>true</code>", "An async operation is running"],
    ],
    note:
      "Composite components wire their parts together: <code>DialogTitle</code> labels the dialog, <code>Label</code> labels the field, " +
      "<code>aria-describedby</code> points at the error hint. When a component accepts <code>aria-label</code>, it forwards it to the " +
      "interactive element rather than to a wrapper.",
  },
  contrast: {
    lead:
      "The smallest size in the kit is 14px, so the WCAG AA target is a ratio of at least <strong>4.5:1</strong> for body text. " +
      "The palette is chosen to clear that bar in both themes:",
    columns: ["Pair", "Light", "Dark"],
    rows: [
      ["foreground on background", "17.3:1", "14.4:1"],
      ["muted-foreground on card", "5.7:1", "6.6:1"],
      ["muted-foreground on the muted chip", "4.9:1", "4.9:1"],
      ["primary-foreground on primary", "18.9:1", "14.4:1"],
      ["warning on background (worst status)", "5.6:1", "6.9:1"],
      ["success on bg-success/10", "6.2:1", "6.9:1"],
    ],
    note:
      "The table is a sample: the automated check covers both themes, translucent fills such as <code>bg-muted</code> and <code>bg-success/10</code> included. " +
      "<code>pnpm check:contrast</code> checks theme pairs and the focus indicator. " +
      "Rebranding the tokens? Recalculate contrast: the colour may change, the threshold may not.",
  },
  colorIndependence:
    "The system has three semantic colours and none of them works alone: a status always comes with text or an icon. " +
    "A field error is not just a red border — it is <code>aria-invalid</code> plus a message; success is not just a green dot but also a label. " +
    "The interface stays readable in monochrome: with colour blindness or on a black-and-white printout.",
  motion:
    "The theme respects <code>prefers-reduced-motion: reduce</code>: animations and transitions drop to 0.01ms, while colour and opacity changes remain — " +
    "otherwise the interface stops responding to hover and feels dead. Smooth anchor scrolling is disabled in that mode as well.",
  testing: {
    lead:
      "Every component has a test: render and accessible name, the key interaction, the <code>disabled</code> or <code>invalid</code> state, " +
      "a class override and attribute passthrough. Selectors go by role and accessible name rather than CSS classes: a test that looks for " +
      "<code>div.foo</code> breaks on the next layout change and says nothing about accessibility.",
    snippet: `import { render, screen } from "@solidjs/testing-library";
import { Button } from "@stele-ui/ui";

// Select by role and accessible name, not by class or data-slot.
render(() => <Button>Save</Button>);
screen.getByRole("button", { name: "Save" });`,
    note:
      "The stack is <code>vitest</code> + <code>@solidjs/testing-library</code> + <code>jsdom</code>. Tooling does not replace a manual pass: " +
      "walk through keyboard and focus by hand for new components and record the result in the Accessibility section of the component page.",
    seeAlso: "See also: <a href=\"{theming}\">theming and tokens</a> and the <a href=\"{components}\">component catalog</a>.",
  },
};

export const ACCESSIBILITY: Record<Locale, AccessibilityTexts> = { canonical: en, en, ru };

import type { Locale } from "../i18n";

/* ────────────────────────────────────────────────────────────────────────────
   TEXTS OF COMPONENT CATAL

   The only page that shows the composition of the whole library is including
   The components whose pages are still written are marked “Are Soon“ and not anywhere
   Lists, groups and metering are taken from `registry.json`, there’s only one
   Text; `{count}` is the agreed numerical
   (`componentsCount`), because “1 component“ and “11 components“ are different
   words.
   ──────────────────────────────────────────────────────────────────────────── */

export type CatalogTexts = {
  metaTitle: string;
  metaDescription: string;
  title: string;
  lead: string;
  pending: string;
};

const ru: CatalogTexts = {
  metaTitle: "UI-компоненты SolidJS на Tailwind CSS v4",
  metaDescription:
    "Каталог компонентов SolidJS на Tailwind CSS v4. Изучите API и попробуйте кнопки, формы, диалоги, меню и таблицы данных.",
  title: "UI-компоненты для SolidJS",
  lead:
    "В каталоге {componentCount} — от кнопок и полей ввода до графиков и чатов с ИИ. " +
    "Откройте нужный компонент, чтобы попробовать его, посмотреть код и свериться с параметрами.",
  pending: "Отметка «скоро» означает, что страница компонента ещё готовится. Таких сейчас {count}.",
};

const en: CatalogTexts = {
  metaTitle: "SolidJS UI Components for Tailwind CSS v4",
  metaDescription:
    "Browse the SolidJS component catalog for Tailwind CSS v4. View APIs and try live examples for forms, menus, dialogs, and data tables.",
  title: "SolidJS UI Components",
  lead:
    "{total} ready-made components across seven functional groups — from foundational controls and forms to charts and AI model conversations. " +
    "All written in idiomatic SolidJS, styled with Tailwind CSS v4 tokens and built on @kobalte/core.",
  pending: "{count} are still waiting for a page — they are marked “soon” and will appear as they are written.",
};

export const CATALOG: Record<Locale, CatalogTexts> = { canonical: en, en, ru };

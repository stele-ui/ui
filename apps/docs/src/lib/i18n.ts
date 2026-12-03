export type Locale = "canonical" | "en" | "ru";
export type Language = "en" | "ru";

export const DEFAULT_LOCALE: Locale = "canonical";
export const LANGUAGE_STORAGE_KEY = "stele-ui:language";

export function languageForLocale(locale: Locale): Language {
  return locale === "ru" ? "ru" : "en";
}

export function localeFromPath(path: string): Locale {
  const segment = path.split("/")[1];
  return segment === "ru" || segment === "en" ? segment : DEFAULT_LOCALE;
}

export function stripLocale(pathWithoutBase: string): { locale: Locale; path: string } {
  const locale = localeFromPath(pathWithoutBase);
  const path = locale === DEFAULT_LOCALE ? pathWithoutBase : pathWithoutBase.slice(locale.length + 1);
  return { locale, path: path || "/" };
}

export function localizePath(path: string, locale: Locale): string {
  const clean = path.startsWith("/") ? path : "/" + path;
  return locale === DEFAULT_LOCALE ? clean : "/" + locale + (clean === "/" ? "" : clean);
}

export function currentLocale(): Locale {
  if (typeof document === "undefined") return DEFAULT_LOCALE;
  const route = document.documentElement.dataset.docRoute;
  return route === "ru" || route === "en" ? route : DEFAULT_LOCALE;
}

export const LOCALE_META = {
  canonical: { ogLocale: "en_US", short: "EN", name: "English" },
  en: { ogLocale: "en_US", short: "EN", name: "English" },
  ru: { ogLocale: "ru_RU", short: "RU", name: "Русский" },
} satisfies Record<Locale, { ogLocale: string; short: string; name: string }>;

const en = {
  "site.skipToContent": "Skip to content",
  "site.home": "Stele UI — home",
  "site.tagline": "A monochrome UI kit for SolidJS",
  "site.description": "Stele UI is a monochrome UI kit for SolidJS and Tailwind CSS v4.",

  "nav.sections": "Documentation sections",
  "nav.repo": "Stele UI repository",
  "nav.prev": "Previous",
  "nav.next": "Next",

  "theme.toDark": "Switch to dark theme",
  "theme.toLight": "Switch to light theme",

  "lang.group": "Documentation language",
  "lang.current": "Current language",
  "lang.fallback": "Open the home page in the selected language",

  "sidebar.nav": "Documentation navigation",
  "sidebar.sections": "Sections",
  "common.soon": "soon",

  "crumbs.label": "Breadcrumbs",
  "crumbs.home": "Home",
  "toc.title": "On this page",
  "toc.summary": "Page contents",
  "toc.anchor": "Link to section “{label}”",

  "section.docs": "Documentation",
  "section.components": "Components",

  "search.trigger": "Search documentation",
  "search.open": "Search…",
  "search.placeholder": "Components, guides, examples…",
  "search.query": "Search documentation",
  "search.dialog": "Search Stele UI documentation",
  "search.results": "Search results",
  "search.empty": "No results. Try a shorter query or a different term.",
  "search.loading": "Loading the search index…",
  "search.failed": "The search index couldn’t load.",
  "search.retry": "Try again",
  "search.hints": "↑↓ navigate · Enter open · Esc close",

  "mobile.open": "Open menu",
  "mobile.close": "Close menu",
  "mobile.dialog": "Stele UI documentation menu",
  "mobile.nav": "Mobile navigation",

  "footer.docs": "Documentation",
  "footer.resources": "Resources",
  "footer.about":
    "SolidJS components with a shared monochrome Tailwind CSS v4 theme. Kobalte provides keyboard navigation and ARIA behavior for interactive components.",
  "footer.version": "Version {version} · MIT License",
  "footer.repo": "Repository",
  "footer.readme": "README and quick start",
  "footer.kobalte": "Kobalte primitives",
  "footer.lucide": "lucide icons",
  "footer.license": "© {year} Stele UI · MIT",
  "footer.built": "Built with Astro 7 · SolidJS 1.9 · Tailwind 4",

  "guide.installation.label": "Installation",
  "guide.installation.description": "Package, tokens, first component",
  "guide.agent-skill.label": "Agent skill",
  "guide.agent-skill.description": "Set up a coding agent and build your first screen with Stele UI",
  "guide.theming.label": "Theming and tokens",
  "guide.theming.description": "Palette, surfaces, dark theme and token overrides",
  "guide.components.label": "Components",
  "guide.components.description": "Catalog: groups, statuses, live examples",
  "guide.blocks.label": "Examples",
  "guide.accessibility.label": "Accessibility",
  "guide.accessibility.description": "Keyboard, ARIA, contrast, motion",
  "guide.shadcn-solidjs.label": "Migrate from shadcn/ui",
  "guide.shadcn-solidjs.description": "Move components from React to SolidJS with a dialog example",
  "guide.solidjs-forms.label": "SolidJS forms",
  "guide.solidjs-forms.description": "Field markup, submit validation and error messages",
  "guide.solidjs-data-table.label": "SolidJS data tables",
  "guide.solidjs-data-table.description": "Columns, sorting, pagination and row selection",

  "component.siblings": "More in this group",
  "component.missingTitle": "No such component",
  "component.missingText": "It is not in the Stele UI registry: the address is outdated or misspelled.",
  "component.missingCatalog": "Open the catalog",
  "component.missingHome": "Home",
  "component.fallbackDescription": "The {title} component from {site}: API, examples, accessibility.",

  "catalog.noDescription": "The description will appear together with the component page.",
  "catalog.hintBefore": "Looking for a specific component? Press",
  "catalog.hintAfter": "and enter its name or what you want to do. To get started, see",
  "catalog.installation": "Installation",
  "catalog.translationPending": "The English page is in progress.",

  "notFound.code": "Error 404",
  "notFound.title": "Page not found",
  "notFound.description":
    "There is no such page in the Stele UI documentation. The component catalog, installation and tokens are one link away.",
  "notFound.text":
    "The address matched no section of the docs. Usually it is a typo, or a link to a component whose page is not written yet: the kit is wider than its documentation.",
  "notFound.catalog": "Open the catalog",
  "notFound.home": "Home",
  "notFound.searchBefore": "Or press",
  "notFound.searchAfter": "to search the documentation and examples.",
  "notFound.shortcutsTitle": "Where people usually go",
  "notFound.shortcutsLabel": "Popular sections",

  "preview.tabs.label": "Example view mode",
  "preview.tab.preview": "Preview",
  "preview.tab.code": "Code",
  "preview.loading": "Loading example…",
  "preview.missing.absent": "The live example “{name}” hasn’t been written yet.",
  "preview.missing.empty": "Demo “{name}” has no default export.",
  "preview.missing.expected": "Expected",
  "preview.missing.expectedTail": "with a default export and imports from @stele-ui/ui only",
  "preview.failed": "Example “{name}” failed to render.",
  "preview.retry": "Try again",
  "code.copy": "Copy",
  "code.copied": "Copied",
};

/** The interface key. */
export type UiKey = keyof typeof en;

const ru: typeof en = {
  "site.skipToContent": "Перейти к содержимому",
  "site.home": "Stele UI — на главную",
  "site.tagline": "Монохромный UI-кит для SolidJS",
  "site.description":
    "Stele UI — UI-кит для SolidJS на Tailwind CSS v4. Готовые компоненты с примерами кода и руководства по формам, таблицам и настройке темы.",

  "nav.sections": "Разделы документации",
  "nav.repo": "Репозиторий Stele UI",
  "nav.prev": "Предыдущий",
  "nav.next": "Следующий",

  "theme.toDark": "Включить тёмную тему",
  "theme.toLight": "Включить светлую тему",

  "lang.group": "Язык документации",
  "lang.current": "Текущий язык",

  "lang.fallback": "Страница ещё не переведена. Откроется главная на выбранном языке",

  "sidebar.nav": "Навигация по документации",
  "sidebar.sections": "Разделы",
  "common.soon": "скоро",

  "crumbs.label": "Хлебные крошки",
  "crumbs.home": "Главная",
  "toc.title": "На этой странице",
  "toc.summary": "Содержание страницы",
  "toc.anchor": "Ссылка на раздел «{label}»",

  "section.docs": "Документация",
  "section.components": "Компоненты",

  "search.trigger": "Поиск по документации",
  "search.open": "Поиск…",
  "search.placeholder": "Компоненты, руководства, примеры…",
  "search.query": "Поиск по документации",
  "search.dialog": "Поиск по документации Stele UI",
  "search.results": "Результаты поиска",
  "search.empty": "Ничего не нашлось. Сократите запрос или попробуйте другое слово.",
  "search.loading": "Загружаем поисковый индекс…",
  "search.failed": "Не удалось загрузить поисковый индекс.",
  "search.retry": "Повторить",
  "search.hints": "↑↓ выбрать · Enter открыть · Esc закрыть",

  "mobile.open": "Открыть меню",
  "mobile.close": "Закрыть меню",
  "mobile.dialog": "Меню документации Stele UI",
  "mobile.nav": "Мобильная навигация",

  "footer.docs": "Документация",
  "footer.resources": "Ресурсы",
  "footer.about":
    "Компоненты для SolidJS с общей монохромной темой на Tailwind CSS v4. " +
    "Клавиатурная навигация и ARIA в интерактивных компонентах опираются на Kobalte.",
  "footer.version": "Версия {version} · лицензия MIT",
  "footer.repo": "Репозиторий",
  "footer.readme": "README и быстрый старт",

  "footer.kobalte": "Документация Kobalte",
  "footer.lucide": "Иконки lucide",
  "footer.license": "© {year} Stele UI · MIT",
  "footer.built": "Собрано на Astro 7 · SolidJS 1.9 · Tailwind 4",

  "guide.installation.label": "Установка",
  "guide.installation.description": "Подключите пакет и стили, затем добавьте первый компонент",
  "guide.agent-skill.label": "Скилл для агента",
  "guide.agent-skill.description": "Дайте агенту примеры и справочник Stele UI, чтобы собрать первый экран",
  "guide.theming.label": "Настройка темы",
  "guide.theming.description": "Измените цвета и скругления, включите тёмный режим",
  "guide.components.label": "Компоненты",
  "guide.components.description": "Найдите компонент, попробуйте его и посмотрите код",
  "guide.blocks.label": "Примеры",
  "guide.accessibility.label": "Доступность",
  "guide.accessibility.description": "Навигация с клавиатуры, скринридеры, контраст и анимация",
  "guide.shadcn-solidjs.label": "Переход с shadcn/ui",
  "guide.shadcn-solidjs.description": "Перенос компонентов с React на SolidJS на примере диалога",
  "guide.solidjs-forms.label": "Формы в SolidJS",
  "guide.solidjs-forms.description": "Свяжите поля с подписями и покажите ошибки при отправке",
  "guide.solidjs-data-table.label": "Таблицы данных в SolidJS",
  "guide.solidjs-data-table.description": "Настройте столбцы, сортировку, страницы и выбор строк",

  "component.siblings": "Другие компоненты в этой группе",
  "component.missingTitle": "Такого компонента нет",
  "component.missingText": "Проверьте адрес или найдите нужный компонент в каталоге.",
  "component.missingCatalog": "Открыть каталог",
  "component.missingHome": "На главную",
  "component.fallbackDescription": "Как пользоваться компонентом {title} в {site}. Примеры, параметры и доступность.",

  "catalog.noDescription": "Описание появится вместе со страницей компонента.",
  "catalog.hintBefore": "Нужен конкретный компонент? Нажмите",
  "catalog.hintAfter": "и введите название компонента или задачу. Как подключить Stele UI, рассказано в разделе",
  "catalog.installation": "Установка",
  "catalog.translationPending": "Английская страница ещё пишется.",


  "notFound.code": "Ошибка 404",
  "notFound.title": "Страницы нет",
  "notFound.description":
    "Страница не найдена. Вернитесь на главную документации Stele UI или откройте каталог компонентов.",
  "notFound.text":
    "Возможно, в адресе опечатка или ссылка устарела. Попробуйте найти нужный раздел с главной страницы.",
  "notFound.catalog": "Открыть каталог",
  "notFound.home": "На главную",
  "notFound.searchBefore": "Или нажмите",
  "notFound.searchAfter": "для поиска по документации и примерам.",
  "notFound.shortcutsTitle": "Популярные разделы",
  "notFound.shortcutsLabel": "Популярные разделы",

  "preview.tabs.label": "Как показать пример",
  "preview.tab.preview": "Пример",
  "preview.tab.code": "Код",
  "preview.loading": "Загружаем пример…",
  "preview.missing.absent": "Живой пример «{name}» ещё не написан.",
  "preview.missing.empty": "Демо «{name}» не экспортирует компонент по умолчанию.",
  "preview.missing.expected": "Ожидается",
  "preview.missing.expectedTail": "с компонентом по умолчанию и импортом только из @stele-ui/ui",
  "preview.failed": "Не удалось показать пример «{name}».",
  "preview.retry": "Попробовать снова",
  "code.copy": "Скопировать",
  "code.copied": "Скопировано",
};

const STRINGS: Record<Locale, typeof en> = { canonical: en, en, ru };

/**
 * Subset `{name}` The unknown parameters remain as they are.
 *
 * Exported not only for dictionary: long pages of guidance
 * (`lib/content/*`) c) are referenced in the form of `{theming}` - Only language knows
 * A page, so the address is at the time of the rendezvous.
 */
export function fillTemplate(template: string, params?: Record<string, string | number>): string {
  if (!params) return template;
  return template.replace(/\{([\w-]+)\}/g, (match, key: string) =>
    key in params ? String(params[key]) : match,
  );
}

/**
 * Language interface line. Main entry point on the server:
 * The page knows its language from the address, and `document` No server.
 */
export function translate(
  locale: Locale,
  key: UiKey,
  params?: Record<string, string | number>,
): string {
  return fillTemplate((STRINGS[locale] ?? STRINGS[DEFAULT_LOCALE])[key], params);
}

/** The interface line is in the current page language (in browser). */
export function t(key: UiKey, params?: Record<string, string | number>): string {
  return translate(currentLocale(), key, params);
}

/** Ready-made page interpreter: `const t = translator(locale)`. */
export function translator(locale: Locale): (key: UiKey, params?: Record<string, string | number>) => string {
  return (key, params) => translate(locale, key, params);
}

function plural(
  locale: Locale,
  count: number,
  forms: { ru: [string, string, string]; en: [string, string] },
): string {
  if (locale !== "ru") return `${count} ${count === 1 ? forms.en[0] : forms.en[1]}`;

  const hundred = Math.abs(count) % 100;
  const ten = hundred % 10;
  const form =
    hundred > 10 && hundred < 20
      ? forms.ru[2]
      : ten === 1
        ? forms.ru[0]
        : ten >= 2 && ten <= 4
          ? forms.ru[1]
          : forms.ru[2];
  return `${count} ${form}`;
}

/** «2 компонента» / «11 компонентов» / «2 components». */
export function componentsCount(locale: Locale, count: number): string {
  return plural(locale, count, {
    ru: ["компонент", "компонента", "компонентов"],
    en: ["component", "components"],
  });
}

const ruStatuses: Record<string, string> = {
  stable: "Стабильный",
  beta: "Бета",
  experimental: "Экспериментальный",
  draft: "Черновик",
};

export function componentStatus(locale: Locale, status: string): string {
  return locale === "ru" ? ruStatuses[status] ?? status : status;
}

import type { Locale } from "../i18n";

/* ────────────────────────────────────────────────────────────────────────────
   TEXTS OF THE MAIN

   The main answer is three questions for one screen: what is this system, how
   They look and work in the living and where to start integration.
   Figures and references are taken from the register (in the case of the(`registry.json`) and navigation.
   ──────────────────────────────────────────────────────────────────────────── */

type HomeTopic = {
  title: string;
  text: string;
  link: { path: string; label: string };
};

export type HomeTexts = {
  title: string;
  metaDescription: string;
  badge: string;
  heroLead: string;
  actions: { quickStart: string; catalog: string; agent: string };
  quickStart: string;
  stats: {
    components: string;
    groups: string;
    contrast: string;
    tokens: string;
  };
  showcase: {
    label: string;
    title: string;
    lead: string;
    exploreCatalog: string;
  };
  useCases: { title: string; items: HomeTopic[] };
  questions: { title: string; items: HomeTopic[] };
  features: {
    label: string;
    title: string;
    lead: string;
    items: { code: string; title: string; text: string; tags: string[] }[];
  };
  kit: {
    label: string;
    title: string;
    lead: string;
    link: string;
    more: string;
    allCardTitle: string;
    allCardText: string;
    allCardAction: string;
  };
  docs: {
    label: string;
    title: string;
    lead: string;
  };
};

const ru: HomeTexts = {
  title: "Компоненты для SolidJS и Tailwind CSS v4",
  metaDescription:
    "Соберите форму, сайт или панель управления на SolidJS и Tailwind CSS v4. В Stele UI — {componentCount} с примерами кода и общей темой.",
  badge: "Tailwind CSS v4 · SolidJS 1.9 · v{version}",
  heroLead:
    "Соберите первый экран из готовых компонентов. В Stele UI {componentCount} для SolidJS 1.9 — от кнопок и полей ввода до таблиц и чатов. " +
    "Если пишете код с агентом, подключите скилл Stele UI, чтобы он мог опираться на примеры и справочник библиотеки.",
  actions: {
    quickStart: "Быстрый старт",
    catalog: "Каталог компонентов",
    agent: "Подключить скилл",
  },
  quickStart: "pnpm add @stele-ui/ui",
  stats: {
    components: "в каталоге компонентов",
    groups: "функциональных групп",
    contrast: "контраст текста в обеих темах",
    tokens: "цветовых кодов в компонентах",
  },
  showcase: {
    label: "Живые примеры",
    title: "Попробуйте компоненты в деле",
    lead:
      "Переключите вкладки, раскройте шаги работы модели или попробуйте поля ввода. Если пример подходит для вашего проекта, возьмите его за основу.",
    exploreCatalog: "Смотреть все компоненты →",
  },
  useCases: {
    title: "Что можно собрать на Stele UI",
    items: [
      {
        title: "Сайт или лендинг",
        text: "Задайте общую ширину страницы с Container и разделите её на секции с Section. Из Card соберите блок с возможностями продукта, а главное действие выделите с помощью Button.",
        link: { path: "/components/section", label: "Секции и структура страницы" },
      },
      {
        title: "Формы и личные кабинеты",
        text: "Field связывает поле с подписью, подсказкой и ошибкой. Для короткого списка подойдёт Select. Если вариантов много, добавьте поиск через Combobox.",
        link: { path: "/docs/solidjs-forms", label: "Собрать форму с проверкой ввода" },
      },
      {
        title: "Дашборды и панели управления",
        text: "Покажите ключевые цифры в Stat, изменения за период — на Chart, а детали — в DataTable. В таблице уже есть сортировка, разбивка на страницы и выбор строк.",
        link: { path: "/docs/solidjs-data-table", label: "Собрать таблицу для панели управления" },
      },
    ],
  },
  questions: {
    title: "Как подключить и настроить Stele UI",
    items: [
      {
        title: "Как использовать библиотеку в Vite или Astro?",
        text: "Подключите пакет к проекту на SolidJS 1.9 с Tailwind CSS v4. Импортируйте тему и укажите через @source, где Tailwind искать классы компонентов.",
        link: { path: "/docs/installation", label: "Установить Stele UI" },
      },
      {
        title: "Как настроить светлую и тёмную темы?",
        text: "Задайте свои цвета и скругления в CSS после импорта темы. Чтобы включить тёмную палитру, добавьте класс dark к элементу html.",
        link: { path: "/docs/theming", label: "Настроить тему" },
      },
      {
        title: "Как собрать интерфейс с агентом?",
        text: "Добавьте скилл Stele UI в проект и опишите, что должен делать экран. В скилле есть список компонентов, их имена для импорта и примеры, которые агент может адаптировать.",
        link: { path: "/docs/agent-skill", label: "Подключить скилл Stele UI" },
      },
    ],
  },
  features: {
    label: "Архитектура",
    title: "Что уже есть в компонентах",
    lead: "Общие размеры полей и готовое управление фокусом помогают быстрее перейти к данным и логике конкретного экрана.",
    items: [
      {
        code: "01",
        title: "Единый стиль для приложения",
        text: "Кнопки, формы и таблицы используют одну палитру и общие размеры. Экран настроек и панель отчётов будут выглядеть как части одного продукта.",
        tags: ["Button", "DataTable", "Dialog", "Chart"],
      },
      {
        code: "02",
        title: "Спокойное оформление",
        text: "Тонкие рамки отделяют блоки, а оттенки серого помогают отличить карточку от фона. Цвет выделяет статусы, когда нужно заметить ошибку или подтверждение.",
        tags: ["Card", "Badge", "Separator", "Tag"],
      },
      {
        code: "03",
        title: "Навигация с клавиатуры",
        text: "Kobalte отвечает за фокус и клавиши в интерактивных компонентах. Например, меню можно открыть с клавиатуры, выбрать пункт стрелками и закрыть по Escape.",
        tags: ["Select", "Combobox", "Popover", "Tabs"],
      },
      {
        code: "04",
        title: "Привычный код SolidJS",
        text: "Управляйте состоянием через сигналы. TypeScript подскажет доступные варианты, а data-slot поможет найти нужную часть компонента для стилей или тестов.",
        tags: ["splitProps", "cva", "data-slot", "TypeScript"],
      },
      {
        code: "05",
        title: "Общие настройки темы",
        text: "Светлая и тёмная палитры уже в пакете. Меняйте цвета, высоту полей и скругления через CSS-переменные в одном месте.",
        tags: ["theme.css", "Light / Dark", "@theme inline"],
      },
      {
        code: "06",
        title: "Готовые детали для чата с ИИ",
        text: "Соберите чат с полем для запроса, сообщениями и вложениями. Добавьте уточняющие вопросы или покажите этапы работы модели.",
        tags: ["Trace", "PromptInput", "Message", "Stat"],
      },
    ],
  },
  kit: {
    label: "Компоненты",
    title: "Каталог компонентов",
    lead: "На странице компонента можно попробовать его в деле, посмотреть код и свериться со списком параметров.",
    link: "Открыть полный каталог →",
    more: "ещё",
    allCardTitle: "Весь каталог — {componentCount}",
    allCardText: "Откройте полный список или найдите нужный компонент через быстрый поиск.",
    allCardAction: "Перейти в каталог →",
  },
  docs: {
    label: "Руководства",
    title: "Документация",
    lead: "Начните с установки или откройте руководство по своей задаче. Можно настроить тему, собрать форму или подключить скилл для агента.",
  },
};

const en: HomeTexts = {
  title: "SolidJS UI Kit for Tailwind CSS v4",
  metaDescription:
    "Build forms, websites, and dashboards with {componentCount} for SolidJS and Tailwind CSS v4. Includes live examples and a shared theme.",
  badge: "Tailwind CSS v4 · SolidJS 1.9 · v{version}",
  heroLead:
    "Stele UI brings {total} ready-to-use SolidJS 1.9 components together in one monochrome theme. " +
    "Add the Stele UI skill to a compatible coding agent to build landing pages, account screens, and dashboards.",
  actions: {
    quickStart: "Quick start",
    catalog: "Component catalog",
    agent: "Use with an agent",
  },
  quickStart: "pnpm add @stele-ui/ui",
  stats: {
    components: "components in the kit",
    groups: "functional groups",
    contrast: "contrast in 2 themes",
    tokens: "hardcoded colors",
  },
  showcase: {
    label: "Interactive showcase",
    title: "Kit components in action",
    lead:
      "Every module below is built with public Stele UI components: switch tabs, " +
      "expand model reasoning steps, adjust form controls, and copy ready-to-use code.",
    exploreCatalog: "Browse components →",
  },
  useCases: {
    title: "Ready-to-use UI components for websites and web apps",
    items: [
      {
        title: "Websites and landing pages",
        text: "When building a site with SolidJS, use Container for the page width and Section to group related content. Present features with Card and use Button or a button-styled link for the main action.",
        link: { path: "/components/section", label: "Page structure with Section" },
      },
      {
        title: "Forms and account screens",
        text: "Use Field to associate a label, input and validation message. Choose Select for a list of options or Combobox when users need to search the list.",
        link: { path: "/docs/solidjs-forms", label: "Build a form with validation" },
      },
      {
        title: "Dashboards and admin panels",
        text: "Use Stat for key metrics, Chart for trends and DataTable for the records behind them. DataTable supports sorting, pagination and row selection.",
        link: { path: "/docs/solidjs-data-table", label: "Build a dashboard data table" },
      },
    ],
  },
  questions: {
    title: "How to install and configure Stele UI",
    items: [
      {
        title: "How do I use the library with Vite or Astro?",
        text: "Start with a SolidJS 1.9 project and Tailwind CSS v4. Install the package archive, import its theme and use @source to tell Tailwind where to find the component classes.",
        link: { path: "/docs/installation", label: "Install the UI kit in a SolidJS project" },
      },
      {
        title: "How do I configure light and dark themes?",
        text: "Override custom properties after importing the theme to adjust colours, radii and other design tokens. Add the .dark class to the root element to enable the dark palette.",
        link: { path: "/docs/theming", label: "Customise themes and CSS tokens" },
      },
      {
        title: "How do I migrate a shadcn/ui interface?",
        text: "Map component parts and variants to their equivalents. When moving a dialog to SolidJS, use a signal to control its open state and verify keyboard dismissal and focus return.",
        link: { path: "/docs/shadcn-solidjs", label: "Migrate a dialog to SolidJS" },
      },
    ],
  },
  features: {
    label: "Architecture",
    title: "System principles",
    lead:
      "An engineering-grade UI kit crafted for web applications, control panels, analytics dashboards, and AI interfaces.",
    items: [
      {
        code: "01",
        title: "{total} components in one system",
        text: "A complete suite of UI building blocks across seven groups — from foundational buttons, inputs, and modals to data tables, charts, and AI chat flows.",
        tags: ["Button", "DataTable", "Dialog", "Chart"],
      },
      {
        code: "02",
        title: "Strict monochrome aesthetic",
        text: "Depth and hierarchy come from stepped surfaces, typographic contrast, and 1px hairline borders rather than decorative gradients or heavy shadows.",
        tags: ["Card", "Badge", "Separator", "Tag"],
      },
      {
        code: "03",
        title: "Accessibility on @kobalte/core",
        text: "Focus management, keyboard navigation, WAI-ARIA contracts, and floating layers are powered by battle-tested Kobalte primitives and WCAG AA contrast.",
        tags: ["Select", "Combobox", "Popover", "Tabs"],
      },
      {
        code: "04",
        title: "Idiomatic SolidJS",
        text: "Fine-grained DOM updates via signals, splitProps, type-safe cva variants, and predictable compound component styling through data-slot attributes.",
        tags: ["splitProps", "cva", "data-slot", "TypeScript"],
      },
      {
        code: "05",
        title: "Tailwind CSS v4 design tokens",
        text: "Every color, radius, and control height lives in theme.css custom properties. Light and dark themes work out of the box, and rebranding takes one file.",
        tags: ["theme.css", "Light / Dark", "@theme inline"],
      },
      {
        code: "06",
        title: "Purpose-built for AI & data",
        text: "Dedicated components for agentic workflows and telemetry: collapsible reasoning traces, prompt inputs, questionnaires, KPI stats, and meters.",
        tags: ["Trace", "PromptInput", "Message", "Stat"],
      },
    ],
  },
  kit: {
    label: "Registry",
    title: "What is inside by group",
    lead: "Every component ships with a full prop specification, accessibility notes, unit tests, and a live interactive preview.",
    link: "Open full catalog →",
    more: "more",
    allCardTitle: "Full catalog — {total} components",
    allCardText: "Browse the complete index with statuses, descriptions, and live demos, or press ⌘K to search instantly.",
    allCardAction: "Browse catalog →",
  },
  docs: {
    label: "Guides",
    title: "Documentation",
    lead: "Install the package, customise the theme, and build interfaces with component guides or the Stele UI agent skill.",
  },
};

export const HOME: Record<Locale, HomeTexts> = { canonical: en, en, ru };

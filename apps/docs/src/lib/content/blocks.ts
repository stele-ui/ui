import { localizedHref } from "../nav";
import type { Locale } from "../i18n";

type BlockLayout = {
  id: string;
  label: Record<Locale, string>;
};

export const blocks = {
  finance: {
    title: { ru: "Финансы", canonical: "Finance", en: "Finance" },
    description: {
      ru: "Посмотрите финансовую сводку, движение денег и последние операции на одной панели.",
      canonical: "A financial dashboard with key metrics, charts, and recent transactions.",
      en: "A financial dashboard with key metrics, charts, and recent transactions.",
    },
    layouts: [
      { id: "overview", label: { ru: "Сводка", canonical: "Overview", en: "Overview" } },
      { id: "cashflow", label: { ru: "Денежный поток", canonical: "Cash flow", en: "Cash flow" } },
      { id: "journal", label: { ru: "Журнал операций", canonical: "Transaction journal", en: "Transaction journal" } },
    ],
    components: { stat: "Stat", chart: "Chart", table: "Table", badge: "Badge", pagination: "Pagination" },
  },
  saas: {
    title: { ru: "Панель управления SaaS", canonical: "SaaS admin", en: "SaaS admin" },
    description: {
      ru: "Панель для развёртывания приложений. Найдите проект или отберите проекты по окружению.",
      canonical: "A deployment console with project search and environment filters.",
      en: "A deployment console with project search and environment filters.",
    },
    layouts: [
      { id: "table", label: { ru: "Таблица", canonical: "Table", en: "Table" } },
      { id: "cards", label: { ru: "Карточки проектов", canonical: "Project cards", en: "Project cards" } },
      { id: "environments", label: { ru: "По окружениям", canonical: "By environment", en: "By environment" } },
    ],
    components: { input: "Input", "native-select": "NativeSelect", table: "Table", badge: "Badge" },
  },
  auth: {
    title: { ru: "Вход и регистрация", canonical: "Sign-in and sign-up", en: "Sign-in and sign-up" },
    description: {
      ru: "Формы входа и регистрации по электронной почте. Есть отдельный вариант для приглашений.",
      canonical: "Email sign-in and quick registration with a name and email address.",
      en: "Email sign-in and quick registration with a name and email address.",
    },
    layouts: [
      { id: "split", label: { ru: "Две панели", canonical: "Split screen", en: "Split screen" } },
      { id: "invitation", label: { ru: "Приглашение", canonical: "Invitation", en: "Invitation" } },
      { id: "inline", label: { ru: "Горизонтальная форма", canonical: "Inline form", en: "Inline form" } },
    ],
    components: { tabs: "Tabs", label: "Label", input: "Input", button: "Button" },
  },
  sidebars: {
    title: { ru: "Боковые панели", canonical: "Sidebars", en: "Sidebars" },
    description: {
      ru: "Три варианта навигации по проекту — меню с группами, компактная панель с иконками и панель, которая открывается справа.",
      canonical: "Grouped text navigation, a collapsible icon rail, and a right-side project drawer.",
      en: "Grouped text navigation, a collapsible icon rail, and a right-side project drawer.",
    },
    layouts: [
      { id: "none", label: { ru: "Постоянная", canonical: "Fixed", en: "Fixed" } },
      { id: "icon", label: { ru: "Панель с иконками", canonical: "Icon rail", en: "Icon rail" } },
      { id: "offcanvas", label: { ru: "Справа", canonical: "Right drawer", en: "Right drawer" } },
    ],
    components: { sidebar: "Sidebar", callout: "Callout" },
  },
  documentation: {
    title: { ru: "Документация", canonical: "Documentation", en: "Documentation" },
    description: {
      ru: "Страница технического руководства с навигацией, оглавлением и фрагментами кода.",
      canonical: "A technical guide with section navigation, a table of contents, and code snippets.",
      en: "A technical guide with section navigation, a table of contents, and code snippets.",
    },
    layouts: [
      { id: "handbook", label: { ru: "Три колонки", canonical: "Three columns", en: "Three columns" } },
      { id: "tutorial", label: { ru: "Пошаговое руководство", canonical: "Tutorial", en: "Tutorial" } },
      { id: "reference", label: { ru: "Справочник команд", canonical: "Command reference", en: "Command reference" } },
    ],
    components: { tabs: "Tabs", "code-block": "CodeBlock", callout: "Callout" },
  },
  mail: {
    title: { ru: "Почта", canonical: "Email", en: "Mail" },
    description: {
      ru: "Почтовый клиент с папками, поиском, списком писем и областью чтения.",
      canonical: "An email client with folders, search, a message list, and a reading pane.",
      en: "An email client with folders, search, a message list, and a reading pane.",
    },
    layouts: [
      { id: "panes", label: { ru: "Три панели", canonical: "Three panes", en: "Three panes" } },
      { id: "reading", label: { ru: "Режим чтения", canonical: "Reading view", en: "Reading view" } },
      { id: "digest", label: { ru: "Лента писем", canonical: "Message feed", en: "Message feed" } },
    ],
    components: { avatar: "Avatar", input: "Input", button: "Button", badge: "Badge" },
  },
  tasks: {
    title: { ru: "Задачи и календарь", canonical: "Tasks and calendar", en: "Tasks and calendar" },
    description: {
      ru: "Календарь со списком задач на выбранный день. Выполненные задачи можно отметить флажком.",
      canonical: "A task manager with a calendar, an agenda for the selected day, and completion tracking.",
      en: "A task manager with a calendar, an agenda for the selected day, and completion tracking.",
    },
    layouts: [
      { id: "month", label: { ru: "Месяц и задачи", canonical: "Month and agenda", en: "Month and agenda" } },
      { id: "week", label: { ru: "Неделя", canonical: "Week", en: "Week" } },
      { id: "board", label: { ru: "Доска задач", canonical: "Task board", en: "Task board" } },
    ],
    components: { calendar: "Calendar", checkbox: "Checkbox", badge: "Badge" },
  },
} as const satisfies Record<string, {
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  components: Record<string, string>;
  layouts: readonly [BlockLayout, ...BlockLayout[]];
}>;

export type BlockId = keyof typeof blocks;
export const blockIds = Object.keys(blocks) as BlockId[];

function blockSegment(id: BlockId, layout: string) {
  if (layout !== blocks[id].layouts[0].id) return `${id}/${layout}`;
  return id === "finance" ? undefined : id;
}

export function blockHref(id: BlockId, locale: Locale, layout: string = blocks[id].layouts[0].id) {
  const segment = blockSegment(id, layout);
  return localizedHref(segment ? `/blocks/${segment}` : "/blocks", locale);
}

export function blockPaths() {
  return blockIds.flatMap((id) =>
    blocks[id].layouts.map(({ id: layout }) => ({
      params: { block: blockSegment(id, layout) },
      props: { id, layout },
    })),
  );
}

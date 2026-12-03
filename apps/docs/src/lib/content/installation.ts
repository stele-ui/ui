import { fillTemplate, type Locale } from "../i18n";

/* ────────────────────────────────────────────────────────────────────────────
   TEXTS OF THE “STANDING“ PROCESS

   Page mark one(`components/pages/InstallationGuide.astro`), texts —
   Here: Russian and English next to each other, so the difference is visible when corrected, and
   Not after the reader complained.

   Inside the line let’s say XML(`<code>`, `<strong>`, `<a>`) c) and substrates:
   `{repo}` - the address of the repository, `{version}` - The library version, `{theming}` and
   Other section names are internal links
   She knows the language and so the address(`/docs/theming` v `/en/docs/theming`).
   ──────────────────────────────────────────────────────────────────────────── */

export type InstallationTexts = {
  metaTitle: string;
  metaDescription: string;
  title: string;
  intro: string;
  /** The headings of the sections are: the key is the id headline and anchor, order is the order on the page. */
  headings: {
    requirements: string;
    install: string;
    styles: string;
    tailwind: string;
    first: string;
    troubleshooting: string;
    dark: string;
    next: string;
  };
  requirements: string[];
  install: { command: string; sourceNote: string; sourceCommand: string };
  tokens: { lead: string; snippet: string };
  tailwind: { lead: string; vite: string; astro: string; snippets: { vite: string; astro: string } };
  first: { lead: string; snippet: string; classLead: string; classSnippet: string };
  dark: { lead: string; snippet: string; note: string };
  troubleshooting: { title: string; answer: string }[];
  next: { items: { href: "agent-skill" | "theming" | "components" | "accessibility" | "shadcn-solidjs" | "solidjs-forms" | "solidjs-data-table"; label: string; text: string }[] };
};

const vite = `// vite.config.ts
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import solid from "vite-plugin-solid";

export default defineConfig({ plugins: [tailwindcss(), solid()] });`;

const astro = `// astro.config.mjs
import tailwindcss from "@tailwindcss/vite";
import solid from "@astrojs/solid-js";
import { defineConfig } from "astro/config";

export default defineConfig({
  integrations: [solid()],
  vite: { plugins: [tailwindcss()] },
});`;

const styles = `/* src/app.css */
@import "tailwindcss";
@import "@stele-ui/ui/theme.css";
@import "@stele-ui/ui/fonts.css";

@source "../node_modules/@stele-ui/ui/src";`;

const npmInstall = "pnpm add @stele-ui/ui";

const pack = `# {sourceStep}
pnpm install --frozen-lockfile
pnpm build
pnpm -C packages/stele-ui pack

# {appStep}
pnpm add "../stele-ui/packages/stele-ui/stele-ui-ui-{version}.tgz"`;

const ru: InstallationTexts = {
  metaTitle: "Установка UI-кита для SolidJS и Tailwind CSS v4",
  metaDescription:
    "Установите Stele UI в проект на SolidJS 1.9, подключите Tailwind CSS v4 в Vite или Astro и проверьте стили на первом компоненте.",
  title: "Установка Stele UI в SolidJS",
  intro:
    "Установим Stele UI в готовый проект на SolidJS 1.9 с Vite или Astro. Подключим стили Tailwind CSS v4 и проверим, как выглядят кнопка и карточка.",
  headings: {
    requirements: "Требования",
    install: "Установка пакета",
    styles: "Подключение стилей",
    tailwind: "Настройка Tailwind CSS v4 в Vite и Astro",
    first: "Первый компонент",
    troubleshooting: "Если что-то пошло не так",
    dark: "Тёмная тема",
    next: "Что дальше",
  },
  requirements: [
    "<strong>Node.js 22.12+</strong> и pnpm 9 для сборки архива из исходников.",
    "<strong>SolidJS 1.9</strong> в приложении. Stele UI использует тот экземпляр <code>solid-js</code>, который установлен в вашем проекте.",
    "<strong>Tailwind CSS v4</strong> и интеграция Solid для выбранного сборщика.",
  ],
  install: {
    command: npmInstall,
    sourceCommand: fillTemplate(pack, {
      sourceStep: "В каталоге с исходниками Stele UI",
      appStep: "В корне приложения",
    }),
    sourceNote:
      "До первого релиза в npm или для проверки локальных изменений соберите архив из исходников. Пример предполагает, что репозиторий клонирован в папку <code>stele-ui</code> рядом с приложением.",
  },
  tokens: {
    lead:
      "Создайте <code>src/app.css</code> и импортируйте его из точки входа Vite или общего макета Astro. " +
      "<code>@source</code> указывает Tailwind, где искать классы компонентов в установленном пакете. " +
      "Путь считается от CSS-файла. Импорт шрифтов можно опустить, если проект загружает их самостоятельно.",
    snippet: styles,
  },
  tailwind: {
    lead: "Если поддержка Tailwind CSS v4 уже настроена, сохраните текущую конфигурацию. При настройке с нуля установите <code>tailwindcss</code> и <code>@tailwindcss/vite</code> как dev-зависимости.",
    vite: "Vite с плагином Solid",
    astro: "Astro с интеграцией Solid",
    snippets: { vite, astro },
  },
  first: {
    lead:
      "Импортируйте нужные компоненты по имени из <code>@stele-ui/ui</code>. Для проверки соберите карточку черновика с кнопками «Сохранить» и «Отмена».",
    snippet: `import { Button, Card, CardContent, CardHeader, CardTitle } from "@stele-ui/ui";

export function SaveCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Черновик</CardTitle>
      </CardHeader>
      <CardContent class="flex gap-2">
        <Button variant="primary">Сохранить</Button>
        <Button variant="outline">Отмена</Button>
      </CardContent>
    </Card>
  );
}`,
    classLead:
      "Свой класс можно передать через <code>class</code>. Например, <code>w-full</code> растянет кнопку на всю ширину.",
    classSnippet: `<Button class="w-full">На всю ширину</Button>`,
  },
  troubleshooting: [
    { title: "Компонент отображается без стилей", answer: "Проверьте, что <code>app.css</code> импортируется, Tailwind запускается при сборке, а <code>@source</code> ведёт к <code>node_modules/@stele-ui/ui/src</code> относительно этого CSS-файла." },
    { title: "В Astro кнопка видна, но обработчик не срабатывает", answer: "Поместите интерактивный компонент в Solid-файл <code>.tsx</code> и подключите его из <code>.astro</code> с директивой <code>client:load</code>." },
    { title: "Сборщик не находит @stele-ui/ui", answer: "Убедитесь, что <code>pnpm add</code> выполнен в приложении, которое импортирует пакет. Если вы устанавливаете пакет из архива, проверьте путь к нему." },
  ],
  dark: {
    lead:
      "Добавьте класс <code>dark</code> к элементу <code>&lt;html&gt;</code>, чтобы включить тёмную палитру. Классы Tailwind с префиксом <code>dark:</code> уже привязаны к этому переключателю.",
    snippet: `// Класс dark включает тёмную тему для всей страницы.
const root = document.documentElement;

function setTheme(theme: "light" | "dark") {
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
  localStorage.setItem("theme", theme);
}`,
    note:
      "Чтобы браузер сразу показал нужную тему, задайте класс скриптом в <code>&lt;head&gt;</code>. " +
      "Пример есть в <a href=\"{theming}\">руководстве по настройке темы</a>.",
  },
  next: {
    items: [
      { href: "agent-skill", label: "Подключить скилл Stele UI", text: "Инструкции для агента и пример запроса на сборку экрана." },
      { href: "solidjs-forms", label: "Соберите форму", text: "метка, проверка ввода и сообщения об ошибках." },
      { href: "solidjs-data-table", label: "Добавьте таблицу данных", text: "сортировка, страницы и выбор строк." },
      { href: "shadcn-solidjs", label: "Перенесите интерфейс с shadcn/ui", text: "состояние диалога, фокус и тема." },
      { href: "theming", label: "Настройка темы", text: "Свои цвета и скругления, светлая и тёмная темы." },
      { href: "components", label: "Каталог компонентов", text: "Интерактивные примеры и параметры компонентов." },
      {
        href: "accessibility",
        label: "Доступность",
        text: "клавиатура, фокус, контраст, <code>prefers-reduced-motion</code>.",
      },
    ],
  },
};

const en: InstallationTexts = {
  metaTitle: "Install the SolidJS UI Kit with Tailwind CSS v4",
  metaDescription:
    "Set up Stele UI in a SolidJS 1.9 project. Install from npm, configure Tailwind CSS v4 in Vite or Astro, and render your first component.",
  title: "Install Stele UI in a SolidJS project",
  intro:
    "Add Stele UI to an app built with SolidJS 1.9 and Tailwind CSS v4. Start from an existing Vite or Astro project and verify the setup with a button and a card.",
  headings: {
    requirements: "Requirements",
    install: "Install the package",
    styles: "Import styles and tokens",
    tailwind: "Configure Tailwind CSS v4 in Vite and Astro",
    first: "Render your first component",
    troubleshooting: "Troubleshoot the setup",
    dark: "Dark theme",
    next: "Next steps",
  },
  requirements: [
    "<strong>Node.js 22.12+</strong> and pnpm 9 to build the package archive from source.",
    "<strong>SolidJS 1.9</strong> in your app. The package declares <code>solid-js</code> as a peer dependency.",
    "<strong>Tailwind CSS v4</strong> and the Solid integration for your build tool.",
  ],
  install: {
    command: npmInstall,
    sourceCommand: fillTemplate(pack, {
      sourceStep: "In the Stele UI source checkout",
      appStep: "In the app root",
    }),
    sourceNote:
      "Before the first npm release, or to test local changes, build an archive from source. This example assumes you cloned the repository as <code>stele-ui</code> next to your app.",
  },
  tokens: {
    lead:
      "Create <code>src/app.css</code> and import it from your Vite entry point or shared Astro layout. " +
      "<code>@source</code> tells Tailwind where to find the classes inside the package. " +
      "The path is relative to the stylesheet. Skip the font import if your app already loads the fonts.",
    snippet: styles,
  },
  tailwind: {
    lead: "Keep your existing Tailwind CSS v4 integration if you have one. For a fresh setup, add <code>tailwindcss</code> and <code>@tailwindcss/vite</code> as dev dependencies.",
    vite: "Vite with the Solid plugin",
    astro: "Astro with the Solid integration",
    snippets: { vite, astro },
  },
  first: {
    lead:
      "Imports are always named: not a single component in the kit has a default export. " +
      "Autocomplete and refactoring stay predictable that way.",
    snippet: `import { Button, Card, CardContent, CardHeader, CardTitle } from "@stele-ui/ui";

export function SaveCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Draft</CardTitle>
      </CardHeader>
      <CardContent class="flex gap-2">
        <Button variant="primary">Save</Button>
        <Button variant="outline">Cancel</Button>
      </CardContent>
    </Card>
  );
}`,
    classLead:
      "Your class is always the last argument of <code>cn()</code>, so the outer class wins:",
    classSnippet: `<Button class="w-full">Full width</Button>`,
  },
  troubleshooting: [
    { title: "The component renders without styles", answer: "Check that <code>app.css</code> is imported, Tailwind runs during the build, and <code>@source</code> resolves to <code>node_modules/@stele-ui/ui/src</code> from that CSS file." },
    { title: "The button renders in Astro, but its handler does not run", answer: "Put the interactive component in a Solid <code>.tsx</code> file and load it with <code>client:load</code> in your <code>.astro</code> page." },
    { title: "The build cannot resolve @stele-ui/ui", answer: "Verify that <code>pnpm add</code> ran in the app that imports the package. If you are installing from an archive, check its path." },
  ],
  dark: {
    lead:
      "The theme is a <code>.dark</code> class on <code>&lt;html&gt;</code>. The kit already declares " +
      "<code>@custom-variant dark (&amp;:is(.dark *))</code>, so every <code>dark:</code> utility " +
      "works out of the box.",
    snippet: `// The theme is a .dark class on <html>. That is all: the dark: utilities
// are already configured in the kit theme via @custom-variant.
const root = document.documentElement;

function setTheme(theme: "light" | "dark") {
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
  localStorage.setItem("theme", theme);
}`,
    note:
      "To avoid a flash of the light theme on load, set the class from an inline script in " +
      "<code>&lt;head&gt;</code> — that is how <a href=\"{theming}\">these docs</a> do it.",
  },
  next: {
    items: [
      { href: "agent-skill", label: "Use Stele UI with a coding agent", text: "install the skill and try an example prompt." },
      { href: "solidjs-forms", label: "Build a form", text: "labels, validation and error messages." },
      { href: "solidjs-data-table", label: "Add a data table", text: "sorting, pagination and row selection." },
      { href: "shadcn-solidjs", label: "Migrate a shadcn/ui interface", text: "dialog state, focus and theming." },
      { href: "theming", label: "Theming and tokens", text: "palette, scale, rebranding." },
      { href: "components", label: "Component catalog", text: "all {total} of them with live examples." },
      {
        href: "accessibility",
        label: "Accessibility",
        text: "keyboard, focus, contrast, <code>prefers-reduced-motion</code>.",
      },
    ],
  },
};

export const INSTALLATION: Record<Locale, InstallationTexts> = { canonical: en, en, ru };

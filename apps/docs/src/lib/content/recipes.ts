import type { Locale } from "../i18n";

export type Recipe = {
  title: string;
  description: string;
  intro: string;
  sections: {
    id: string;
    title: string;
    paragraphs: string[];
    code?: string;
    steps?: string[];
  }[];
  related: { path: string; label: string }[];
};

const dialog = (text: { open: string; title: string; description: string; close: string }) => `import { createSignal } from "solid-js";
import { Dialog, DialogClose, DialogContent, DialogDescription,
  DialogTitle, DialogTrigger } from "@stele-ui/ui";

export function SettingsDialog() {
  const [open, setOpen] = createSignal(false);

  return (
    <Dialog open={open()} onOpenChange={setOpen}>
      <DialogTrigger>${text.open}</DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogTitle>${text.title}</DialogTitle>
        <DialogDescription>${text.description}</DialogDescription>
        <DialogClose>${text.close}</DialogClose>
      </DialogContent>
    </Dialog>
  );
}`;

const form = (text: { label: string; hint: string; error: string; button: string; success: string }) => `import { createSignal, createUniqueId } from "solid-js";
import { Button, Field, FieldDescription, FieldError, FieldLabel, Input } from "@stele-ui/ui";

export function ProjectForm() {
  const id = createUniqueId();
  const [error, setError] = createSignal("");
  const [status, setStatus] = createSignal("");
  let input!: HTMLInputElement;

  return (
    <form noValidate onSubmit={(event) => {
      event.preventDefault();
      const name = input.value.trim();

      if (name.length < 3) {
        setError("${text.error}");
        setStatus("");
        input.focus();
        return;
      }

      setError("");
      setStatus("${text.success}");
    }}>
      <Field id={id} invalid={Boolean(error())}>
        <FieldLabel>${text.label}</FieldLabel>
        <Input ref={input} name="projectName" required minLength={3}
          onInput={() => { setError(""); setStatus(""); }} />
        <FieldDescription>${text.hint}</FieldDescription>
        <FieldError>{error()}</FieldError>
      </Field>
      <Button type="submit">${text.button}</Button>
      <p role="status">{status()}</p>
    </form>
  );
}`;

const table = (text: { project: string; tasks: string; caption: string; empty: string }) => `import { createSignal } from "solid-js";
import { DataTable, type DataTableColumn } from "@stele-ui/ui";

type Project = { id: string; name: string; tasks: number };

const projects: Project[] = [
  { id: "p1", name: "Atlas", tasks: 12 },
  { id: "p2", name: "Beacon", tasks: 4 },
  { id: "p3", name: "Cedar", tasks: 8 },
];

const columns: DataTableColumn<Project>[] = [
  { accessorKey: "name", header: "${text.project}" },
  { accessorKey: "tasks", header: "${text.tasks}" },
];

export function ProjectsTable() {
  const [selected, setSelected] = createSignal<Project[]>([]);

  return (
    <>
      <DataTable data={projects} columns={columns} pageSize={2}
        selectable getRowId={(row) => row.id}
        getRowLabel={(row) => row.name} onSelectionChange={setSelected}
        caption="${text.caption}" emptyMessage="${text.empty}" />
      <p aria-live="polite">
        {selected().map((row) => row.name).join(", ")}
      </p>
    </>
  );
}`;

const skillSource = "https://github.com/stele-ui/ui/tree/main/skills/stele-ui";
const copySkill = `mkdir -p .claude/skills
cp -R ../stele-ui/skills/stele-ui .claude/skills/`;

const agentSkill = {
  title: "Build interfaces with the Stele UI agent skill",
  description: "Install the Stele UI skill in a compatible coding agent and use it to build SolidJS landing pages, forms, and dashboards.",
  intro: "Give your coding agent the Stele UI skill so it can look up component exports, follow theme conventions, and adapt working examples to your SolidJS project.",
  sections: [
    {
      id: "install-skill",
      title: "Add the skill to your agent",
      paragraphs: [
        "Install Stele UI in your SolidJS project and configure Tailwind CSS v4. Add the agent skill separately.",
        "Copy the entire skills/stele-ui folder from the repository into the directory your agent uses for project skills. Keep SKILL.md, reference.md, and the examples together.",
        "If your agent uses .claude/skills and your Stele UI checkout is a sibling of your app, run the following commands from your app directory.",
      ],
      code: copySkill,
    },
    {
      id: "first-prompt",
      title: "Ask for one screen",
      paragraphs: [
        "Open a new session or reload skills, then ask for the stele-ui skill by name. Describe who uses the screen, what they need to do, and how the main interactions should work.",
      ],
      code: `Use the stele-ui skill to build a project dashboard in SolidJS.
Show project status in a sortable table, include an empty state,
and add a dialog with a form for creating a project.
Use the kit's theme tokens and verify keyboard navigation.`,
    },
    {
      id: "adapt-the-result",
      title: "Adapt the result to your app",
      paragraphs: [
        "For a landing page, ask for sections, feature cards, and a primary action. For an account screen, ask for labeled fields, validation errors, and a clear submit state.",
        "Run the result in your project and review the interactions, responsive layout, and any changes the agent made.",
      ],
    },
  ],
  related: [
    { path: skillSource, label: "Get the Stele UI skill" },
    { path: "/docs/installation", label: "Install Stele UI in your project" },
    { path: "/docs/components", label: "Browse the component catalog" },
    { path: "/blocks", label: "Explore full interface examples" },
  ],
} satisfies Recipe;

const agentSkillRu = {
  title: "Как собрать экран с агентом и Stele UI",
  description: "Добавьте скилл Stele UI в проект и попросите агента собрать экран на SolidJS по примерам и справочнику компонентов.",
  intro: "Хотите начать с рабочего экрана? Скилл Stele UI даёт агенту примеры, справочник компонентов и правила оформления. По ним агент может подобрать компоненты и адаптировать код под ваш проект.",
  sections: [
    {
      id: "install-skill",
      title: "Подключите скилл",
      paragraphs: [
        "Установите Stele UI в проект на SolidJS и настройте Tailwind CSS v4. Затем скопируйте папку skills/stele-ui в каталог скиллов, который читает ваш агент. Перенесите папку целиком, чтобы рядом с SKILL.md остались справочник и примеры.",
        "Команды ниже подходят для проекта, где каталог скиллов — .claude/skills, а папка с исходниками Stele UI лежит рядом с приложением. Запустите их из папки приложения.",
      ],
      code: copySkill,
    },
    {
      id: "first-prompt",
      title: "Попросите собрать один экран",
      paragraphs: [
        "Откройте новый чат с агентом или обновите список скиллов. Упомяните stele-ui в запросе и опишите задачу пользователя. Например, на панели проектов нужно найти нужный проект в таблице и создать новый через форму.",
      ],
      code: `Используй скилл stele-ui и собери панель проектов на SolidJS.
Покажи проекты и их статусы в таблице с сортировкой. Если проектов пока нет, покажи кнопку «Создать проект».
Сделай диалог с формой создания проекта.
Используй токены темы Stele UI и проверь управление с клавиатуры.`,
    },
    {
      id: "adapt-the-result",
      title: "Проверьте результат в приложении",
      paragraphs: [
        "Для лендинга укажите, какие возможности показать и куда должна вести главная кнопка. Для формы опишите поля, правила проверки и то, что пользователь увидит после отправки.",
        "Запустите экран в своём приложении. Проверьте кнопки и формы с клавиатуры, посмотрите, как всё помещается на узком экране, и просмотрите изменения в коде.",
      ],
    },
  ],
  related: [
    { path: skillSource, label: "Открыть скилл в репозитории" },
    { path: "/docs/installation", label: "Установка библиотеки" },
    { path: "/docs/components", label: "Каталог компонентов" },
    { path: "/blocks", label: "Примеры готовых интерфейсов" },
  ],
} satisfies Recipe;

export const RECIPES = {
  "agent-skill": { canonical: agentSkill, en: agentSkill, ru: agentSkillRu },
  "shadcn-solidjs": {
    ru: {
      title: "Как перенести компоненты shadcn/ui на SolidJS",
      description: "Перенесите интерфейс с React и shadcn/ui на SolidJS 1.9. Сопоставьте API, перепишите состояние диалога и проверьте тему, клавиатуру и фокус.",
      intro: "При переходе с shadcn/ui на SolidJS можно сохранить структуру экранов и знакомые названия частей вроде DialogTrigger и DialogContent. На примере диалога разберём, как перенести состояние и проверить работу с клавиатуры.",
      sections: [
        { id: "choose", title: "Выберите способ работы с компонентами", paragraphs: [
          "Stele UI предоставляет именованные импорты из пакета и общую тему Tailwind CSS v4. Решения вроде Solid UI и solidcn добавляют исходники компонентов в проект. Первый подход удобен, когда приложения используют общий API. Второй пригодится, если команда хочет сама сопровождать изменённые компоненты.",
          "Начните с одного экрана: выпишите используемые компоненты, варианты и пропсы. Проверьте, где JSX зависит от React-хуков, контекста и поведения Radix. Сопоставьте каждую часть с API Stele UI перед тем, как менять импорты.",
        ] },
        { id: "state", title: "Подключите диалог и настройте его состояние", paragraphs: [
          "Вместо React useState используйте createSignal и передавайте значение через вызов open(). Используйте class, а не className. Для полиморфных частей проверьте проп as и тип элемента в документации конкретного компонента: универсальной замены React asChild нет.",
          "DialogContent сам создаёт портал и подложку. В этом примере showCloseButton отключает встроенную кнопку, чтобы у диалога было одно явное действие закрытия.",
        ], code: dialog({ open: "Открыть настройки", title: "Настройки проекта", description: "Параметры рабочего пространства.", close: "Готово" }) },
        { id: "verify", title: "Проверьте перенесённый экран", paragraphs: [
          "Начните с кнопки и диалога. Затем проверьте, как работают списки и выбор даты, если на экране есть Select, Combobox или DatePicker.",
        ], steps: [
          "Сверьте значения вариантов, имена экспортов и типы событий со справочником Stele UI.",
          "Откройте диалог с клавиатуры. Убедитесь, что заголовок читается скринридером, Escape закрывает окно, а фокус возвращается на кнопку открытия.",
          "Переключитесь между светлой и тёмной темами. Проверьте, что Tailwind находит классы пакета, а текст, фон и рамки различимы в обеих темах.",
        ] },
      ],
      related: [
        { path: "/docs/installation", label: "Установка Stele UI и Tailwind CSS v4" },
        { path: "/components/dialog", label: "API и примеры Dialog" },
        { path: "/docs/theming", label: "Настройка темы" },
      ],
    },
    canonical: {
      title: "How to migrate shadcn/ui components to SolidJS",
      description: "Move a React and shadcn/ui interface to SolidJS 1.9. Map component APIs, rewrite controlled dialog state and verify its theme, keyboard support and focus.",
      intro: "When moving a shadcn/ui interface to SolidJS, you can often keep the screen structure and the names of its parts. Review the JSX, state and composition for the target library. This guide walks through a controlled dialog in Stele UI.",
      sections: [
        { id: "choose", title: "Choose how to consume components", paragraphs: [
          "Stele UI exposes named package imports and a shared Tailwind CSS v4 theme. Projects such as Solid UI and solidcn add component source files to your project. A package works well when apps share an API. Source files give a team direct ownership of custom implementations.",
          "Pick one screen and list the components, variants and props it uses. Identify JSX that depends on React hooks, context or Radix behaviour. Match those parts to Stele UI’s API before changing imports.",
        ] },
        { id: "state", title: "Rewrite state and composition", paragraphs: [
          "Replace React useState with createSignal and read the value with open(). Use class in Solid JSX. For polymorphic parts, consult the supported as prop and element type for each component. React’s asChild has no universal equivalent.",
          "DialogContent creates the portal and overlay. This example disables the built-in close button with showCloseButton so the dialog has one explicit close action.",
        ], code: dialog({ open: "Open Settings", title: "Project Design", description: "Workspace parameters.", close: "Done" }) },
        { id: "verify", title: "Verify the migrated screen", paragraphs: [
          "Start with a button and dialog, then check controls with more complex state such as Select, Combobox and DatePicker. Carry over interaction tests as you move each component.",
        ], steps: [
          "Check variants, named exports and event types in the Stele UI reference.",
          "Open the dialog with the keyboard. Check its accessible name, Escape to close and focus returning to the trigger.",
          "Switch between light and dark themes. Map semantic tokens and verify that Tailwind scans the package classes.",
        ] },
      ],
      related: [
        { path: "/docs/installation", label: "Install Stele UI with Tailwind CSS v4" },
        { path: "/components/dialog", label: "Dialog API and examples" },
        { path: "/docs/theming", label: "Stele UI themes and tokens" },
      ],
    },
    en: {
      title: "How to migrate shadcn/ui components to SolidJS",
      description: "Move a React and shadcn/ui interface to SolidJS 1.9. Map component APIs, rewrite controlled dialog state and verify its theme, keyboard support and focus.",
      intro: "When moving a shadcn/ui interface to SolidJS, you can often keep the screen structure and the names of its parts. Review the JSX, state and composition for the target library. This guide walks through a controlled dialog in Stele UI.",
      sections: [
        { id: "choose", title: "Choose how to consume components", paragraphs: [
          "Stele UI exposes named package imports and a shared Tailwind CSS v4 theme. Projects such as Solid UI and solidcn add component source files to your project. A package works well when apps share an API. Source files give a team direct ownership of custom implementations.",
          "Pick one screen and list the components, variants and props it uses. Identify JSX that depends on React hooks, context or Radix behaviour. Match those parts to Stele UI's API before changing imports.",
        ] },
        { id: "state", title: "Rewrite state and composition", paragraphs: [
          "Replace React useState with createSignal and read the value with open(). Use class in Solid JSX. For polymorphic parts, consult the supported as prop and element type for each component. React's asChild has no universal equivalent.",
          "DialogContent creates the portal and overlay. This example disables the built-in close button with showCloseButton so the dialog has one explicit close action.",
        ], code: dialog({ open: "Open settings", title: "Project settings", description: "Workspace preferences.", close: "Done" }) },
        { id: "verify", title: "Verify the migrated screen", paragraphs: [
          "Start with a button and dialog, then check controls with more complex state such as Select, Combobox and DatePicker. Carry over interaction tests as you move each component.",
        ], steps: [
          "Check variants, named exports and event types in the Stele UI reference.",
          "Open the dialog with the keyboard. Check its accessible name, Escape to close and focus returning to the trigger.",
          "Switch between light and dark themes. Map semantic tokens and verify that Tailwind scans the package classes.",
        ] },
      ],
      related: [
        { path: "/docs/installation", label: "Install Stele UI with Tailwind CSS v4" },
        { path: "/components/dialog", label: "Dialog API and examples" },
        { path: "/docs/theming", label: "Stele UI themes and tokens" },
      ],
    },
  },
  "solidjs-forms": {
    ru: {
      title: "Форма в SolidJS с валидацией и сообщениями об ошибках",
      description: "Соберите форму на SolidJS со Stele UI. Свяжите метку, подсказку и ошибку через Field, проверьте ввод при отправке и настройте выбор значений.",
      intro: "Соберём форму создания проекта. Field свяжет поле с подписью, подсказкой и ошибкой. В приложении зададим правило проверки: если название слишком короткое, форма покажет, что исправить, и вернёт фокус в поле.",
      sections: [
        { id: "field", title: "Свяжите поле, метку и подсказку", paragraphs: [
          "Field передаёт Input идентификатор и состояние invalid. FieldLabel связывается с полем через for, а aria-describedby указывает на видимые подсказку и ошибку. Чтобы значение попало в FormData, задайте полю name.",
        ] },
        { id: "validation", title: "Проверьте значение при отправке", paragraphs: [
          "В примере noValidate отключает стандартное всплывающее сообщение браузера. Обработчик onSubmit проверяет название после trim(), выводит понятную ошибку и возвращает фокус. Состояние успеха обновляется в области role=status. Пример проверяет ввод локально и не отправляет данные.",
          "В приложении повторите проверку на сервере и обновляйте статус успеха после ответа. Если сервер отклонил конкретное поле, сохраните введённые данные и выведите полученное сообщение рядом с этим полем.",
        ], code: form({ label: "Название проекта", hint: "Минимум три символа.", error: "Введите название длиной от трёх символов.", button: "Проверить", success: "Название прошло проверку." }) },
        { id: "controls", title: "Добавьте список выбора или флажок", paragraphs: [
          "NativeSelect открывает системный список, Select использует оформление Stele UI, а Combobox позволяет искать по вариантам. Для согласия с условиями подойдёт Checkbox. Убедитесь, что у каждого поля есть подпись и его значение попадает в FormData.",
        ], steps: [
          "Пройдите форму клавишей Tab и убедитесь, что у каждого поля видна метка.",
          "Отправьте пустое значение и исправьте его. Проверьте текст ошибки и возврат фокуса.",
          "Проверьте результат с клавиатуры и скринридером. Оцените, понятно ли, что произошло после отправки.",
        ] },
      ],
      related: [
        { path: "/components/field", label: "API Field и сообщения об ошибках" },
        { path: "/components/combobox", label: "Combobox с поиском по вариантам" },
        { path: "/components/native-select", label: "NativeSelect" },
        { path: "/docs/accessibility", label: "Доступность компонентов" },
      ],
    },
    canonical: {
      title: "Build a SolidJS form with validation and error messages",
      description: "Build a SolidJS form with Stele UI. Associate labels, hints and errors with Field, validate on submit, and choose native or searchable select controls.",
      intro: "Build a SolidJS form for a project name. It validates on submit, explains the error next to the input and moves focus back to the field. A native input, Field and Solid signals are enough for this example.",
      sections: [
        { id: "field", title: "Associate the input, label and hint", paragraphs: [
          "Field supplies its nested Input with an ID and invalid state. FieldLabel connects to the input with for, while FieldDescription and FieldError contribute to aria-describedby when rendered. Set name to include the input in FormData.",
        ] },
        { id: "validation", title: "Validate the value on submit", paragraphs: [
          "The example uses noValidate to suppress the browser validation popup. The submit handler trims the name, displays an error and returns focus to the field when the value is too short. A role=status region announces success. This example validates locally and sends no data.",
          "In your app, validate again on the server and announce success after the response. If the server rejects an individual field, preserve the entered value and put its error beside that field.",
        ], code: form({ label: "Title of project", hint: "At least three symbols.", error: "Enter a name from three characters.", button: "Check", success: "The name has been checked." }) },
        { id: "controls", title: "Choose select and consent controls", paragraphs: [
          "Use NativeSelect for a short list with the platform’s picker, Select for a styled menu or Combobox for searchable options. Use Checkbox for independent consent. After changing a control, check its name, its selected value in FormData and its accessible name.",
        ], steps: [
          "Tab through the form and check that each input has a visible label.",
          "Submit an empty value, then correct it. Check the error text and focus movement.",
          "Try the form with a keyboard and screen reader. Check that the outcome after submitting is clear.",
        ] },
      ],
      related: [
        { path: "/components/field", label: "Field API and error messages" },
        { path: "/components/combobox", label: "Combobox with searchable options" },
        { path: "/components/native-select", label: "NativeSelect" },
        { path: "/docs/accessibility", label: "Component accessibility in SolidJS" },
      ],
    },
    en: {
      title: "Build a SolidJS form with validation and error messages",
      description: "Build a SolidJS form with Stele UI. Associate labels, hints and errors with Field, validate on submit, and choose native or searchable select controls.",
      intro: "Build a SolidJS form for a project name. It validates on submit, explains the error next to the input and moves focus back to the field. A native input, Field and Solid signals are enough for this example.",
      sections: [
        { id: "field", title: "Associate the input, label and hint", paragraphs: [
          "Field supplies its nested Input with an ID and invalid state. FieldLabel connects to the input with for, while FieldDescription and FieldError contribute to aria-describedby when rendered. Set name to include the input in FormData.",
        ] },
        { id: "validation", title: "Validate the value on submit", paragraphs: [
          "The example uses noValidate to suppress the browser validation popup. The submit handler trims the name, displays an error and returns focus to the field when the value is too short. A role=status region announces success. This example validates locally and sends no data.",
          "In your app, validate again on the server and announce success after the response. If the server rejects an individual field, preserve the entered value and put its error beside that field.",
        ], code: form({ label: "Project name", hint: "At least three characters.", error: "Enter a project name with at least three characters.", button: "Validate", success: "The project name passed validation." }) },
        { id: "controls", title: "Choose select and consent controls", paragraphs: [
          "Use NativeSelect for a short list with the platform's picker, Select for a styled menu or Combobox for searchable options. Use Checkbox for independent consent. After changing a control, check its name, its selected value in FormData and its accessible name.",
        ], steps: [
          "Tab through the form and check that each input has a visible label.",
          "Submit an empty value, then correct it. Check the error text and focus movement.",
          "Try the form with a keyboard and screen reader. Check that the outcome after submitting is clear.",
        ] },
      ],
      related: [
        { path: "/components/field", label: "Field API and error messages" },
        { path: "/components/combobox", label: "Combobox with searchable options" },
        { path: "/components/native-select", label: "NativeSelect" },
        { path: "/docs/accessibility", label: "Component accessibility" },
      ],
    },
  },
  "solidjs-data-table": {
    ru: {
      title: "Таблица данных в SolidJS с сортировкой и пагинацией",
      description: "Соберите таблицу данных на SolidJS и TanStack Table. Опишите типизированные колонки, включите пагинацию и получите выбранные строки для массовых действий.",
      intro: "Соберём таблицу проектов, в которой можно отсортировать список по числу задач и выбрать записи для массового действия. В DataTable уже есть сортировка, разбивка на страницы и выбор строк. Передайте данные и укажите, какие столбцы показать.",
      sections: [
        { id: "columns", title: "Опишите строки и колонки", paragraphs: [
          "Задайте тип строки и колонки DataTableColumn. accessorKey читает значение поля. Для числовой сортировки храните число в данных. Если нужна подпись с единицами измерения, отформатируйте число в cell.",
          "Задайте название таблицы в caption, чтобы его прочитал скринридер. На узком экране текст из header становится подписью к значению. Если header задан функцией, укажите подпись в meta.label.",
        ] },
        { id: "interactions", title: "Добавьте сортировку, пагинацию и выбор строк", paragraphs: [
          "Нажмите на заголовок столбца, для которого включена сортировка, чтобы изменить порядок строк. В pageSize задайте число строк на странице, а через selectable добавьте флажки. Укажите постоянный идентификатор в getRowId, чтобы после сортировки выбранным остался тот же проект. Выбранные строки передаются в onSelectionChange.",
        ], code: table({ project: "Проект", tasks: "Задачи", caption: "Список проектов и число задач", empty: "Проекты не найдены" }) },
        { id: "data", title: "Подключите данные приложения", paragraphs: [
          "При обновлении списка передавайте новый массив. Для загрузки используйте loading, а для пустого ответа задайте emptyMessage. Сообщение об ошибке запроса выводите рядом с таблицей, чтобы его можно было отличить от состояния «Проекты не найдены».",
          "DataTable сортирует и разбивает на страницы массив, который получил. Для серверной сортировки и пагинации настройте запросы и состояние в приложении и используйте Table для разметки или TanStack Table с управляемыми моделями.",
        ], steps: [
          "Проверьте сортировку по числовой колонке, затем поменяйте страницу.",
          "Выберите строку до сортировки и убедитесь, что после изменения порядка выбран тот же проект.",
          "На узком экране проверьте подписи у значений и доступные имена чекбоксов.",
        ] },
      ],
      related: [
        { path: "/components/data-table", label: "API и интерактивный пример DataTable" },
        { path: "/components/table", label: "Table для собственной разметки" },
        { path: "/components/pagination", label: "Компонент Pagination" },
      ],
    },
    canonical: {
      title: "Build a SolidJS data table with sorting and pagination",
      description: "Build a SolidJS data table with TanStack Table. Define typed columns, configure client-side pagination and use stable row IDs to track selected records.",
      intro: "Build a project table with sortable columns, pagination and row selection. Stele UI’s DataTable bundles these behaviours using TanStack Table. Your app supplies the records, column definitions and a selection handler.",
      sections: [
        { id: "columns", title: "Define rows and columns", paragraphs: [
          "Define a row type and a DataTableColumn array. An accessorKey reads a field. Keep numeric values as numbers so they sort correctly, and use cell to format a value with units.",
          "Add a caption to describe the table to screen reader users. A string header also supplies the cell label on narrow screens. For a renderer-based header, provide text in meta.label.",
        ] },
        { id: "interactions", title: "Add sorting, pagination and row selection", paragraphs: [
          "Clicking a sortable column header changes the order. Set pageSize to control pagination and selectable to show checkboxes. Give each row a stable ID with getRowId so selection follows the record. onSelectionChange returns the selected rows.",
        ], code: table({ project: "Project", tasks: "Tasks", caption: "List of projects and number of tasks", empty: "No projects found" }) },
        { id: "data", title: "Connect application data", paragraphs: [
          "Pass a new array when the dataset changes. Use loading while fetching and emptyMessage for a successful request with no rows. Show request errors beside the table so users can distinguish them from an empty result.",
          "DataTable sorts and paginates the rows it receives. For server-side sorting and pagination, keep request state in your app and render the results with Table or use TanStack Table with controlled state.",
        ], steps: [
          "Sort the numeric column, then navigate to another page.",
          "Select a row before sorting and verify that the same record remains selected.",
          "On a narrow screen, check cell labels and accessible checkbox names.",
        ] },
      ],
      related: [
        { path: "/components/data-table", label: "DataTable API and interactive example" },
        { path: "/components/table", label: "Table for custom markup" },
        { path: "/components/pagination", label: "Pagination component" },
      ],
    },
    en: {
      title: "Build a SolidJS data table with sorting and pagination",
      description: "Build a SolidJS data table with TanStack Table. Define typed columns, configure client-side pagination and use stable row IDs to track selected records.",
      intro: "Build a project table with sortable columns, pagination and row selection. Stele UI's DataTable bundles these behaviours using TanStack Table. Your app supplies the records, column definitions and a selection handler.",
      sections: [
        { id: "columns", title: "Define rows and columns", paragraphs: [
          "Define a row type and a DataTableColumn array. An accessorKey reads a field. Keep numeric values as numbers so they sort correctly, and use cell to format a value with units.",
          "Add a caption to describe the table to screen reader users. A string header also supplies the cell label on narrow screens. For a renderer-based header, provide text in meta.label.",
        ] },
        { id: "interactions", title: "Add sorting, pagination and row selection", paragraphs: [
          "Clicking a sortable column header changes the order. Set pageSize to control pagination and selectable to show checkboxes. Give each row a stable ID with getRowId so selection follows the record. onSelectionChange returns the selected rows.",
        ], code: table({ project: "Project", tasks: "Tasks", caption: "Projects and their task counts", empty: "No projects found" }) },
        { id: "data", title: "Connect application data", paragraphs: [
          "Pass a new array when the dataset changes. Use loading while fetching and emptyMessage for a successful request with no rows. Show request errors beside the table so users can distinguish them from an empty result.",
          "DataTable sorts and paginates the rows it receives. For server-side sorting and pagination, keep request state in your app and render the results with Table or use TanStack Table with controlled state.",
        ], steps: [
          "Sort the numeric column, then navigate to another page.",
          "Select a row before sorting and verify that the same record remains selected.",
          "On a narrow screen, check cell labels and accessible checkbox names.",
        ] },
      ],
      related: [
        { path: "/components/data-table", label: "DataTable API and interactive example" },
        { path: "/components/table", label: "Table for custom markup" },
        { path: "/components/pagination", label: "Pagination component" },
      ],
    },
  },
} satisfies Record<string, Record<Locale, Recipe>>;

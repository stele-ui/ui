import {
  Show,
  createContext,
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  onCleanup,
  onMount,
  splitProps,
  untrack,
  useContext,
  type Accessor,
  type ComponentProps,
  type JSX,
} from "solid-js";
import { Search } from "lucide-solid";
import { cn } from "../../lib/cn";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./dialog";

/**
 * Command Stele UI — палитра команд: поле поиска и фильтруемый список.
 *
 * Своя реализация вместо Kobalte Combobox: у палитры нестандартная разметка
 * (группы с заголовками, пустое состояние, произвольное содержимое пунктов), а
 * ARIA-контракт списка сохраняется полностью — `role="listbox"` у списка,
 * `role="option"` и `aria-selected` у пунктов, активный пункт объявляется через
 * `aria-activedescendant` на поле ввода.
 *
 * Поиск нечёткий: запрос разбивается на слова, каждое ищется как
 * подпоследовательность символов в названии пункта или в его ключевых словах.
 *
 * @example
 * ```tsx
 * <CommandDialog open={open()} onOpenChange={setOpen}>
 *   <CommandInput placeholder="Найти компонент…" />
 *   <CommandList>
 *     <CommandEmpty>Ничего не найдено</CommandEmpty>
 *     <CommandGroup heading="Компоненты">
 *       <CommandItem keywords={["dialog", "модалка"]} onSelect={openDialog}>
 *         Диалог
 *       </CommandItem>
 *     </CommandGroup>
 *   </CommandList>
 * </CommandDialog>
 * ```
 */

type CommandItemMeta = {
  id: string;
  /** Текст пункта: используется и для поиска, и для доступного имени. */
  value: Accessor<string>;
  /** Дополнительные слова для поиска: синонимы, английские названия. */
  keywords: Accessor<string[]>;
  disabled: Accessor<boolean>;
  /** id группы, если пункт лежит в `CommandGroup`. */
  group: string | undefined;
  select: () => void;
};

type CommandContextValue = {
  query: Accessor<string>;
  setQuery: (value: string) => void;
  register: (meta: CommandItemMeta) => void;
  unregister: (id: string) => void;
  items: Accessor<CommandItemMeta[]>;
  matches: (meta: CommandItemMeta) => boolean;
  visibleItems: Accessor<CommandItemMeta[]>;
  activeId: Accessor<string | undefined>;
  setActiveId: (id: string) => void;
  moveActive: (delta: number) => void;
  moveToEdge: (edge: "first" | "last") => void;
  selectActive: () => void;
  listId: string;
  inputId: string;
};

const CommandContext = createContext<CommandContextValue>();

function useCommand() {
  const context = useContext(CommandContext);

  if (!context) {
    throw new Error("[stele-ui]: части Command должны использоваться внутри <Command>");
  }

  return context;
}

/** Подпоследовательность символов: «кпр» находит «Копировать». */
function isSubsequence(needle: string, haystack: string): boolean {
  if (needle.length === 0) return true;

  let index = 0;
  for (const char of haystack) {
    if (char === needle[index]) index += 1;
    if (index === needle.length) return true;
  }

  return false;
}

/**
 * Нечёткий поиск: каждое слово запроса должно найтись в названии или в
 * ключевых словах. Пустой запрос пропускает всё.
 */
function matchesQuery(query: string, value: string, keywords: string[]): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;

  const haystacks = [value.toLowerCase(), ...keywords.map((word) => word.toLowerCase())];

  return words.every((word) => haystacks.some((text) => isSubsequence(word, text)));
}

const groupContext = createContext<string>();

/** Текст пункта без служебных подписей: пробелы схлопываются в один. */
function extractItemText(element: HTMLElement | undefined): string {
  if (!element) return "";

  const clone = element.cloneNode(true) as HTMLElement;
  for (const shortcut of clone.querySelectorAll('[data-slot$="-shortcut"]')) {
    shortcut.remove();
  }

  return (clone.textContent ?? "").trim().replace(/\s+/g, " ");
}

export type CommandProps = Omit<ComponentProps<"div">, "onKeyDown"> & {
  class?: string;
  /** Поисковый запрос в управляемом режиме. */
  value?: string;
  /** Обработчик смены поискового запроса. */
  onValueChange?: (value: string) => void;
  /** Вызывается перед встроенной навигацией по списку. */
  onKeyDown?: JSX.EventHandler<HTMLDivElement, KeyboardEvent>;
};

/** Корень палитры: держит запрос, список пунктов и активную строку. */
export function Command(props: CommandProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "children",
    "value",
    "onValueChange",
    "onKeyDown",
  ]);
  const [internalQuery, setInternalQuery] = createSignal(local.value ?? "");
  const query = () => (local.value !== undefined ? local.value : internalQuery());
  const setQuery = (next: string) => {
    if (local.value === undefined) {
      setInternalQuery(next);
    }
    local.onValueChange?.(next);
  };
  const [items, setItems] = createSignal<CommandItemMeta[]>([]);
  const [activeId, setActiveId] = createSignal<string>();

  const listId = `command-list-${createUniqueId()}`;
  const inputId = `command-input-${createUniqueId()}`;

  const matches = (meta: CommandItemMeta) =>
    matchesQuery(query(), meta.value(), meta.keywords());

  const visibleItems = createMemo(() => items().filter(matches));
  const navigableItems = createMemo(() => visibleItems().filter((meta) => !meta.disabled()));

  /** Активный пункт всегда существует, пока есть совпадения. */
  createEffect(() => {
    const visible = visibleItems();
    const current = untrack(activeId);

    if (current && visible.some((meta) => meta.id === current)) return;

    setActiveId(visible.find((meta) => !meta.disabled())?.id);
  });

  const scrollActiveIntoView = () => {
    const id = untrack(activeId);
    if (!id) return;

    const element = document.getElementById(id);
    element?.scrollIntoView?.({ block: "nearest" });
  };

  const moveActive = (delta: number) => {
    const navigable = navigableItems();
    if (navigable.length === 0) return;

    const currentIndex = navigable.findIndex((meta) => meta.id === untrack(activeId));
    const nextIndex =
      currentIndex === -1
        ? delta > 0
          ? 0
          : navigable.length - 1
        : (currentIndex + delta + navigable.length) % navigable.length;

    const next = navigable[nextIndex];
    if (!next) return;

    setActiveId(next.id);
    scrollActiveIntoView();
  };

  const moveToEdge = (edge: "first" | "last") => {
    const navigable = navigableItems();
    if (navigable.length === 0) return;

    const target = edge === "first" ? navigable[0] : navigable[navigable.length - 1];
    if (!target) return;

    setActiveId(target.id);
    scrollActiveIntoView();
  };

  const selectActive = () => {
    const active = navigableItems().find((meta) => meta.id === untrack(activeId));
    active?.select();
  };

  const context: CommandContextValue = {
    query,
    setQuery,
    register: (meta) => setItems((prev) => [...prev, meta]),
    unregister: (id) => setItems((prev) => prev.filter((meta) => meta.id !== id)),
    items,
    matches,
    visibleItems,
    activeId,
    setActiveId,
    moveActive,
    moveToEdge,
    selectActive,
    listId,
    inputId,
  };

  return (
    <CommandContext.Provider value={context}>
      <div
        data-slot="command"
        class={cn(
          "flex h-full min-h-0 w-full flex-col overflow-hidden rounded-lg border border-border",
          "bg-popover text-popover-foreground shadow-popover",
          local.class,
        )}
        onKeyDown={(event) => {
          local.onKeyDown?.(event);
          if (event.defaultPrevented) return;

          switch (event.key) {
            case "ArrowDown":
              event.preventDefault();
              moveActive(1);
              break;
            case "ArrowUp":
              event.preventDefault();
              moveActive(-1);
              break;
            case "Home":
              event.preventDefault();
              moveToEdge("first");
              break;
            case "End":
              event.preventDefault();
              moveToEdge("last");
              break;
            case "Enter":
              // Enter в поле поиска выбирает активный пункт, а не отправляет форму.
              event.preventDefault();
              selectActive();
              break;
          }
        }}
        {...rest}
      >
        {local.children}
      </div>
    </CommandContext.Provider>
  );
}

export type CommandInputProps = Omit<ComponentProps<"input">, "value" | "onInput"> & {
  class?: string;
  /** Класс обёртки с иконкой поиска. */
  wrapperClass?: string;
};

/** Поле поиска. Роль `combobox`, список связан через `aria-controls`. */
export function CommandInput(props: CommandInputProps) {
  const [local, rest] = splitProps(props, ["class", "wrapperClass", "placeholder"]);
  const context = useCommand();

  return (
    <div
      data-slot="command-input-wrapper"
      class={cn(
        "flex h-control-lg shrink-0 items-center gap-2 border-b border-border px-3",
        // Кольцо рисуется внутри строки, чтобы рамка палитры его не обрезала.
        "focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-ring",
        local.wrapperClass,
      )}
    >
      <Search class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <input
        data-slot="command-input"
        id={context.inputId}
        role="combobox"
        autocomplete="off"
        spellcheck={false}
        aria-expanded="true"
        aria-controls={context.listId}
        aria-autocomplete="list"
        aria-activedescendant={context.activeId()}
        placeholder={local.placeholder ?? "Поиск…"}
        value={context.query()}
        onInput={(event) => context.setQuery(event.currentTarget.value)}
        class={cn(
          "h-full min-w-0 flex-1 bg-transparent text-sm outline-hidden placeholder:text-muted-foreground",
          local.class,
        )}
        {...rest}
      />
    </div>
  );
}

export type CommandListProps = ComponentProps<"div">;

/** Список пунктов: `role="listbox"`, прокрутка ограничена по высоте. */
export function CommandList(props: CommandListProps) {
  const [local, rest] = splitProps(props, ["class", "aria-label"]);
  const context = useCommand();

  return (
    <div
      data-slot="command-list"
      id={context.listId}
      role="listbox"
      aria-label={local["aria-label"] ?? "Список команд"}
      class={cn("max-h-72 min-h-0 overflow-y-auto overflow-x-hidden p-1", local.class)}
      {...rest}
    />
  );
}

export type CommandEmptyProps = ComponentProps<"div">;

/** Пустое состояние: показывается, когда под запрос не подошёл ни один пункт. */
export function CommandEmpty(props: CommandEmptyProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);
  const context = useCommand();

  return (
    <Show when={context.visibleItems().length === 0}>
      <div
        data-slot="command-empty"
        // Объявление для скринридера: список изменился, но результатов нет.
        aria-live="polite"
        class={cn("px-3 py-6 text-center text-sm text-muted-foreground", local.class)}
        {...rest}
      >
        {local.children ?? "Ничего не найдено"}
      </div>
    </Show>
  );
}

export type CommandGroupProps = ComponentProps<"div"> & {
  /** Заголовок группы: связывается с группой через `aria-labelledby`. */
  heading?: string;
  /** Показывать группу даже без совпадений. */
  forceMount?: boolean;
};

/**
 * Группа пунктов с заголовком. Скрывается целиком, если ни один её пункт не
 * подошёл под запрос, — иначе в списке остаются висячие заголовки.
 */
export function CommandGroup(props: CommandGroupProps) {
  const [local, rest] = splitProps(props, ["class", "children", "heading", "forceMount"]);
  const context = useCommand();
  const id = `command-group-${createUniqueId()}`;
  const headingId = `${id}-heading`;

  const hasMatches = () =>
    context.visibleItems().some((meta) => meta.group === id) || local.forceMount;

  // Дети рендерятся всегда: пункты обязаны смонтироваться и зарегистрироваться,
  // иначе группа так и не узнает, что в ней есть совпадения. Пустая группа
  // прячется атрибутом `hidden` — он убирает её и из дерева доступности.
  return (
    <div
      data-slot="command-group"
      role="group"
      hidden={!hasMatches()}
      aria-labelledby={local.heading ? headingId : undefined}
      class={cn("text-foreground", local.class)}
      {...rest}
    >
      <Show when={local.heading}>
        <div
          data-slot="command-group-heading"
          id={headingId}
          class="px-2 py-1.5 text-sm font-bold tracking-[0.02em] text-muted-foreground"
        >
          {local.heading}
        </div>
      </Show>
      <groupContext.Provider value={id}>{local.children}</groupContext.Provider>
    </div>
  );
}

export type CommandItemProps = Omit<ComponentProps<"div">, "onSelect"> & {
  class?: string;
  /**
   * Текст для поиска и доступного имени. По умолчанию берётся содержимое
   * пункта; задавайте явно, если внутри сложная разметка.
   */
  value?: string;
  /** Синонимы и английские названия для поиска. */
  keywords?: string[];
  disabled?: boolean;
  /** Выбор пункта мышью или клавиатурой. */
  onSelect?: (value: string) => void;
};

/**
 * Пункт списка. Это `div` с ролью `option`, а не кнопка: внутри `listbox`
 * кнопки ломают семантику списка, а выбор идёт через `aria-activedescendant`
 * на поле ввода. Клик и наведение дополняют клавиатуру.
 */
export function CommandItem(props: CommandItemProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "children",
    "value",
    "keywords",
    "disabled",
    "onSelect",
  ]);
  const context = useCommand();
  const group = useContext(groupContext);
  const id = `command-item-${createUniqueId()}`;

  let element: HTMLDivElement | undefined;
  const [detectedText, setDetectedText] = createSignal("");

  const value = createMemo(() => local.value ?? detectedText());
  const isActive = () => context.activeId() === id;

  const select = () => {
    if (local.disabled) return;
    local.onSelect?.(value());
  };

  onMount(() => {
    // Служебные подписи (горячие клавиши) не входят в текст для поиска:
    // «⌘D» не должен находиться по буквам названия и наоборот.
    setDetectedText(extractItemText(element));

    context.register({
      id,
      value,
      keywords: () => local.keywords ?? [],
      disabled: () => local.disabled ?? false,
      group,
      select,
    });

    onCleanup(() => context.unregister(id));
  });

  const isVisible = () =>
    matchesQuery(context.query(), value(), local.keywords ?? []);

  return (
    <div
      data-slot="command-item"
      id={id}
      role="option"
      ref={element}
      // Скрытые пункты остаются в реестре (порядок важен для стрелок),
      // но уходят из дерева доступности.
      hidden={!isVisible()}
      aria-selected={isActive() ? "true" : "false"}
      aria-disabled={local.disabled ? "true" : undefined}
      data-disabled={local.disabled ? "" : undefined}
      data-selected={isActive() ? "" : undefined}
      onPointerMove={() => {
        if (!local.disabled) context.setActiveId(id);
      }}
      onClick={select}
      class={cn(
        "relative flex min-h-8 cursor-default select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm",
        "outline-none transition-colors duration-fast",
        "data-[selected]:bg-accent data-[selected]:text-accent-foreground",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        local.class,
      )}
      {...rest}
    >
      {local.children}
    </div>
  );
}

/**
 * Разделитель между группами: роль `separator`. Прячется, когда под запрос не
 * подошёл ни один пункт, — иначе над пустым состоянием висела бы черта.
 */
export function CommandSeparator(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);
  const context = useCommand();

  return (
    <div
      data-slot="command-separator"
      role="separator"
      hidden={context.visibleItems().length === 0}
      class={cn("-mx-1 my-1 h-px bg-border", local.class)}
      {...rest}
    />
  );
}

/** Подсказка горячей клавиши справа от пункта. */
export function CommandShortcut(props: ComponentProps<"span">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <span
      data-slot="command-shortcut"
      class={cn("mono ms-auto shrink-0 whitespace-nowrap text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

export type CommandDialogProps = ComponentProps<typeof Dialog> & {
  class?: string;
  /** Доступное имя модального окна (скрыто визуально через `sr-only`). */
  title?: string;
  /** Доступное описание модального окна (скрыто визуально через `sr-only`). */
  description?: string;
  /** Крестик закрытия в правом верхнем углу. По умолчанию скрыт. */
  showCloseButton?: boolean;
  children?: JSX.Element;
};

/**
 * Палитра в модальном окне: `Dialog` + `Command`. Модалка даёт фокус-трап,
 * `Escape` и возврат фокуса, палитра — поиск и список.
 *
 * Сочетание клавиш (обычно ⌘K / Ctrl+K) навешивает приложение: кит не
 * перехватывает глобальные горячие клавиши.
 */
export function CommandDialog(props: CommandDialogProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "title",
    "description",
    "showCloseButton",
    "children",
  ]);

  return (
    <Dialog {...rest}>
      <DialogContent
        showCloseButton={local.showCloseButton ?? false}
        class={cn(
          "z-(--z-popover) flex max-h-[calc(100dvh-2rem)] max-w-[min(36rem,calc(100%-2rem))] flex-col overflow-hidden p-0 sm:max-w-xl",
          local.class,
        )}
      >
        {/* Заголовок нужен для доступного имени модалки: поле поиска
            подписывает список, но не само окно. */}
        <DialogTitle class="sr-only">{local.title ?? "Командная палитра"}</DialogTitle>
        <Show when={local.description}>
          <DialogDescription class="sr-only">{local.description}</DialogDescription>
        </Show>
        <Command class="rounded-none border-0 bg-transparent shadow-none">
          {local.children}
        </Command>
      </DialogContent>
    </Dialog>
  );
}

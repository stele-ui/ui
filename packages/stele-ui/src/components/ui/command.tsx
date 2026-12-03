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
 * The Command Stele UI is a palitator of the command: a search field and a filterable list.
 *
 * Implementation instead of Kobalte Combobox: Palitera has a non-standard marking
 * (group with headings, empty state, arbitrary contents of paragraphs) a
 * ARIA contract of the list is retained in its entirety — `role="listbox"` At the list,
 * `role="option"` and `aria-selected` at points, active point declared via
 * `aria-activedescendant` on the input field.
 *
 * Searching is unclear: Request is broken down by words, each one is looking like
 * The following is the sequence of characters in the title of the paragraph or in its key words.
 *
 * @example
 * ```tsx
 * <CommandDialog open={open()} onOpenChange={setOpen}>
 *   <CommandInput placeholder="Find the component..." />
 *   <CommandList>
 *     <CommandEmpty>Nothing found</CommandEmpty>
 *     <CommandGroup heading="Components">
 *       <CommandItem keywords={["dialog", "Modular"]} onSelect={openDialog}>
 *         Dialogue
 *       </CommandItem>
 *     </CommandGroup>
 *   </CommandList>
 * </CommandDialog>
 * ```
 */

type CommandItemMeta = {
  id: string;
  /** Text: Used for both search and accessible name. */
  value: Accessor<string>;
  /** Additional words for searching: synonyms, English names. */
  keywords: Accessor<string[]>;
  disabled: Accessor<boolean>;
  /** id groups if the paragraph is `CommandGroup`. */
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
    throw new Error("[stele-ui]: Parts of the Common should be used internally <Command>");
  }

  return context;
}

/** Sub-sync of characters: “kpr“ finds “Copi“. */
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
 * A vague search: every word of a request must be in the name or in
 * The blank request misses everything.
 */
function matchesQuery(query: string, value: string, keywords: string[]): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;

  const haystacks = [value.toLowerCase(), ...keywords.map((word) => word.toLowerCase())];

  return words.every((word) => haystacks.some((text) => isSubsequence(word, text)));
}

const groupContext = createContext<string>();

/** Text of paragraph without official signatures: gaps overlap. */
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
  /** Search in controlled mode. */
  value?: string;
  /** The search request guy. */
  onValueChange?: (value: string) => void;
  /** It’s called before the built-in navigation on the list. */
  onKeyDown?: JSX.EventHandler<HTMLDivElement, KeyboardEvent>;
};

/** Palitera root: holds request, list of items and active line. */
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

  /** An active point always exists as long as there’s a match. */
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
              // Enter in the field, picks an active point, not sends a form.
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
  /** It’s a wrapper with a search icon. */
  wrapperClass?: string;
};

/** Search Field `combobox`, the list is bound through `aria-controls`. */
export function CommandInput(props: CommandInputProps) {
  const [local, rest] = splitProps(props, ["class", "wrapperClass", "placeholder"]);
  const context = useCommand();

  return (
    <div
      data-slot="command-input-wrapper"
      class={cn(
        "flex h-control-lg shrink-0 items-center gap-2 border-b border-border px-3",
        // The ring is drawn inside the line so that the frame of the palette does not cut it.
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
        placeholder={local.placeholder ?? "Search…"}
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

/** List of items: `role="listbox"`, spinning is limited in height. */
export function CommandList(props: CommandListProps) {
  const [local, rest] = splitProps(props, ["class", "aria-label"]);
  const context = useCommand();

  return (
    <div
      data-slot="command-list"
      id={context.listId}
      role="listbox"
      aria-label={local["aria-label"] ?? "Command List"}
      class={cn("max-h-72 min-h-0 overflow-y-auto overflow-x-hidden p-1", local.class)}
      {...rest}
    />
  );
}

export type CommandEmptyProps = ComponentProps<"div">;

/** A void: it shows when no single item is requested. */
export function CommandEmpty(props: CommandEmptyProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);
  const context = useCommand();

  return (
    <Show when={context.visibleItems().length === 0}>
      <div
        data-slot="command-empty"
        // The Screenrider announcement: The list has changed, but no results.
        aria-live="polite"
        class={cn("px-3 py-6 text-center text-sm text-muted-foreground", local.class)}
        {...rest}
      >
        {local.children ?? "Nothing found"}
      </div>
    </Show>
  );
}

export type CommandGroupProps = ComponentProps<"div"> & {
  /** Group Heading: Connects to Group via `aria-labelledby`. */
  heading?: string;
  /** Show the group without any coincidences. */
  forceMount?: boolean;
};

/**
 * Group of items with title. Hides in their entirety if no item is
 * I’ve come to the fore, or there’s a lot of headlines on the list.
 */
export function CommandGroup(props: CommandGroupProps) {
  const [local, rest] = splitProps(props, ["class", "children", "heading", "forceMount"]);
  const context = useCommand();
  const id = `command-group-${createUniqueId()}`;
  const headingId = `${id}-heading`;

  const hasMatches = () =>
    context.visibleItems().some((meta) => meta.group === id) || local.forceMount;

  // Children always get a beef: the points are required to be installed and registered,
  // Otherwise, the band will never know there’s a match in it
  // Hiding by an attribute `hidden` - he’s taking it out of the accessibility tree.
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
   * Text for search and name available. By default, the contents are taken
   * Point; ask for obvious if the markings are difficult inside.
   */
  value?: string;
  /** Synonyms and English names for searching. */
  keywords?: string[];
  disabled?: boolean;
  /** Selecting a mouse or keyboard point. */
  onSelect?: (value: string) => void;
};

/**
 * The item on the list `div` with a role `option`, not the button: inside `listbox`
 * The buttons break the semantics of the list and the choice goes through `aria-activedescendant`
 * The keyboard is supplemented by the click and the keyboard.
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
    // Service signatures (hot keys) are not included in the search text:
    // “Oh, D“ should not be in the letter of the name and vice versa.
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
      // Hidden points remain in the register (order important for shooters),
      // But they leave the tree of accessibility.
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
        "data-selected:bg-accent data-selected:text-accent-foreground",
        "data-disabled:pointer-events-none data-disabled:opacity-50",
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
 * Group divider: role `separator`Hiding when not requested
 * No point came up, otherwise the empty state would be a line.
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

/** A tip of the hot key to the right of the point. */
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
  /** Available name of the mode window (disclosed visually through `sr-only`). */
  title?: string;
  /** Available description of the mode window (disclosed visually through `sr-only`). */
  description?: string;
  /** The lock cross is in the upper right corner. The default is hidden. */
  showCloseButton?: boolean;
  children?: JSX.Element;
};

/**
 * Palitary in the mode window: `Dialog` + `Command`The mole gives the trick-trip,
 * `Escape` And return the trick, palette is search and list.
 *
 * The combination of keys (usually   K / Ctrl+K) hangs the application: no library
 * Intercepting global hot keys.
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
        {/* Heading required for the username of the module: field of search
            He signs the list, but not the window itself. */}
        <DialogTitle class="sr-only">{local.title ?? "Command palette"}</DialogTitle>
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

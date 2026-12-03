import {
  createContext,
  createEffect,
  createSignal,
  onCleanup,
  onMount,
  Show,
  splitProps,
  useContext,
  type Accessor,
  type ComponentProps,
  type JSX,
  type Setter,
} from "solid-js";
import { PanelLeft } from "lucide-solid";
import { cn } from "../../lib/cn";

/** Like a folded panel on a wide screen. */
export type SidebarCollapsible = "icon" | "offcanvas" | "none";

type SidebarContextValue = {
  open: Accessor<boolean>;
  setOpen: Setter<boolean>;
  openMobile: Accessor<boolean>;
  setOpenMobile: Setter<boolean>;
  isMobile: Accessor<boolean>;
  collapsible: Accessor<SidebarCollapsible>;
  toggle: () => void;
};

const SidebarContext = createContext<SidebarContextValue>();

export type SidebarProviderProps = ComponentProps<"div"> & {
  /** Whether the panel is open at the first ring. */
  defaultOpen?: boolean;
  /** Controlled state. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Conduct of the closed panel: `icon` - 52px with icons, `offcanvas` - leaving, `none` - doesn’t roll. */
  collapsible?: SidebarCollapsible;
  /** The width of the window from which the panel is considered to be mobile. */
  mobileBreakpoint?: number;
};

/**
 * Side panel condition. One on all the back: trigger in the hat,
 * The panel and content read the same signals, so “turn“
 * I don’t have to go through five levels with props.
 */
export function SidebarProvider(props: SidebarProviderProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "defaultOpen",
    "open",
    "onOpenChange",
    "collapsible",
    "mobileBreakpoint",
    "children",
  ]);

  const [internalOpen, setInternalOpen] = createSignal(local.defaultOpen ?? true);
  const [openMobile, setOpenMobile] = createSignal(false);
  const [isMobile, setIsMobile] = createSignal(false);

  const open: Accessor<boolean> = () => local.open ?? internalOpen();

  const setOpen: Setter<boolean> = (value: boolean | ((prev: boolean) => boolean)) => {
    const next = typeof value === "function" ? value(open()) : value;
    setInternalOpen(next);
    local.onOpenChange?.(next);
    return next;
  };

  const mobileQuery = () => `(max-width: ${(local.mobileBreakpoint ?? 768) - 1}px)`;

  onMount(() => {
    const query = window.matchMedia(mobileQuery());
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener("change", update);
    onCleanup(() => query.removeEventListener("change", update));
  });

  const context: SidebarContextValue = {
    open,
    setOpen,
    openMobile,
    setOpenMobile,
    isMobile,
    collapsible: () => local.collapsible ?? "offcanvas",
    // On a mobile, “turn“ means “closed the exit panel“ rather than “closed“
    // And then you squeeze it to the icons, and there’s always a panel in the widest possible area.
    toggle: () => (isMobile() ? setOpenMobile(!openMobile()) : setOpen(!open())),
  };

  return (
    <SidebarContext.Provider value={context}>
      {/* By default, the panel takes up the window height: in the service provider application
          It’s a hard-on, and it’s not `min-h-svh` He would have slammed at his parent without
          A fixed-height frame (demo, mode window)
          Re-defined it in class `min-h-0` — `h-full` it’ll give you height
          The parent, at least the window will stop blowing it up. */}
      <div
        data-slot="sidebar-provider"
        class={cn("relative flex h-full min-h-svh w-full", local.class)}
        {...rest}
      >
        {local.children}
      </div>
    </SidebarContext.Provider>
  );
}

/** Access to panel status. */
export function useSidebar(): SidebarContextValue {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("[stele-ui]: `useSidebar` available only inside `SidebarProvider`");
  }
  return context;
}

export type SidebarProps = ComponentProps<"aside"> & {
  /** On which side of the panel: `start` ( default) or `end`. */
  side?: "start" | "end";
};

/**
 * Side panel. On wide screen, folds on `collapsible`,
 * On the cell phone, it goes over the content and it falls below it `bg-overlay`.
 */
export function Sidebar(props: SidebarProps) {
  const context = useSidebar();
  const [local, rest] = splitProps(props, ["class", "side", "children", "aria-label"]);

  const isIcon = () => context.collapsible() === "icon" && !context.isMobile();

  return (
    <>
      {/* The blackout is a real button: the slip on it closes the panel,
          and it’s available from the keyboard, unlike div with onClick. */}
      <Show when={context.isMobile() && context.openMobile()}>
        <button
          data-slot="sidebar-backdrop"
          type="button"
          aria-label="Close menu"
          onClick={() => context.setOpenMobile(false)}
          class="absolute inset-0 z-(--z-scrim) cursor-default bg-overlay"
        />
      </Show>

      <aside
        data-slot="sidebar"
        data-state={context.open() ? "expanded" : "collapsed"}
        // The mode of closing is visible to the descendants only at the folded panel:
        // in the open form of signatures and group headings are required to be displayed,
        // other `group-data-[collapsible=icon]` It’s going to blow them off when the panel is open.
        data-collapsible={context.open() ? undefined : context.collapsible()}
        data-mobile={context.isMobile() ? "" : undefined}
        aria-label={local["aria-label"] ?? "Side panel"}
        class={cn(
          "group/sidebar flex shrink-0 flex-col bg-card",
          "transition-[width,transform] duration-slow ease-out",
          local.side === "end" ? "border-s border-border" : "border-e border-border",
          // Width: 256px in open form and 52px in icon mode.
          isIcon() && !context.open() ? "w-sidebar-icon" : "w-sidebar",
          context.isMobile() &&
            cn(
              // Positioning from `SidebarProvider`, not from the window: panel
              // He leaves inside his shell and doesn’t fly to the edge of the browser.
              "absolute inset-y-0 z-(--z-overlay) w-sidebar shadow-overlay",
              local.side === "end" ? "inset-e-0" : "inset-s-0",
              context.openMobile()
                ? "translate-x-0"
                : local.side === "end"
                  ? "translate-x-full"
                  : "-translate-x-full",
            ),
          !context.isMobile() &&
            context.collapsible() === "offcanvas" &&
            !context.open() &&
            "hidden",
          local.class,
        )}
        {...rest}
      >
        {local.children}
      </aside>
    </>
  );
}

/** The panel folding/turning button. */
export function SidebarTrigger(props: ComponentProps<"button">) {
  const context = useSidebar();
  const [local, rest] = splitProps(props, ["class", "onClick"]);

  const isOpen = () => (context.isMobile() ? context.openMobile() : context.open());

  return (
    <button
      data-slot="sidebar-trigger"
      type="button"
      aria-expanded={isOpen()}
      aria-label={isOpen() ? "Cut menu" : "Show menu"}
      onClick={(event) => {
        const handler = local.onClick;
        if (typeof handler === "function") handler(event);
        else if (Array.isArray(handler)) handler[0](handler[1], event);
        context.toggle();
      }}
      class={cn(
        "inline-flex size-icon-btn shrink-0 items-center justify-center rounded-xs",
        "text-muted-foreground transition-colors duration-fast ease-out",
        "hover:bg-tag hover:text-foreground",
        local.class,
      )}
      {...rest}
    >
      <PanelLeft class="size-4" aria-hidden="true" />
    </button>
  );
}

/** Panel cap: logo, switch, fold button. */
export function SidebarHeader(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="sidebar-header"
      class={cn(
        "flex h-header shrink-0 items-center gap-2 border-b border-border px-3",
        local.class,
      )}
      {...rest}
    />
  );
}

/** The spinning mid-bar. */
export function SidebarContent(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="sidebar-content"
      class={cn("flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3", local.class)}
      {...rest}
    />
  );
}

/** Panel basement: user, settings, exit. */
export function SidebarFooter(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="sidebar-footer"
      class={cn("mt-auto flex shrink-0 flex-col gap-2 border-t border-border p-3", local.class)}
      {...rest}
    />
  );
}

/** A very small group of items. */
export function SidebarGroup(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div data-slot="sidebar-group" class={cn("flex flex-col gap-1", local.class)} {...rest} />
  );
}

/** Group title: mono-caps; in a folded panel, the panel is hidden. */
export function SidebarGroupLabel(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="sidebar-group-label"
      class={cn(
        "label-mono px-2 py-1",
        "group-data-[collapsible=icon]/sidebar:hidden",
        local.class,
      )}
      {...rest}
    />
  );
}

/** List of items. */
export function SidebarMenu(props: ComponentProps<"ul">) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <ul
      data-slot="sidebar-menu"
      class={cn("m-0 flex list-none flex-col gap-0.5 p-0", local.class)}
      {...rest}
    />
  );
}

/** List item. */
export function SidebarMenuItem(props: ComponentProps<"li">) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <li
      data-slot="sidebar-menu-item"
      class={cn("relative m-0 list-none", local.class)}
      {...rest}
    />
  );
}

export type SidebarMenuButtonProps = Omit<ComponentProps<"button">, "type"> & {
  /** If so, the paragraph is re-enacted by reference. */
  href?: string;
  /** The paragraph corresponds to the current page. */
  active?: boolean;
  /** Text of the pop-up clue (the default is taken from the signature of the paragraph). */
  tooltip?: string;
};

/**
 * The menu item: the actual reference to the `href`, Or a button in a folded to the top
 * The icon of the panel is visible through the signature `sr-only`, and the icon
 * He’s still in the middle.
 *
 * The screenwriter always reads text from `<span>`, and for mice, the point is
 * `title` (from `title`, `tooltip`, line `children` or `textContent`
 * DOM-Laughing).
 */
export function SidebarMenuButton(props: SidebarMenuButtonProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "href",
    "active",
    "tooltip",
    "children",
    "aria-label",
    "title",
    "ref",
  ]);

  let elementRef: HTMLElement | undefined;
  const [detectedText, setDetectedText] = createSignal<string | undefined>(undefined);

  const syncText = () => {
    void local.children;
    const text = elementRef?.textContent?.trim();
    setDetectedText(text ? text : undefined);
  };

  onMount(syncText);
  createEffect(syncText);

  const setRef = (el: HTMLButtonElement | HTMLAnchorElement) => {
    elementRef = el;
    const userRef = local.ref as ((el: HTMLElement) => void) | undefined;
    if (typeof userRef === "function") userRef(el);
  };

  const label = () =>
    local["aria-label"] ?? (typeof local.children === "string" ? local.children : undefined);

  const resolvedTitle = () => local.title ?? local.tooltip ?? label() ?? detectedText();

  const classes = () =>
    cn(
      "flex w-full items-center gap-2 rounded-xs px-2 py-2.5 text-start text-sm no-underline",
      "text-muted-foreground transition-colors duration-fast ease-out outline-none",
      "hover:bg-accent hover:text-foreground",
      "[&>svg]:size-4 [&>svg]:shrink-0",
      local.active && "bg-tag font-bold text-foreground",
      "group-data-[collapsible=icon]/sidebar:justify-center group-data-[collapsible=icon]/sidebar:px-1.5",
      "group-data-[collapsible=icon]/sidebar:[&>span]:sr-only",
      local.class,
    );

  return (
    <Show
      when={local.href}
      fallback={
        <button
          ref={setRef}
          data-slot="sidebar-menu-button"
          type="button"
          aria-current={local.active ? "page" : undefined}
          aria-label={local["aria-label"]}
          title={resolvedTitle()}
          class={classes()}
          {...rest}
        >
          {local.children}
        </button>
      }
    >
      <a
        ref={setRef}
        data-slot="sidebar-menu-button"
        href={local.href}
        aria-current={local.active ? "page" : undefined}
        aria-label={local["aria-label"]}
        title={resolvedTitle()}
        class={classes()}
        {...(rest as ComponentProps<"a">)}
      >
        {local.children}
      </a>
    </Show>
  );
}

/** The divider is inside the panel. */
export function SidebarSeparator(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="sidebar-separator"
      role="separator"
      aria-orientation="horizontal"
      class={cn("h-px w-full shrink-0 bg-border", local.class)}
      {...rest}
    />
  );
}

/** The contact next to the panel is all the rest. */
export function SidebarInset(props: ComponentProps<"main"> & { children?: JSX.Element }) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <main
      data-slot="sidebar-inset"
      class={cn("flex min-w-0 flex-1 flex-col", local.class)}
      {...rest}
    />
  );
}

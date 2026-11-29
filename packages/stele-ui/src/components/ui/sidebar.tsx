import {
  createContext,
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

/** Как ведёт себя свёрнутая панель на широком экране. */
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

/**
 * Состояние боковой панели. Одно на всё поддерево: триггер в шапке,
 * сама панель и контент читают одни и те же сигналы, поэтому «свернуть»
 * не приходится прокидывать пропсами через пять уровней.
 */
export function SidebarProvider(
  props: ComponentProps<"div"> & {
    /** Открыта ли панель при первом рендере. */
    defaultOpen?: boolean;
    /** Контролируемое состояние. */
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Поведение свёрнутой панели: `icon` — 52px с иконками, `offcanvas` — уезжает, `none` — не сворачивается. */
    collapsible?: SidebarCollapsible;
    /** Ширина окна, с которой панель считается мобильной. */
    mobileBreakpoint?: number;
  },
) {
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
    // На мобильном «свернуть» означает «закрыть выехавшую панель», а не
    // сжать её до иконок: там панель всегда во всю ширину.
    toggle: () => (isMobile() ? setOpenMobile(!openMobile()) : setOpen(!open())),
  };

  return (
    <SidebarContext.Provider value={context}>
      <div
        data-slot="sidebar-provider"
        class={cn("flex min-h-svh w-full", local.class)}
        {...rest}
      >
        {local.children}
      </div>
    </SidebarContext.Provider>
  );
}

/** Доступ к состоянию панели. */
export function useSidebar(): SidebarContextValue {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("[stele-ui]: `useSidebar` доступен только внутри `SidebarProvider`");
  }
  return context;
}

export type SidebarProps = ComponentProps<"aside"> & {
  /** С какой стороны панель: `start` (по умолчанию) или `end`. */
  side?: "start" | "end";
};

/**
 * Боковая панель. На широком экране сворачивается по `collapsible`,
 * на мобильном выезжает поверх контента, а под ней ложится `bg-overlay`.
 */
export function Sidebar(props: SidebarProps) {
  const context = useSidebar();
  const [local, rest] = splitProps(props, ["class", "side", "children"]);

  const isIcon = () => context.collapsible() === "icon" && !context.isMobile();

  return (
    <>
      {/* Затемнение — настоящая кнопка: тап по нему закрывает панель,
          и он доступен с клавиатуры, в отличие от div с onClick. */}
      <Show when={context.isMobile() && context.openMobile()}>
        <button
          data-slot="sidebar-backdrop"
          type="button"
          aria-label="Закрыть меню"
          onClick={() => context.setOpenMobile(false)}
          class="fixed inset-0 z-(--z-scrim) cursor-default bg-overlay"
        />
      </Show>

      <aside
        data-slot="sidebar"
        data-state={context.open() ? "expanded" : "collapsed"}
        data-collapsible={context.collapsible()}
        data-mobile={context.isMobile() ? "" : undefined}
        class={cn(
          "group/sidebar flex shrink-0 flex-col bg-card",
          "transition-[width,transform] duration-slow ease-out",
          local.side === "end" ? "border-s border-border" : "border-e border-border",
          // Ширина: 256px в развёрнутом виде и 52px в режиме иконок.
          isIcon() && !context.open() ? "w-sidebar-icon" : "w-sidebar",
          context.isMobile() &&
            cn(
              "fixed inset-y-0 z-(--z-overlay) w-sidebar shadow-overlay",
              local.side === "end" ? "end-0" : "start-0",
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

/** Кнопка сворачивания/разворачивания панели. */
export function SidebarTrigger(props: ComponentProps<"button">) {
  const context = useSidebar();
  const [local, rest] = splitProps(props, ["class", "onClick"]);

  return (
    <button
      data-slot="sidebar-trigger"
      type="button"
      aria-expanded={context.open()}
      aria-label={context.open() ? "Свернуть меню" : "Развернуть меню"}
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

/** Шапка панели: логотип, переключатель, кнопка сворачивания. */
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

/** Прокручиваемая середина панели. */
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

/** Подвал панели: пользователь, настройки, выход. */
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

/** Смысловая группа пунктов. */
export function SidebarGroup(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div data-slot="sidebar-group" class={cn("flex flex-col gap-1", local.class)} {...rest} />
  );
}

/** Заголовок группы: mono-капс; в режиме иконок скрывается. */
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

/** Список пунктов. */
export function SidebarMenu(props: ComponentProps<"ul">) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <ul
      data-slot="sidebar-menu"
      class={cn("flex list-none flex-col gap-0.5 p-0", local.class)}
      {...rest}
    />
  );
}

/** Пункт списка. */
export function SidebarMenuItem(props: ComponentProps<"li">) {
  const [local, rest] = splitProps(props, ["class"]);
  return <li data-slot="sidebar-menu-item" class={cn("relative", local.class)} {...rest} />;
}

export type SidebarMenuButtonProps = Omit<ComponentProps<"button">, "type"> & {
  /** Если задан — пункт рендерится ссылкой. */
  href?: string;
  /** Пункт соответствует текущей странице. */
  active?: boolean;
};

/**
 * Пункт меню: настоящая ссылка при `href`, иначе кнопка. В режиме иконок
 * подпись скрывается, а иконка остаётся по центру — это и есть «свёрнутая»
 * панель без потери смысла пунктов.
 */
export function SidebarMenuButton(props: SidebarMenuButtonProps) {
  const [local, rest] = splitProps(props, ["class", "href", "active", "children"]);

  const classes = () =>
    cn(
      "flex w-full items-center gap-2 rounded-xs px-2 py-2 text-start text-sm no-underline",
      "text-muted-foreground transition-colors duration-fast ease-out outline-none",
      "hover:bg-accent hover:text-foreground",
      "[&>svg]:size-4 [&>svg]:shrink-0",
      local.active && "bg-tag font-bold text-foreground",
      "group-data-[collapsible=icon]/sidebar:justify-center group-data-[collapsible=icon]/sidebar:px-1.5",
      "group-data-[collapsible=icon]/sidebar:[&>span]:hidden",
      local.class,
    );

  return (
    <Show
      when={local.href}
      fallback={
        <button
          data-slot="sidebar-menu-button"
          type="button"
          aria-current={local.active ? "page" : undefined}
          class={classes()}
          {...rest}
        >
          {local.children}
        </button>
      }
    >
      <a
        data-slot="sidebar-menu-button"
        href={local.href}
        aria-current={local.active ? "page" : undefined}
        class={classes()}
        {...(rest as ComponentProps<"a">)}
      >
        {local.children}
      </a>
    </Show>
  );
}

/** Разделитель внутри панели. */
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

/** Контент рядом с панелью: занимает всё оставшееся место. */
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

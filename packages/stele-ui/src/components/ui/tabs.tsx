import { splitProps, type ComponentProps } from "solid-js";
import { Tabs as KobalteTabs, useTabsContext } from "@kobalte/core/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Полоска вкладок. Вариант живёт на списке и раздаётся триггерам через
 * `group-data-[variant=…]/tabs-list` — так у триггера нет второй копии
 * пропса, которую надо синхронизировать вручную.
 *
 * Ширина — по содержимому (`w-fit`): две вкладки не растягиваются в пустую
 * плашку на всю карточку. Если подписи не помещаются, список прокручивается
 * по горизонтали. `overflow-y` не трогаем: скрытая ось обрезала бы кольцо
 * фокуса, которое выходит за высоту вкладки.
 */
export const tabsListVariants = cva(
  "group/tabs-list inline-flex w-fit max-w-full items-center overflow-x-auto",
  {
    variants: {
      variant: {
        /** Подчёркивание активной вкладки — классика для контентных страниц. */
        line: "gap-1 border-b border-border",
        /** Сегментированный переключатель в плашке `--muted`. */
        pill: "gap-1 rounded-md bg-muted p-1",
      },
    },
    defaultVariants: {
      variant: "line",
    },
  },
);

export type TabsProps = ComponentProps<typeof KobalteTabs>;
export type TabsListProps = ComponentProps<typeof KobalteTabs.List> &
  VariantProps<typeof tabsListVariants>;
export type TabsTriggerProps = ComponentProps<typeof KobalteTabs.Trigger>;
export type TabsContentProps = ComponentProps<typeof KobalteTabs.Content>;

/**
 * Вкладки: панели с переключением. Поведение и ARIA — Kobalte:
 * `role="tablist"` / `role="tab"` / `role="tabpanel"`, связка
 * `aria-controls` ↔ `aria-labelledby`, стрелки и Home/End по вкладкам.
 *
 * @example
 * ```tsx
 * <Tabs defaultValue="props">
 *   <TabsList variant="line">
 *     <TabsTrigger value="props">Пропсы</TabsTrigger>
 *     <TabsTrigger value="a11y">Доступность</TabsTrigger>
 *   </TabsList>
 *   <TabsContent value="props">Таблица пропсов.</TabsContent>
 *   <TabsContent value="a11y">Клавиатура и ARIA.</TabsContent>
 * </Tabs>
 * ```
 */
export function Tabs(props: TabsProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <KobalteTabs
      data-slot="tabs"
      class={cn("flex w-full flex-col gap-4", local.class)}
      {...rest}
    />
  );
}

/** Список вкладок. `variant="line"` — подчёркивание, `pill` — сегменты. */
export function TabsList(props: TabsListProps) {
  const [local, rest] = splitProps(props, ["class", "variant"]);
  return (
    <KobalteTabs.List
      data-slot="tabs-list"
      data-variant={local.variant ?? "line"}
      class={cn(tabsListVariants({ variant: local.variant }), local.class)}
      {...rest}
    />
  );
}

/**
 * Вкладка. Активная помечается `data-state="active"` (Kobalte отдаёт
 * `data-selected`) — единый словарь состояний кита.
 *
 * Высота одна на оба варианта (36px), поэтому вкладки в ряду не «пляшут»,
 * а подчёркивание `line` перекрывает границу списка ровно на 1px.
 */
export function TabsTrigger(props: TabsTriggerProps) {
  const context = useTabsContext();
  const [local, rest] = splitProps(props, ["class", "value"]);

  const isActive = () => context.listState().selectedKey() === local.value;

  return (
    <KobalteTabs.Trigger
      data-slot="tabs-trigger"
      data-state={isActive() ? "active" : "inactive"}
      value={local.value}
      class={cn(
        "inline-flex h-control-md shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xs",
        "font-sans text-sm font-bold tracking-[0.01em]",
        "text-muted-foreground transition-colors duration-base ease-out",
        "hover:text-foreground disabled:pointer-events-none disabled:opacity-50",
        // Line: подчёркивание перекрывает границу списка на 1px.
        "group-data-[variant=line]/tabs-list:relative group-data-[variant=line]/tabs-list:-mb-px group-data-[variant=line]/tabs-list:border-b-2 group-data-[variant=line]/tabs-list:border-transparent group-data-[variant=line]/tabs-list:px-3",
        "group-data-[variant=line]/tabs-list:data-[state=active]:border-foreground",
        // Pill: активный сегмент поднимается на `--card` и получает hairline,
        // иначе в светлой теме он отличается от плашки на пару ступеней серого.
        "group-data-[variant=pill]/tabs-list:border group-data-[variant=pill]/tabs-list:border-transparent group-data-[variant=pill]/tabs-list:px-3",
        "group-data-[variant=pill]/tabs-list:data-[state=active]:border-border group-data-[variant=pill]/tabs-list:data-[state=active]:bg-card group-data-[variant=pill]/tabs-list:data-[state=active]:text-foreground",
        "data-[state=active]:text-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}

/** Панель вкладки. Сама ссылается на свой триггер через `aria-labelledby`. */
export function TabsContent(props: TabsContentProps) {
  const context = useTabsContext();
  const [local, rest] = splitProps(props, ["class", "value"]);

  return (
    <KobalteTabs.Content
      data-slot="tabs-content"
      value={local.value}
      aria-labelledby={context.generateTriggerId(local.value)}
      class={cn("text-sm text-foreground outline-none", local.class)}
      {...rest}
    />
  );
}

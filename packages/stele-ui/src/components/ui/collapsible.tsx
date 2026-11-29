import { splitProps, type ComponentProps } from "solid-js";
import { Collapsible as KobalteCollapsible } from "@kobalte/core/collapsible";
import { cn } from "../../lib/cn";

/**
 * Раскрывающийся блок. Поведение и ARIA — Kobalte: триггер получает
 * `aria-expanded` и `aria-controls` (последний — только у открытого блока),
 * содержимое — обычный элемент с `id`, на который ссылается триггер.
 *
 * `role="region"` на содержимом Kobalte не ставит — в отличие от
 * `AccordionContent`. Это заметная разница между двумя компонентами:
 * у аккордеона секция объявляется ориентиром, у одиночного блока —
 * нет, и имя ему даёт только триггер.
 *
 * @example
 * ```tsx
 * <Collapsible>
 *   <CollapsibleTrigger>Подробности</CollapsibleTrigger>
 *   <CollapsibleContent>Текст, который был скрыт.</CollapsibleContent>
 * </Collapsible>
 * ```
 */
export type CollapsibleProps = ComponentProps<typeof KobalteCollapsible>;
export type CollapsibleTriggerProps = ComponentProps<typeof KobalteCollapsible.Trigger>;
export type CollapsibleContentProps = ComponentProps<typeof KobalteCollapsible.Content>;

export function Collapsible(props: CollapsibleProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <KobalteCollapsible
      data-slot="collapsible"
      class={cn("flex w-full flex-col", local.class)}
      {...rest}
    />
  );
}

/** Кнопка-переключатель. Настоящий `<button>` — работает с клавиатуры и в формах. */
export function CollapsibleTrigger(props: CollapsibleTriggerProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <KobalteCollapsible.Trigger
      data-slot="collapsible-trigger"
      class={cn(
        "inline-flex items-center justify-between gap-2 rounded-xs px-3 py-2 text-start",
        "font-sans text-sm font-bold tracking-[0.01em] text-foreground",
        "transition-colors duration-base ease-out hover:bg-accent",
        "disabled:pointer-events-none disabled:opacity-50",
        local.class,
      )}
      {...rest}
    />
  );
}

/**
 * Содержимое. Высота анимируется переходом от `0` к вычисленной Kobalte
 * высоте (`--kb-collapsible-content-height`); при `prefers-reduced-motion`
 * базовый слой гасит переход, и блок просто появляется.
 */
export function CollapsibleContent(props: CollapsibleContentProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <KobalteCollapsible.Content
      data-slot="collapsible-content"
      class={cn(
        "overflow-hidden text-sm text-muted-foreground",
        "transition-[height] duration-base ease-out",
        "data-[state=closed]:h-0 data-[state=open]:h-(--kb-collapsible-content-height)",
        local.class,
      )}
      {...rest}
    />
  );
}

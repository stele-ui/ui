import { splitProps, type ComponentProps } from "solid-js";
import { HoverCard as KobalteHoverCard } from "@kobalte/core/hover-card";
import { cn } from "../../lib/cn";

/**
 * HoverCard Stele UI — богатое превью по наведению: аватар, имя, описание,
 * ссылки. В отличие от `Tooltip` он держит внутри интерактив, поэтому
 * открывается с большей задержкой и не закрывается, пока курсор внутри.
 *
 * @example
 * ```tsx
 * <HoverCard>
 *   <HoverCardTrigger href="/u/rosherh">@rosherh</HoverCardTrigger>
 *   <HoverCardContent>…</HoverCardContent>
 * </HoverCard>
 * ```
 */

export type HoverCardProps = ComponentProps<typeof KobalteHoverCard>;

/** Корень превью. Задержки по умолчанию: появление 300 мс, скрытие 200 мс. */
export function HoverCard(props: HoverCardProps) {
  const [local, rest] = splitProps(props, ["openDelay", "closeDelay"]);

  return (
    <KobalteHoverCard
      openDelay={local.openDelay ?? 300}
      closeDelay={local.closeDelay ?? 200}
      {...rest}
    />
  );
}

/** Портал в `document.body`. */
export const HoverCardPortal = KobalteHoverCard.Portal;

export type HoverCardTriggerProps = ComponentProps<typeof KobalteHoverCard.Trigger>;

/**
 * Ссылка, раскрывающая превью. Оформляется как текстовая ссылка: превью
 * дополняет переход, а не заменяет его.
 */
export function HoverCardTrigger(props: HoverCardTriggerProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteHoverCard.Trigger
      data-slot="hover-card-trigger"
      class={cn(
        "rounded-xs text-sm underline decoration-muted-foreground underline-offset-[3px]",
        "transition-colors duration-fast hover:decoration-foreground",
        "data-[expanded]:decoration-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}

export type HoverCardContentProps = ComponentProps<typeof KobalteHoverCard.Content>;

/**
 * Содержимое превью: карточка на `bg-popover` с тенью `shadow-popover`.
 *
 * Без стрелки-хвостика — как у `tooltip`, `select` и `combobox`: у кита одна
 * форма всплывающей поверхности, и превью не должно выглядеть иначе.
 */
export function HoverCardContent(props: HoverCardContentProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteHoverCard.Portal>
      <KobalteHoverCard.Content
        data-slot="hover-card-content"
        class={cn(
          "z-(--z-tooltip) w-80 rounded-lg border border-border bg-popover p-4 text-popover-foreground",
          "shadow-popover outline-none",
          "transition-opacity duration-fast starting:opacity-0",
          local.class,
        )}
        {...rest}
      >
        {local.children}
      </KobalteHoverCard.Content>
    </KobalteHoverCard.Portal>
  );
}

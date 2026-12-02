import { splitProps, type ComponentProps, type JSX } from "solid-js";
import type { VariantProps } from "class-variance-authority";
import { Popover as KobaltePopover, usePopoverContext } from "@kobalte/core/popover";
import { cn } from "../../lib/cn";
import { buttonVariants } from "./button";

/**
 * Popover Stele UI — панель, привязанная к якорю. В отличие от диалога она
 * немодальная: страница остаётся доступной, фокус не запирается, но клик мимо
 * и `Escape` панель закрывают.
 *
 * Позиционирование живёт на корне (`placement`, `gutter`, `flip`, `sameWidth`) —
 * это пропсы Kobalte Popper, а не содержимого.
 *
 * @example
 * ```tsx
 * <Popover placement="bottom-start">
 *   <PopoverTrigger>Настройки</PopoverTrigger>
 *   <PopoverContent>…</PopoverContent>
 * </Popover>
 * ```
 */

/** Корень поповера: `open`, `defaultOpen`, `onOpenChange`, `placement`, `gutter`. */
export const Popover = KobaltePopover;
export type PopoverProps = ComponentProps<typeof Popover>;

/** Дополнительный якорь: панель можно привязать не к триггеру, а к другому узлу. */
export const PopoverAnchor = KobaltePopover.Anchor;

/** Портал в `document.body`. */
export const PopoverPortal = KobaltePopover.Portal;

export type PopoverTriggerProps = ComponentProps<typeof KobaltePopover.Trigger> &
  VariantProps<typeof buttonVariants> & { class?: string };

/** Кнопка, открывающая поповер. */
export function PopoverTrigger(props: PopoverTriggerProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "size"]);

  return (
    <KobaltePopover.Trigger
      data-slot="popover-trigger"
      class={cn(
        buttonVariants({ variant: local.variant ?? "outline", size: local.size ?? "md" }),
        "data-[expanded]:bg-accent data-[expanded]:text-accent-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}

export type PopoverContentProps = ComponentProps<typeof KobaltePopover.Content>;

/** Содержимое поповера вместе с порталом. */
export function PopoverContent(props: PopoverContentProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobaltePopover.Portal>
      <KobaltePopover.Content
        data-slot="popover-content"
        class={cn(
          "z-(--z-popover) w-72 rounded-lg border border-border bg-popover p-4 text-popover-foreground",
          "shadow-popover outline-none",
          // Немодальный слой: появление — только прозрачностью, сдвигов нет.
          "transition-opacity duration-fast starting:opacity-0",
          local.class,
        )}
        {...rest}
      >
        {local.children}
      </KobaltePopover.Content>
    </KobaltePopover.Portal>
  );
}

export type PopoverCloseProps = Omit<ComponentProps<"button">, "onClick"> &
  VariantProps<typeof buttonVariants> & {
    class?: string;
    /** Вызывается перед закрытием. */
    onClick?: JSX.EventHandler<HTMLButtonElement, MouseEvent>;
  };

/** Кнопка, закрывающая поповер: явный выход для форм внутри панели. */
export function PopoverClose(props: PopoverCloseProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "size", "aria-label", "onClick"]);
  const context = usePopoverContext();

  return (
    <button
      data-slot="popover-close"
      type="button"
      aria-label={local["aria-label"] ?? (props.children === undefined ? "Закрыть" : undefined)}
      onClick={(event) => {
        local.onClick?.(event);
        context.close();
      }}
      class={cn(
        buttonVariants({ variant: local.variant ?? "outline", size: local.size ?? "sm" }),
        local.class,
      )}
      {...rest}
    />
  );
}

/**
 * Шапка поповера: заголовок и описание одним блоком. Нужна там, где под
 * заголовком идёт ещё и содержимое — так отступы между шапкой и телом панели
 * задаются в одном месте, а не подбираются классом на каждом элементе.
 */
export function PopoverHeader(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div data-slot="popover-header" class={cn("flex flex-col gap-1 text-sm", local.class)} {...rest} />
  );
}

/** Заголовок поповера: смысловая шапка панели. */
export function PopoverTitle(props: ComponentProps<typeof KobaltePopover.Title>) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobaltePopover.Title
      data-slot="popover-title"
      class={cn("text-sm font-bold tracking-[0.02em]", local.class)}
      {...rest}
    />
  );
}

/** Описание под заголовком. */
export function PopoverDescription(props: ComponentProps<typeof KobaltePopover.Description>) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobaltePopover.Description
      data-slot="popover-description"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

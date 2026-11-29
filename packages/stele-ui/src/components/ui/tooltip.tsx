import { splitProps, type ComponentProps } from "solid-js";
import type { VariantProps } from "class-variance-authority";
import { Tooltip as KobalteTooltip } from "@kobalte/core/tooltip";
import { cn } from "../../lib/cn";
import { buttonVariants } from "./button";

/**
 * Tooltip Stele UI — короткая подпись к элементу. Появляется с задержкой по
 * наведению и по фокусу, фокус не перехватывает и не удерживает: подсказка не
 * должна мешать клавиатурной работе.
 *
 * Задержки заданы на корне и переопределяются пропсами `openDelay` /
 * `closeDelay`.
 *
 * @example
 * ```tsx
 * <Tooltip>
 *   <TooltipTrigger aria-label="Сохранить">…</TooltipTrigger>
 *   <TooltipContent>Сохранить (⌘S)</TooltipContent>
 * </Tooltip>
 * ```
 */

export type TooltipProps = ComponentProps<typeof KobalteTooltip>;

/** Корень подсказки. Задержки по умолчанию: появление 200 мс, скрытие 100 мс. */
export function Tooltip(props: TooltipProps) {
  const [local, rest] = splitProps(props, ["openDelay", "closeDelay"]);

  return (
    <KobalteTooltip
      openDelay={local.openDelay ?? 200}
      closeDelay={local.closeDelay ?? 100}
      {...rest}
    />
  );
}

/** Портал в `document.body`. */
export const TooltipPortal = KobalteTooltip.Portal;

export type TooltipTriggerProps = ComponentProps<typeof KobalteTooltip.Trigger> &
  VariantProps<typeof buttonVariants> & { class?: string };

/**
 * Элемент, к которому привязана подсказка. Иконке без текста нужен
 * `aria-label`: подсказка не заменяет доступное имя.
 */
export function TooltipTrigger(props: TooltipTriggerProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "size"]);

  return (
    <KobalteTooltip.Trigger
      data-slot="tooltip-trigger"
      class={cn(
        buttonVariants({ variant: local.variant ?? "outline", size: local.size ?? "md" }),
        local.class,
      )}
      {...rest}
    />
  );
}

export type TooltipContentProps = ComponentProps<typeof KobalteTooltip.Content>;

/**
 * Содержимое подсказки: роль `tooltip` и связь `aria-describedby` — от Kobalte.
 *
 * Стрелки-хвостика нет намеренно: поверхность кита — квадратная панель с
 * hairline-границей, как у `select` и `combobox`. Стрелка потребовала бы второй
 * наклонной рамки и выбивалась бы из остальных слоёв.
 */
export function TooltipContent(props: TooltipContentProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteTooltip.Portal>
      <KobalteTooltip.Content
        data-slot="tooltip-content"
        class={cn(
          "z-(--z-tooltip) w-fit max-w-72 rounded-md border border-border bg-popover px-3 py-1.5 text-sm",
          "text-popover-foreground shadow-popover",
          "transition-opacity duration-fast starting:opacity-0",
          local.class,
        )}
        {...rest}
      >
        {local.children}
      </KobalteTooltip.Content>
    </KobalteTooltip.Portal>
  );
}

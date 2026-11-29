import { createEffect, createSignal, splitProps, type ComponentProps } from "solid-js";
import { ToggleButton } from "@kobalte/core/toggle-button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Варианты переключателя-кнопки. Экспортируются, чтобы `ToggleGroupItem`
 * (и свои кнопки) выглядели ровно как одиночный `Toggle`.
 *
 * Активное состояние держится на двух каналах сразу: заливке `accent` и рамке
 * `ring`. Одной заливки мало — `hover:bg-tag` и `data-[pressed]:bg-accent` в
 * этой палитре указывают на одну и ту же ступень серого (`--tag-bg` ===
 * `--accent`), поэтому без рамки наведение и включённый режим не отличить.
 */
export const toggleVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md border",
    "font-sans text-sm font-medium transition-colors duration-base ease-out select-none",
    "disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ].join(" "),
  {
    variants: {
      variant: {
        /** Прозрачная кнопка: живёт в панелях инструментов и тулбарах. */
        default:
          "border-transparent bg-transparent text-muted-foreground hover:bg-tag hover:text-foreground data-[pressed]:border-ring data-[pressed]:bg-accent data-[pressed]:text-accent-foreground",
        /** Кнопка с рамкой: когда переключатель стоит отдельно от других. */
        outline:
          "border-border bg-card text-foreground hover:border-border-hover hover:bg-tag data-[pressed]:border-ring data-[pressed]:bg-accent data-[pressed]:text-accent-foreground",
      },
      size: {
        sm: "h-control-sm px-3 text-xs",
        md: "h-control-md px-4",
        lg: "h-control-lg px-5",
        /** Квадратный переключатель только под иконку: 36×36, как `md`. */
        icon: "size-control-md p-0",
      },
    },
    defaultVariants: { variant: "default", size: "md" },
  },
);

export type ToggleProps = Omit<ComponentProps<"button">, "onChange"> &
  VariantProps<typeof toggleVariants> & {
    pressed?: boolean;
    defaultPressed?: boolean;
    onChange?: (pressed: boolean) => void;
    class?: string;
  };

/**
 * Переключатель-кнопка: включает режим (жирный шрифт, сетка, фильтр).
 *
 * Состояние отдаётся и нативным `aria-pressed`/`data-pressed` от Kobalte, и
 * нормализованным `data-state` (`on`/`off`) — по нему пишутся стили и тесты.
 */
export function Toggle(props: ToggleProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "variant",
    "size",
    "pressed",
    "defaultPressed",
    "onChange",
  ]);

  const [pressed, setPressed] = createSignal(local.defaultPressed ?? false);

  // Controlled-режим: внешний проп — источник правды, внутренний сигнал лишь зеркало.
  createEffect(() => {
    if (local.pressed !== undefined) setPressed(local.pressed);
  });

  return (
    <ToggleButton
      data-slot="toggle"
      data-state={pressed() ? "on" : "off"}
      pressed={local.pressed}
      defaultPressed={local.defaultPressed}
      onChange={(value) => {
        setPressed(value);
        local.onChange?.(value);
      }}
      class={cn(toggleVariants({ variant: local.variant, size: local.size }), local.class)}
      {...rest}
    />
  );
}

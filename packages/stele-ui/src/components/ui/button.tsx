import { splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Варианты кнопки. Экспортируются отдельно, чтобы их можно было навесить на
 * `<a>` или на компонент роутера: `class={buttonVariants({ variant: "primary" })}`.
 */
export const buttonVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap",
    "rounded-md border font-sans text-sm font-bold tracking-[0.01em]",
    "transition-colors duration-base ease-out outline-none select-none",
    "disabled:pointer-events-none disabled:opacity-50",
    "aria-disabled:pointer-events-none aria-disabled:opacity-50",
    // Иконки внутри кнопки: 16px по умолчанию, размер можно переопределить классом.
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ].join(" "),
  {
    variants: {
      variant: {
        /** Инвертированная монохромная кнопка — главное действие на экране. */
        primary: "border-primary bg-primary text-primary-foreground hover:opacity-85 active:opacity-75",
        /** Кнопка по умолчанию: карточка с hairline-границей. */
        outline:
          "border-border bg-card text-foreground hover:border-border-hover hover:bg-tag active:bg-accent",
        secondary: "border-transparent bg-secondary text-secondary-foreground hover:bg-accent",
        ghost:
          "border-transparent bg-transparent text-muted-foreground hover:bg-tag hover:text-foreground",
        destructive:
          "border-destructive bg-destructive text-destructive-foreground hover:opacity-85 active:opacity-75",
        /** Текстовая кнопка-ссылка. */
        link: "h-auto border-transparent bg-transparent p-0 text-foreground underline decoration-muted-foreground underline-offset-[3px] hover:decoration-foreground",
      },
      size: {
        sm: "h-control-sm px-3 text-xs",
        md: "h-control-md px-4",
        lg: "h-control-lg px-5",
        /**
         * Квадратная кнопка только под иконку. Высота совпадает с `md`, а не с
         * `size-icon-btn` (32px): иконочная кнопка стоит в одном ряду с
         * обычными, и ряд обязан быть одной высоты.
         */
        icon: "size-control-md p-0",
        "icon-sm": "size-control-sm p-0",
        "icon-lg": "size-control-lg p-0",
      },
    },
    defaultVariants: {
      variant: "outline",
      size: "md",
    },
  },
);

export type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /** Классы для внутренней обёртки — на случай, если кнопка станет `asChild`-контейнером. */
    class?: string;
  };

/**
 * Кнопка Stele UI: 36px высоты по умолчанию, радиус 4px, Inter 14px/700.
 *
 * @example
 * ```tsx
 * <Button variant="primary" size="md" onClick={save}>
 *   <Save /> Сохранить
 * </Button>
 * ```
 */
export function Button(props: ButtonProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "size", "type"]);

  return (
    <button
      data-slot="button"
      type={local.type ?? "button"}
      class={cn(buttonVariants({ variant: local.variant, size: local.size }), local.class)}
      {...rest}
    />
  );
}

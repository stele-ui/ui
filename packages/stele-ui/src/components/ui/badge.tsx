import { splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Варианты плашки. Экспортируются отдельно — так же, как `buttonVariants`:
 * статусную плашку иногда нужно навесить на ссылку или на элемент списка.
 */
export const badgeVariants = cva(
  [
    "inline-flex w-fit shrink-0 items-center justify-center gap-1 whitespace-nowrap",
    "rounded-xs border px-2 py-0.5 font-sans text-sm font-semibold",
    "transition-colors duration-fast ease-out",
    // Иконка внутри плашки — 16px, размер переопределяется классом.
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ].join(" "),
  {
    variants: {
      variant: {
        /** Инвертированная плашка: чёрное на белом. */
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        outline: "border-border bg-card text-foreground",
        /* Статусные варианты: заливка — та же ступень серого, что и у карточки,
           а смысл несут текст плашки и её граница. Цвет никогда не выступает
           единственным носителем смысла. */
        success: "border-success/40 bg-success/10 text-success",
        warning: "border-warning/40 bg-warning/10 text-warning",
        destructive: "border-destructive/40 bg-destructive/10 text-destructive",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export type BadgeProps = ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    class?: string;
  };

/**
 * Плашка Stele UI: радиус 2px, Inter 14px/600, высота 26px.
 *
 * @example
 * ```tsx
 * <Badge variant="success">Опубликовано</Badge>
 * ```
 */
export function Badge(props: BadgeProps) {
  const [local, rest] = splitProps(props, ["class", "variant"]);

  return (
    <span
      data-slot="badge"
      class={cn(badgeVariants({ variant: local.variant }), local.class)}
      {...rest}
    />
  );
}

import { splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Варианты тега. `default` — подложка `--tag-bg`,
 * радиус 2px, Inter 14px/600 с разрядкой 0.01em. `ghost` — порт
 * `.tag-pill-ghost`: прозрачный фон и hairline-граница.
 */
export const tagVariants = cva(
  [
    // padding: 3px 8px из референса; граница объявлена всегда, чтобы высота
    // вариантов совпадала, а `ghost` лишь проявлял её.
    "inline-flex w-fit shrink-0 items-center gap-0.5 rounded-xs border border-transparent px-2 py-[3px]",
    "font-sans text-sm font-semibold leading-normal tracking-[0.01em] whitespace-nowrap",
    "transition-colors duration-fast ease-out",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "bg-tag text-tag-foreground",
        ghost: "border-border bg-transparent text-muted-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export type TagProps = ComponentProps<"span"> &
  VariantProps<typeof tagVariants> & {
    class?: string;
  };

/**
 * Тег Stele UI — «таблетка» для меток и фильтров.
 *
 * @example
 * ```tsx
 * <Tag>SolidJS</Tag>
 * <Tag variant="ghost">Tailwind v4</Tag>
 * ```
 */
export function Tag(props: TagProps) {
  const [local, rest] = splitProps(props, ["class", "variant"]);

  return (
    <span
      data-slot="tag"
      class={cn(tagVariants({ variant: local.variant }), local.class)}
      {...rest}
    />
  );
}

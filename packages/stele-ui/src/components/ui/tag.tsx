import { splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Варианты тега используют общую границу, чтобы размеры совпадали.
 */
export const tagVariants = cva(
  [
    "inline-flex w-fit shrink-0 items-center gap-0.5 rounded-xs border border-transparent",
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
      size: {
        sm: "px-1.5 py-0",
        default: "px-2 py-[3px]",
        lg: "px-3 py-1.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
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
  const [local, rest] = splitProps(props, ["class", "variant", "size"]);

  return (
    <span
      data-slot="tag"
      class={cn(tagVariants({ variant: local.variant, size: local.size }), local.class)}
      {...rest}
    />
  );
}

import { splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * The base position of the library: flow with step from the scale of retreats.
 *
 * The steps are deliberately large (0/4/8/12/16/24px) - steps rather than “in the eye“:
 * All vertical rhythms of pages are collected from `gap="sm|md|lg"`, to
 * The sections of the different pages did not depart.
 */
export const stackVariants = cva("flex", {
  variants: {
    direction: {
      vertical: "flex-col",
      horizontal: "flex-row",
    },
    gap: {
      none: "gap-0",
      xs: "gap-1",
      sm: "gap-2",
      md: "gap-3",
      lg: "gap-4",
      xl: "gap-6",
    },
    align: {
      start: "items-start",
      center: "items-center",
      end: "items-end",
      stretch: "items-stretch",
      baseline: "items-baseline",
    },
    justify: {
      start: "justify-start",
      center: "justify-center",
      end: "justify-end",
      between: "justify-between",
    },
    wrap: {
      true: "flex-wrap",
      false: "flex-nowrap",
    },
  },
  defaultVariants: {
    direction: "vertical",
    gap: "md",
    align: "stretch",
    justify: "start",
    wrap: false,
  },
});

export type StackProps = ComponentProps<"div"> &
  VariantProps<typeof stackVariants> & {
    /** The log-axle steps are also in operation in RTL. */
    class?: string;
  };

/**
 * Element flow: default vertical, horizontal through
 * `direction="horizontal"`.
 *
 * @example
 * ```tsx
 * <Stack gap="lg">
 *   <PageHeader title="Components" />
 *   <Stack direction="horizontal" gap="sm" align="center">
 *     <Button>New</Button>
 *     <Button variant="ghost">Filter</Button>
 *   </Stack>
 * </Stack>
 * ```
 */
export function Stack(props: StackProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "direction",
    "gap",
    "align",
    "justify",
    "wrap",
  ]);

  return (
    <div
      data-slot="stack"
      class={cn(
        stackVariants({
          direction: local.direction,
          gap: local.gap,
          align: local.align,
          justify: local.justify,
          wrap: local.wrap,
        }),
        local.class,
      )}
      {...rest}
    />
  );
}

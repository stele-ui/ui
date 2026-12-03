import { splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Page container: `width: 100%`, `max-width: 1440px`,
 * `margin-inline: auto`, `padding-inline: 10px`.
 *
 * The values of the Tailwind scale are not arbitrary pixels: `px-2.5` —
 * That’s exactly 10px, `max-w-3xl` - Exactly 768px
 * `max-w-page` (1440px from current) `--container-page`): no default scale, and 1440 requirement
 * design, so we’re asking for a token from the leed `--container-page` (see report).
 */
export const containerVariants = cva("mx-auto w-full px-2.5", {
  variants: {
    size: {
      /** 768px is a column for text and forms. */
      narrow: "max-w-3xl",
      /** 1440px is the working width of Stele UI pages. */
      default: "max-w-page",
      /** 100% over the full width of the window (dashboards, tables). */
      wide: "max-w-full",
    },
  },
  defaultVariants: {
    size: "default",
  },
});

export type ContainerProps = ComponentProps<"div"> & VariantProps<typeof containerVariants>;

/**
 * Horizontal container page: centralizes contents and holds fields
 * 10px to the sides on any width of the window.
 *
 * @example
 * ```tsx
 * <Container size="narrow">
 *   <PageHeader title="Components" />
 * </Container>
 * ```
 */
export function Container(props: ContainerProps) {
  const [local, rest] = splitProps(props, ["class", "size"]);

  return (
    <div
      data-slot="container"
      class={cn(containerVariants({ size: local.size }), local.class)}
      {...rest}
    />
  );
}

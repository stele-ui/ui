import { For, Show, splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * The plug is the only signal for “there will be content“,
 * So she’s going to lose her temper `prefers-reduced-motion`: Statistical block reads
 * It’s more peaceful than a blinking one.
 */
export const skeletonVariants = cva("", {
  variants: {
    variant: {
      /** A triangle to the image, graph, media: the height is set by the consumer. */
      block: "h-4 w-full rounded-xs bg-muted animate-pulse motion-reduce:animate-none",
      /** Line: root is a column of lines, each one exactly in line 14/20px. */
      text: "flex w-full flex-col",
      /** A circle under the avatar. */
      circle: "size-10 shrink-0 rounded-full bg-muted animate-pulse motion-reduce:animate-none",
    },
  },
  defaultVariants: {
    variant: "block",
  },
});

/**
 * Line of text — a row-high `text-sm` (14px/20px) with strip
 * The lane below the line: between the adjacent strips, there is a clearance,
 * So the paragraph is read as a paragraph, not as a full rectangle.
 */
const LINE_CLASS = "flex h-5 w-full items-center";
const BAR_CLASS = "h-3 w-full rounded-xs bg-muted animate-pulse motion-reduce:animate-none";

export type SkeletonProps = ComponentProps<"div"> &
  VariantProps<typeof skeletonVariants> & {
    class?: string;
    /** How many lines to draw in the version `text`The last line is shorter — so silhouette is like a paragraph. */
    lines?: number;
  };

/**
 * Skelton: Shows the structure of content while it’s loaded.
 *
 * Metrique is more important than jewelry: `text` takes exactly 20px
 * The number of lines is the same as the line of 14px/20px
 * and its plugs match up to the height, and at the moment the data is set up the screw
 * For the same reason, the column doesn’t have a `gap`: The light does not give way,
 * And the difference between the line and the stripe.
 *
 * Marked `aria-hidden="true"` Total — A Screen Reader of Noise
 * No need for the plugs, he’ll get the content ready and `aria-busy` A container.
 *
 * @example
 * ```tsx
 * <div class="flex items-center gap-3">
 *   <Skeleton variant="circle" />
 *   <Skeleton variant="text" lines={3} class="flex-1" />
 * </div>
 * ```
 */
export function Skeleton(props: SkeletonProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "lines"]);

  // Multi-structurality only makes sense in the text: the circle and block are single.
  const lines = () => (local.variant === "text" ? Math.max(1, Math.trunc(local.lines ?? 1)) : 1);

  return (
    <Show
      when={local.variant === "text"}
      fallback={
        <div
          data-slot="skeleton"
          aria-hidden="true"
          class={cn(skeletonVariants({ variant: local.variant }), local.class)}
          {...rest}
        />
      }
    >
      <div
        data-slot="skeleton"
        aria-hidden="true"
        class={cn(skeletonVariants({ variant: "text" }), local.class)}
        {...rest}
      >
        <For each={Array.from({ length: lines() }, (_, index) => index)}>
          {(index) => (
            <div
              data-slot="skeleton-line"
              class={cn(LINE_CLASS, lines() > 1 && index === lines() - 1 && "w-2/3")}
            >
              <span data-slot="skeleton-bar" class={BAR_CLASS} />
            </div>
          )}
        </For>
      </div>
    </Show>
  );
}

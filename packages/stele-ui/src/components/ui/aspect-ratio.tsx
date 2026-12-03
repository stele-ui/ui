import { splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * The proxies are set by options, not by online `aspect-ratio`: So the value
 * Lives in one place, goes to `class` and re-defined from the outside.
 * `photo` — 4/3, `wide` — 21/9, `portrait` — 3/4.
 */
export const aspectRatioVariants = cva("block w-full overflow-hidden", {
  variants: {
    ratio: {
      video: "aspect-video",
      square: "aspect-square",
      photo: "aspect-4/3",
      wide: "aspect-21/9",
      portrait: "aspect-3/4",
    },
  },
  defaultVariants: {
    ratio: "video",
  },
});

export type AspectRatioProps = ComponentProps<"div"> &
  VariantProps<typeof aspectRatioVariants> & {
    /** The radio is cut at will: the predator usually has it, the picture doesn’t. */
    rounded?: boolean;
  };

/**
 * It holds the proportions of the contents: cover, veal, video, plug avatars.
 *
 * @example
 * ```tsx
 * <AspectRatio ratio="video" class="rounded-md border border-border">
 *   <img src="/cover.png" alt="Release cover" />
 * </AspectRatio>
 * ```
 */
export function AspectRatio(props: AspectRatioProps) {
  const [local, rest] = splitProps(props, ["class", "ratio", "rounded"]);

  return (
    <div
      data-slot="aspect-ratio"
      class={cn(
        aspectRatioVariants({ ratio: local.ratio }),
        local.rounded && "rounded-md",
        local.class,
      )}
      {...rest}
    />
  );
}

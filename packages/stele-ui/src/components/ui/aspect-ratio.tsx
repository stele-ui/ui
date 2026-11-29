import { splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Пропорции задаются вариантами, а не инлайновым `aspect-ratio`: так значение
 * живёт в одном месте, попадает в `class` и переопределяется снаружи.
 * `photo` — 4/3, `wide` — 21/9, `portrait` — 3/4.
 */
export const aspectRatioVariants = cva("block w-full overflow-hidden", {
  variants: {
    ratio: {
      video: "aspect-video",
      square: "aspect-square",
      photo: "aspect-[4/3]",
      wide: "aspect-[21/9]",
      portrait: "aspect-[3/4]",
    },
  },
  defaultVariants: {
    ratio: "video",
  },
});

export type AspectRatioProps = ComponentProps<"div"> &
  VariantProps<typeof aspectRatioVariants> & {
    /** Радиус срезается по желанию: у превью он обычно есть, у картинки — нет. */
    rounded?: boolean;
  };

/**
 * Держит пропорции содержимого: обложки, превью, видео, аватары-заглушки.
 *
 * @example
 * ```tsx
 * <AspectRatio ratio="video" class="rounded-md border border-border">
 *   <img src="/cover.png" alt="Обложка релиза" />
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

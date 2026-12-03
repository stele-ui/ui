import { createSignal, onCleanup, onMount, splitProps, Show, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * The spinner area with its own sculbar 6px is like in `theme.css`,
 * But on the currents: `border-hover` Peace be upon you, `muted-foreground` On the lookout.
 * The shadow at the edge is the clue “there is more here“ not the decor: it appears
 * only when the contents are really not placed.
 */
export const scrollAreaViewportVariants = cva("size-full overscroll-contain", {
  variants: {
    orientation: {
      vertical: "overflow-y-auto overflow-x-hidden",
      horizontal: "overflow-x-auto overflow-y-hidden",
      both: "overflow-auto",
    },
  },
  defaultVariants: {
    orientation: "vertical",
  },
});

export type ScrollAreaProps = ComponentProps<"div"> &
  VariantProps<typeof scrollAreaViewportVariants> & {
    /** The available name of the spinable area is that it is focused on the keyboard. */
    label?: string;
    /** Shadow tip from the woods. */
    fade?: boolean;
    /** Inner performance classes are like height limits. */
    viewportClass?: string;
  };

/**
 * The area to be rotated is defined from the keyboard (i.e(`role="region"` +
 * `aria-label`), The shooters, PageUp/PageDown and Space are therefore operating without mice.
 *
 * The shadow is considered to be of real size and not of a rolling fact: and
 * `ResizeObserver`, and the processor `scroll` Recalculate, therefore
 * The clue comes and when the container narrows down and when the contents
 * If you have nothing to do, there are no shadows.
 *
 * @example
 * ```tsx
 * <ScrollArea label="List of components" class="h-64">
 *   <ItemGroup>…</ItemGroup>
 * </ScrollArea>
 * ```
 */
export function ScrollArea(props: ScrollAreaProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "orientation",
    "label",
    "fade",
    "viewportClass",
    "children",
  ]);

  const [atTop, setAtTop] = createSignal(true);
  const [atBottom, setAtBottom] = createSignal(true);
  const [overflowsY, setOverflowsY] = createSignal(false);

  const [atLeft, setAtLeft] = createSignal(true);
  const [atRight, setAtRight] = createSignal(true);
  const [overflowsX, setOverflowsX] = createSignal(false);

  let viewport: HTMLDivElement | undefined;

  const sync = () => {
    if (!viewport) return;

    const { scrollTop, clientHeight, scrollHeight, scrollLeft, clientWidth, scrollWidth } = viewport;

    // 1px tolerance: the browser gives fractional dimensions and “even to the edge“ sometimes
    // is a tenth of the pixel.
    setOverflowsY(scrollHeight - clientHeight > 1);
    setAtTop(scrollTop <= 1);
    setAtBottom(scrollTop + clientHeight >= scrollHeight - 1);

    setOverflowsX(scrollWidth - clientWidth > 1);
    setAtLeft(scrollLeft <= 1);
    setAtRight(scrollLeft + clientWidth >= scrollWidth - 1);
  };

  onMount(() => {
    // The first sync is after the setup, and before it is scrollHight is still zero.
    sync();
    if (!viewport) return;

    // Container could have been given a later size (shirts, hydration, width change)
    // The contents are therefore to be brought from dynamic imports of demo
    // we listen to both the dimensions of the view and the corrections in it, not just `scroll`.
    const resize = new ResizeObserver(sync);
    resize.observe(viewport);

    const mutations = new MutationObserver(sync);
    mutations.observe(viewport, { childList: true, subtree: true, characterData: true });

    onCleanup(() => {
      resize.disconnect();
      mutations.disconnect();
    });
  });

  const fadeEnabled = () => local.fade ?? true;
  const trackVertical = () => (local.orientation ?? "vertical") !== "horizontal";
  const trackHorizontal = () => local.orientation === "horizontal" || local.orientation === "both";

  return (
    <div
      data-slot="scroll-area"
      class={cn("relative overflow-hidden", local.class)}
      {...rest}
    >
      <Show when={trackVertical() && fadeEnabled() && overflowsY() && !atTop()}>
        <div
          data-slot="scroll-area-fade-start"
          data-orientation="vertical"
          aria-hidden="true"
          class="pointer-events-none absolute inset-x-0 top-0 z-10 h-scroll-fade w-full bg-linear-to-b from-(--scroll-fade-color) to-transparent"
        />
      </Show>

      <Show when={trackHorizontal() && fadeEnabled() && overflowsX() && !atLeft()}>
        <div
          data-slot="scroll-area-fade-start"
          data-orientation="horizontal"
          aria-hidden="true"
          class="pointer-events-none absolute inset-y-0 inset-s-0 z-10 h-full w-scroll-fade bg-linear-to-r from-(--scroll-fade-color) to-transparent"
        />
      </Show>

      <div
        data-slot="scroll-area-viewport"
        ref={viewport}
        role="region"
        aria-label={local.label ?? "Rolling area"}
        tabindex={0}
        onScroll={sync}
        class={cn(
          scrollAreaViewportVariants({ orientation: local.orientation }),
          // The Scrillbar 6px on the currents is the same rhythm as in the base layer.
          "[&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar]:w-1.5",
          "[&::-webkit-scrollbar-track]:bg-transparent",
          "[&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border-hover",
          "[&::-webkit-scrollbar-thumb:hover]:bg-muted-foreground",
          local.viewportClass,
        )}
      >
        {local.children}
      </div>

      <Show when={trackVertical() && fadeEnabled() && overflowsY() && !atBottom()}>
        <div
          data-slot="scroll-area-fade-end"
          data-orientation="vertical"
          aria-hidden="true"
          class="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-scroll-fade w-full bg-linear-to-t from-(--scroll-fade-color) to-transparent"
        />
      </Show>

      <Show when={trackHorizontal() && fadeEnabled() && overflowsX() && !atRight()}>
        <div
          data-slot="scroll-area-fade-end"
          data-orientation="horizontal"
          aria-hidden="true"
          class="pointer-events-none absolute inset-y-0 inset-e-0 z-10 h-full w-scroll-fade bg-linear-to-l from-(--scroll-fade-color) to-transparent"
        />
      </Show>
    </div>
  );
}

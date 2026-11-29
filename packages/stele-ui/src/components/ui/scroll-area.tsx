import { createSignal, onMount, splitProps, Show, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Область прокрутки с собственным скроллбаром 6px — как в `theme.css`,
 * но на токенах: `border-hover` в покое, `muted-foreground` на наведении.
 * Тень у края — подсказка «здесь есть ещё», а не декор: она появляется
 * только когда прокрутка действительно возможна.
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
    /** Доступное имя прокручиваемой области: она фокусируема с клавиатуры. */
    label?: string;
    /** Тень-подсказка у краёв. */
    fade?: boolean;
    /** Классы для внутреннего viewport — например, ограничение высоты. */
    viewportClass?: string;
  };

/**
 * Прокручиваемая область. Фокусируется с клавиатуры (`role="region"` +
 * `aria-label`), поэтому стрелки, PageUp/PageDown и Space работают без мыши.
 *
 * @example
 * ```tsx
 * <ScrollArea label="Список компонентов" class="h-64">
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

  const [atStart, setAtStart] = createSignal(true);
  const [atEnd, setAtEnd] = createSignal(false);

  let viewport: HTMLDivElement | undefined;

  const sync = () => {
    if (!viewport) return;
    const vertical = local.orientation !== "horizontal";
    const position = vertical ? viewport.scrollTop : viewport.scrollLeft;
    const size = vertical ? viewport.clientHeight : viewport.clientWidth;
    const total = vertical ? viewport.scrollHeight : viewport.scrollWidth;

    setAtStart(position <= 1);
    setAtEnd(position + size >= total - 1);
  };

  // Первая синхронизация — после раскладки: до неё scrollHeight ещё нулевой.
  onMount(sync);

  const fadeEnabled = () => local.fade ?? true;

  return (
    <div
      data-slot="scroll-area"
      class={cn("relative overflow-hidden", local.class)}
      {...rest}
    >
      <Show when={fadeEnabled() && !atStart()}>
        <div
          data-slot="scroll-area-fade-start"
          aria-hidden="true"
          class="pointer-events-none absolute inset-x-0 top-0 z-10 h-6 bg-linear-to-b from-background to-transparent"
        />
      </Show>

      <div
        data-slot="scroll-area-viewport"
        ref={viewport}
        role="region"
        aria-label={local.label ?? "Прокручиваемая область"}
        tabindex={0}
        onScroll={sync}
        class={cn(
          scrollAreaViewportVariants({ orientation: local.orientation }),
          // Скроллбар 6px на токенах — тот же ритм, что в базовом слое.
          "[&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar]:w-1.5",
          "[&::-webkit-scrollbar-track]:bg-transparent",
          "[&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border-hover",
          "[&::-webkit-scrollbar-thumb:hover]:bg-muted-foreground",
          local.viewportClass,
        )}
      >
        {local.children}
      </div>

      <Show when={fadeEnabled() && !atEnd()}>
        <div
          data-slot="scroll-area-fade-end"
          aria-hidden="true"
          class="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-6 bg-linear-to-t from-background to-transparent"
        />
      </Show>
    </div>
  );
}

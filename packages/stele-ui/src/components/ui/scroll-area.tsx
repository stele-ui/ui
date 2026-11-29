import { createMemo, createSignal, onCleanup, onMount, splitProps, Show, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Область прокрутки с собственным скроллбаром 6px — как в `theme.css`,
 * но на токенах: `border-hover` в покое, `muted-foreground` на наведении.
 * Тень у края — подсказка «здесь есть ещё», а не декор: она появляется
 * только когда содержимое действительно не помещается.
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
 * Тень считается от реальных размеров, а не от факта прокрутки: и
 * `ResizeObserver`, и обработчик `scroll` пересчитывают состояние, поэтому
 * подсказка появляется и когда контейнер сузился, и когда содержимое
 * доехало до края. Если прокручивать нечего, теней нет вовсе.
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
  const [atEnd, setAtEnd] = createSignal(true);
  const [overflows, setOverflows] = createSignal(false);

  let viewport: HTMLDivElement | undefined;

  const sync = () => {
    if (!viewport) return;

    const vertical = local.orientation !== "horizontal";
    const position = vertical ? viewport.scrollTop : viewport.scrollLeft;
    const size = vertical ? viewport.clientHeight : viewport.clientWidth;
    const total = vertical ? viewport.scrollHeight : viewport.scrollWidth;

    // 1px допуска: браузер отдаёт дробные размеры, и «ровно в край» иногда
    // отличается на десятую долю пикселя.
    setOverflows(total - size > 1);
    setAtStart(position <= 1);
    setAtEnd(position + size >= total - 1);
  };

  onMount(() => {
    // Первая синхронизация — после раскладки: до неё scrollHeight ещё нулевой.
    sync();
    if (!viewport) return;

    // Контейнер мог получить размер позже (шрифты, гидрация, смена ширины
    // окна), а содержимое — доехать из динамического импорта демо. Поэтому
    // слушаем и размеры viewport, и правки в нём, а не только `scroll`.
    const resize = new ResizeObserver(sync);
    resize.observe(viewport);

    const mutations = new MutationObserver(sync);
    mutations.observe(viewport, { childList: true, subtree: true, characterData: true });

    onCleanup(() => {
      resize.disconnect();
      mutations.disconnect();
    });
  });

  const fadeEnabled = () => (local.fade ?? true) && overflows();
  const horizontal = createMemo(() => local.orientation === "horizontal");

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
          class={cn(
            "pointer-events-none absolute z-10",
            horizontal()
              ? "inset-y-0 start-0 h-full w-scroll-fade bg-linear-to-r from-(--scroll-fade-color) to-transparent"
              : "inset-x-0 top-0 h-scroll-fade w-full bg-linear-to-b from-(--scroll-fade-color) to-transparent",
          )}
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
          class={cn(
            "pointer-events-none absolute z-10",
            horizontal()
              ? "inset-y-0 end-0 h-full w-scroll-fade bg-linear-to-l from-(--scroll-fade-color) to-transparent"
              : "inset-x-0 bottom-0 h-scroll-fade w-full bg-linear-to-t from-(--scroll-fade-color) to-transparent",
          )}
        />
      </Show>
    </div>
  );
}

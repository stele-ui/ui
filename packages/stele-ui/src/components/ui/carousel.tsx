import {
  For,
  Show,
  createContext,
  createEffect,
  createSignal,
  onCleanup,
  splitProps,
  useContext,
  type Accessor,
  type ComponentProps,
  type JSX,
} from "solid-js";
import createEmblaCarousel from "embla-carousel-solid";
import { ChevronLeft, ChevronRight } from "lucide-solid";
import { cn } from "../../lib/cn";

/** Опции Embla: тип выводим из сигнатуры адаптера, чтобы не тянуть пакет embla напрямую. */
export type CarouselOptions = NonNullable<Parameters<typeof createEmblaCarousel>[0]> extends Accessor<
  infer Options
>
  ? Options
  : never;

type CarouselContextValue = {
  setViewport: (element: HTMLElement) => void;
  canScrollPrev: Accessor<boolean>;
  canScrollNext: Accessor<boolean>;
  selectedIndex: Accessor<number>;
  slides: Accessor<HTMLElement[]>;
  registerSlide: (element: HTMLElement) => void;
  scrollPrev: () => void;
  scrollNext: () => void;
  scrollTo: (index: number) => void;
};

const CarouselContext = createContext<CarouselContextValue>();

export type CarouselProps = Omit<ComponentProps<"div">, "class" | "children" | "onKeyDown"> & {
  /** Опции Embla: `loop`, `align`, `slidesToScroll` и остальные. */
  opts?: CarouselOptions;
  /** Доступное имя карусели. */
  label?: string;
  class?: string;
  children?: JSX.Element;
};

const CONTROL_CLASS = [
  "inline-flex size-icon-btn shrink-0 items-center justify-center rounded-md",
  "border border-border bg-card text-foreground",
  "transition-colors duration-base ease-out hover:bg-tag",
  "disabled:pointer-events-none disabled:opacity-50",
].join(" ");

/**
 * Карусель на `embla-carousel-solid`: свайп, стрелки, точки.
 *
 * Разметка следует паттерну WAI-ARIA Carousel: корень — `region` с
 * `aria-roledescription="carousel"`, слайды — `group` с
 * `aria-roledescription="slide"` и подписью «N из M». Стрелки `←`/`→` работают,
 * когда фокус внутри карусели.
 */
export function Carousel(props: CarouselProps) {
  const [local, rest] = splitProps(props, ["class", "opts", "label", "children"]);
  const [setViewport, emblaApi] = createEmblaCarousel(() => local.opts ?? {});
  const [slides, setSlides] = createSignal<HTMLElement[]>([]);
  const [canScrollPrev, setCanScrollPrev] = createSignal(false);
  const [canScrollNext, setCanScrollNext] = createSignal(false);
  const [selectedIndex, setSelectedIndex] = createSignal(0);

  createEffect(() => {
    const api = emblaApi();
    if (!api) return;

    const sync = () => {
      setCanScrollPrev(api.canScrollPrev());
      setCanScrollNext(api.canScrollNext());
      setSelectedIndex(api.selectedScrollSnap());
    };

    sync();
    api.on("select", sync);
    api.on("reInit", sync);
    onCleanup(() => {
      api.off("select", sync);
      api.off("reInit", sync);
    });
  });

  /** Слайды регистрируются сами: индекс и общее число нужны для `aria-label`. */
  const registerSlide = (element: HTMLElement) => {
    setSlides((previous) => [...previous, element]);
    onCleanup(() => setSlides((previous) => previous.filter((item) => item !== element)));
  };

  const scrollPrev = () => emblaApi()?.scrollPrev();
  const scrollNext = () => emblaApi()?.scrollNext();
  const scrollTo = (index: number) => emblaApi()?.scrollTo(index);

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollPrev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollNext();
    }
  };

  return (
    <CarouselContext.Provider
      value={{
        setViewport,
        canScrollPrev,
        canScrollNext,
        selectedIndex,
        slides,
        registerSlide,
        scrollPrev,
        scrollNext,
        scrollTo,
      }}
    >
      <div
        data-slot="carousel"
        role="region"
        aria-roledescription="carousel"
        aria-label={local.label ?? "Карусель"}
        class={cn("relative", local.class)}
        onKeyDown={handleKeyDown}
        {...rest}
      >
        {local.children}
      </div>
    </CarouselContext.Provider>
  );
}

/** Область просмотра: обрезает ленту слайдов и служит опорой для Embla. */
export function CarouselContent(props: ComponentProps<"div">) {
  const context = useContext(CarouselContext);
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <div
      ref={(element) => context?.setViewport(element)}
      data-slot="carousel-content"
      class={cn("overflow-hidden", local.class)}
      {...rest}
    >
      <div data-slot="carousel-track" class="flex -ml-4">
        {local.children}
      </div>
    </div>
  );
}

/** Слайд: `role="group"` и подпись «N из M» для скринридера. */
export function CarouselItem(props: ComponentProps<"div">) {
  const context = useContext(CarouselContext);
  const [local, rest] = splitProps(props, ["class", "children"]);
  const [element, setElement] = createSignal<HTMLElement>();

  const index = () => {
    const node = element();
    if (!node || !context) return 0;
    return context.slides().indexOf(node) + 1;
  };
  const total = () => context?.slides().length ?? 0;

  return (
    <div
      ref={(node) => {
        setElement(node);
        context?.registerSlide(node);
      }}
      data-slot="carousel-item"
      role="group"
      aria-roledescription="slide"
      aria-label={`${index()} из ${total()}`}
      class={cn("min-w-0 shrink-0 grow-0 basis-full pl-4", local.class)}
      {...rest}
    >
      {local.children}
    </div>
  );
}

/** Точки-переключатели. Кликабельная площадь — 24px, точка — 8px. */
export function CarouselDots(props: ComponentProps<"div">) {
  const context = useContext(CarouselContext);
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="carousel-dots"
      class={cn("flex items-center justify-center", local.class)}
      {...rest}
    >
      <For each={Array.from({ length: context?.slides().length ?? 0 })}>
        {(_, index) => (
          <button
            type="button"
            data-slot="carousel-dot"
            aria-label={`Слайд ${index() + 1}`}
            aria-current={context?.selectedIndex() === index() ? "true" : undefined}
            class="inline-flex size-icon-btn items-center justify-center"
            onClick={() => context?.scrollTo(index())}
          >
            <span
              class={cn(
                "size-2 rounded-full border border-border transition-colors duration-base ease-out",
                context?.selectedIndex() === index() ? "bg-foreground" : "bg-transparent",
              )}
            />
          </button>
        )}
      </For>
    </div>
  );
}

export type CarouselButtonProps = Omit<ComponentProps<"button">, "aria-label"> & {
  /** Доступное имя кнопки. */
  label?: string;
  class?: string;
};

/**
 * Стрелка «назад». На краю ленты кнопка недоступна, но остаётся на месте.
 *
 * Стоит за пределами области просмотра (`-left-12`), как в shadcn: слайд
 * выровнен по левому краю и при `left-3` стрелка накрывала бы начало строки.
 * Карусели нужен запас по ширине — не меньше 48px с каждой стороны.
 */
export function CarouselPrevious(props: CarouselButtonProps) {
  const context = useContext(CarouselContext);
  const [local, rest] = splitProps(props, ["class", "label"]);

  return (
    <button
      type="button"
      data-slot="carousel-previous"
      aria-label={local.label ?? "Предыдущий слайд"}
      disabled={!context?.canScrollPrev()}
      class={cn(CONTROL_CLASS, "absolute top-1/2 -left-12 z-10 -translate-y-1/2", local.class)}
      onClick={() => context?.scrollPrev()}
      {...rest}
    >
      <ChevronLeft class="size-4" aria-hidden="true" />
    </button>
  );
}

/** Стрелка «вперёд». */
export function CarouselNext(props: CarouselButtonProps) {
  const context = useContext(CarouselContext);
  const [local, rest] = splitProps(props, ["class", "label"]);

  return (
    <button
      type="button"
      data-slot="carousel-next"
      aria-label={local.label ?? "Следующий слайд"}
      disabled={!context?.canScrollNext()}
      class={cn(CONTROL_CLASS, "absolute top-1/2 -right-12 z-10 -translate-y-1/2", local.class)}
      onClick={() => context?.scrollNext()}
      {...rest}
    >
      <ChevronRight class="size-4" aria-hidden="true" />
    </button>
  );
}

/** Показывает содержимое только тем, кто пользуется скринридером. */
export function CarouselStatus(props: ComponentProps<"p">) {
  const context = useContext(CarouselContext);
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <p
      aria-live="polite"
      data-slot="carousel-status"
      class={cn("sr-only", local.class)}
      {...rest}
    >
      <Show when={context?.slides().length}>
        {(total) => `Слайд ${(context?.selectedIndex() ?? 0) + 1} из ${total()}`}
      </Show>
    </p>
  );
}

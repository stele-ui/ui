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

/** Embla Options: Type is removed from the adapter signature to avoid pulling the embla package directly. */
export type CarouselOptions = NonNullable<Parameters<typeof createEmblaCarousel>[0]> extends Accessor<
  infer Options
>
  ? Options
  : never;

export type CarouselOrientation = "horizontal" | "vertical";

type CarouselContextValue = {
  setViewport: (element: HTMLElement) => void;
  orientation: Accessor<CarouselOrientation>;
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
  /** Embla Options: `loop`, `align`, `slidesToScroll` And the others. */
  opts?: CarouselOptions;
  /** Rolling axis: horizontal or vertical. */
  orientation?: CarouselOrientation;
  /** The name of the carousel is available. */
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
 * Carousel at `embla-carousel-solid`: Swipe, arrows, dots.
 *
 * Marked by WAI-ARIA Carousel: root — `region` c
 * `aria-roledescription="carousel"`, slides - `group` c
 * `aria-roledescription="slide"` and signed “N from M“ `←`/`→` They’re working,
 * I’m not sure if it’s a trick inside the carousel.
 */
export function Carousel(props: CarouselProps) {
  const [local, rest] = splitProps(props, ["class", "opts", "orientation", "label", "children"]);
  const orientation = (): CarouselOrientation => local.orientation ?? "horizontal";
  const [setViewport, emblaApi] = createEmblaCarousel(() => ({
    ...local.opts,
    axis: orientation() === "vertical" ? "y" : "x",
  }));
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

  /** Slides are recorded by themselves: index and total number required for `aria-label`. */
  const registerSlide = (element: HTMLElement) => {
    setSlides((previous) => [...previous, element]);
    onCleanup(() => setSlides((previous) => previous.filter((item) => item !== element)));
  };

  const scrollPrev = () => emblaApi()?.scrollPrev();
  const scrollNext = () => emblaApi()?.scrollNext();
  const scrollTo = (index: number) => emblaApi()?.scrollTo(index);

  const handleKeyDown = (event: KeyboardEvent) => {
    const prevKey = orientation() === "vertical" ? "ArrowUp" : "ArrowLeft";
    const nextKey = orientation() === "vertical" ? "ArrowDown" : "ArrowRight";
    if (event.key === prevKey) {
      event.preventDefault();
      scrollPrev();
    } else if (event.key === nextKey) {
      event.preventDefault();
      scrollNext();
    }
  };

  return (
    <CarouselContext.Provider
      value={{
        setViewport,
        orientation,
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
        data-orientation={orientation()}
        role="region"
        aria-roledescription="carousel"
        aria-label={local.label ?? "Carousel"}
        class={cn("relative", local.class)}
        onKeyDown={handleKeyDown}
        {...rest}
      >
        {local.children}
      </div>
    </CarouselContext.Provider>
  );
}

export type CarouselContentProps = ComponentProps<"div"> & { class?: string };
export type CarouselItemProps = ComponentProps<"div"> & { class?: string };
export type CarouselDotsProps = ComponentProps<"div"> & { class?: string };
export type CarouselStatusProps = ComponentProps<"p"> & { class?: string };

/** View area: Cuts slide ribbon and serves as a support for Embla. */
export function CarouselContent(props: CarouselContentProps) {
  const context = useContext(CarouselContext);
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <div
      ref={(element) => context?.setViewport(element)}
      data-slot="carousel-content"
      class={cn("overflow-hidden", local.class)}
      {...rest}
    >
      <div
        data-slot="carousel-track"
        class={cn("flex", context?.orientation() === "vertical" ? "-mt-4 flex-col" : "-ml-4")}
      >
        {local.children}
      </div>
    </div>
  );
}

/** Slide: `role="group"` and the signature of “N from M“ for the screenrider. */
export function CarouselItem(props: CarouselItemProps) {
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
      aria-label={`${index()} of ${total()}`}
      class={cn(
        "min-w-0 shrink-0 grow-0 basis-full",
        context?.orientation() === "vertical" ? "pt-4" : "pl-4",
        local.class,
      )}
      {...rest}
    >
      {local.children}
    </div>
  );
}

/** Switchpoints: The cliché area is 32×32px (size-icon-btn), and the point is 8px. */
export function CarouselDots(props: CarouselDotsProps) {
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
            aria-label={`Slide ${index() + 1}`}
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
  /** The name of the button is available. */
  label?: string;
  class?: string;
};

/**
 * The back arrow is not available on the edge of the tape, but it remains in place.
 *
 * It is outside the viewing area (i.e(`-left-12`), as in Shadcn: slide
 * leveled to the left and at `left-3` The shooter would have covered the beginning of the line.
 * The carousel needs a reserve of at least 48px on each side.
 */
export function CarouselPrevious(props: CarouselButtonProps) {
  const context = useContext(CarouselContext);
  const [local, rest] = splitProps(props, ["class", "label"]);

  return (
    <button
      type="button"
      data-slot="carousel-previous"
      aria-label={local.label ?? "Previous slide"}
      disabled={!context?.canScrollPrev()}
      class={cn(
        CONTROL_CLASS,
        "absolute z-10",
        context?.orientation() === "vertical"
          ? "-top-12 left-1/2 -translate-x-1/2 rotate-90"
          : "top-1/2 -left-12 -translate-y-1/2",
        local.class,
      )}
      onClick={() => context?.scrollPrev()}
      {...rest}
    >
      <ChevronLeft class="size-4" aria-hidden="true" />
    </button>
  );
}

/** The forward arrow. */
export function CarouselNext(props: CarouselButtonProps) {
  const context = useContext(CarouselContext);
  const [local, rest] = splitProps(props, ["class", "label"]);

  return (
    <button
      type="button"
      data-slot="carousel-next"
      aria-label={local.label ?? "Next slide"}
      disabled={!context?.canScrollNext()}
      class={cn(
        CONTROL_CLASS,
        "absolute z-10",
        context?.orientation() === "vertical"
          ? "-bottom-12 left-1/2 -translate-x-1/2 rotate-90"
          : "top-1/2 -right-12 -translate-y-1/2",
        local.class,
      )}
      onClick={() => context?.scrollNext()}
      {...rest}
    >
      <ChevronRight class="size-4" aria-hidden="true" />
    </button>
  );
}

/** Shows the contents only to those who use the screenr. */
export function CarouselStatus(props: CarouselStatusProps) {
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
        {(total) => `Slide ${(context?.selectedIndex() ?? 0) + 1} from ${total()}`}
      </Show>
    </p>
  );
}

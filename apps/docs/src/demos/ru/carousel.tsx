import { For } from "solid-js";
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@stele-ui/ui";

const SLIDES = [
  { title: "Монохром", text: "Иерархия строится ступенями серого, а не цветом." },
  { title: "Hairline", text: "Границы 1px разделяют, но не кричат." },
  { title: "14px", text: "Минимальный кегль кита — и в интерфейсе, и в доке." },
];

export default function CarouselDemo() {
  return (
    <Carousel
      label="Принципы Stele UI"
      class="mx-auto w-full max-w-md"
      opts={{ align: "start", loop: true }}
    >
      <CarouselContent>
        <For each={SLIDES}>
          {(slide) => (
            <CarouselItem>
              <article class="mr-4 flex h-40 flex-col justify-center gap-2 rounded-md border border-border bg-card p-6">
                <h3 class="text-sm font-bold tracking-[0.02em]">{slide.title}</h3>
                <p class="text-sm text-muted-foreground">{slide.text}</p>
              </article>
            </CarouselItem>
          )}
        </For>
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
      <CarouselDots class="mt-4" />
    </Carousel>
  );
}

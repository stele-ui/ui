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
  { title: "Monochrome", text: "Hierarchy is built by the gray steps, not by color." },
  { title: "Hairline", text: "The 1px lines are split, but they don’t scream." },
  { title: "14px", text: "The minimum library is both in the interface and in the dock." },
];

export default function CarouselDemo() {
  return (
    <Carousel
      label="Stele UI Principles"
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

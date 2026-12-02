import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "./carousel";

// jsdom не знает IntersectionObserver, а Embla обращается к нему при инициализации.
if (!("IntersectionObserver" in globalThis)) {
  class IntersectionObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }
  globalThis.IntersectionObserver = IntersectionObserverStub as unknown as typeof IntersectionObserver;
}

function renderCarousel() {
  return render(() => (
    <Carousel label="Галерея компонентов">
      <CarouselContent>
        <CarouselItem>Первый</CarouselItem>
        <CarouselItem>Второй</CarouselItem>
        <CarouselItem>Третий</CarouselItem>
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
      <CarouselDots />
    </Carousel>
  ));
}

describe("Carousel", () => {
  it("объявляет себя каруселью с доступным именем", () => {
    const { container } = renderCarousel();

    const region = screen.getByRole("region", { name: "Галерея компонентов" });
    expect(region).toHaveAttribute("data-slot", "carousel");
    expect(region).toHaveAttribute("aria-roledescription", "carousel");
    expect(container.querySelector("[data-slot=carousel-content]")).not.toBeNull();
  });

  it("подписывает слайды «N из M»", () => {
    const { container } = renderCarousel();

    const slides = container.querySelectorAll("[data-slot=carousel-item]");
    expect(slides).toHaveLength(3);
    expect(screen.getByRole("group", { name: "1 из 3" })).toHaveAttribute(
      "aria-roledescription",
      "slide",
    );
    expect(screen.getByRole("group", { name: "3 из 3" })).toHaveTextContent("Третий");
  });

  it("даёт стрелки и точки переключения", () => {
    renderCarousel();

    expect(screen.getByRole("button", { name: "Предыдущий слайд" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Следующий слайд" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /^Слайд \d$/ })).toHaveLength(3);
    expect(screen.getByRole("button", { name: "Слайд 1" })).toHaveAttribute(
      "aria-current",
      "true",
    );

    // Клик по стрелке не должен ломать разметку, даже если Embla не смогла
    // сдвинуться в jsdom без размеров.
    fireEvent.click(screen.getByRole("button", { name: "Следующий слайд" }));
    expect(screen.getByRole("region")).toBeInTheDocument();
  });

  it("принимает класс снаружи и произвольные атрибуты", () => {
    const { container } = render(() => (
      <Carousel class="custom" data-testid="carousel" label="Слайды" />
    ));

    expect(container.querySelector("[data-slot=carousel]")?.className).toContain("custom");
    expect(screen.getByTestId("carousel")).toHaveAttribute("aria-label", "Слайды");
  });

  it("поддерживает вертикальную ориентацию", () => {
    const { container } = render(() => (
      <Carousel orientation="vertical" label="Вертикальная лента">
        <CarouselContent>
          <CarouselItem>Слайд А</CarouselItem>
          <CarouselItem>Слайд Б</CarouselItem>
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    ));

    const root = screen.getByRole("region", { name: "Вертикальная лента" });
    expect(root).toHaveAttribute("data-orientation", "vertical");

    const track = container.querySelector("[data-slot=carousel-track]");
    expect(track?.className).toContain("flex-col");
    expect(track?.className).toContain("-mt-4");

    const item = container.querySelector("[data-slot=carousel-item]");
    expect(item?.className).toContain("pt-4");

    const prev = container.querySelector("[data-slot=carousel-previous]");
    const next = container.querySelector("[data-slot=carousel-next]");
    expect(prev?.className).toContain("-top-12");
    expect(prev?.className).toContain("rotate-90");
    expect(next?.className).toContain("-bottom-12");
    expect(next?.className).toContain("rotate-90");

    fireEvent.keyDown(root, { key: "ArrowDown" });
    fireEvent.keyDown(root, { key: "ArrowUp" });
    expect(root).toBeInTheDocument();
  });
});

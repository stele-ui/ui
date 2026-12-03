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

// jsdom doesn’t know IntersectionObserver, and Embla calls on it when it initializes.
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
    <Carousel label="Component gallery">
      <CarouselContent>
        <CarouselItem>First</CarouselItem>
        <CarouselItem>Second</CarouselItem>
        <CarouselItem>Third</CarouselItem>
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
      <CarouselDots />
    </Carousel>
  ));
}

describe("Carousel", () => {
  it("Declares himself a carousel with an accessible name", () => {
    const { container } = renderCarousel();

    const region = screen.getByRole("region", { name: "Component gallery" });
    expect(region).toHaveAttribute("data-slot", "carousel");
    expect(region).toHaveAttribute("aria-roledescription", "carousel");
    expect(container.querySelector("[data-slot=carousel-content]")).not.toBeNull();
  });

  it("Signed “N from M“ slides", () => {
    const { container } = renderCarousel();

    const slides = container.querySelectorAll("[data-slot=carousel-item]");
    expect(slides).toHaveLength(3);
    expect(screen.getByRole("group", { name: "1 of 3" })).toHaveAttribute(
      "aria-roledescription",
      "slide",
    );
    expect(screen.getByRole("group", { name: "3 of 3" })).toHaveTextContent("Third");
  });

  it("gives arrows and switch points", () => {
    renderCarousel();

    expect(screen.getByRole("button", { name: "Previous slide" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next slide" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /Slide \d$/ })).toHaveLength(3);
    expect(screen.getByRole("button", { name: "Slide 1" })).toHaveAttribute(
      "aria-current",
      "true",
    );

    // The click on the arrow shouldn’t break the mark, even if Embla couldn’t
    // Move to jsdom without dimensions.
    fireEvent.click(screen.getByRole("button", { name: "Next slide" }));
    expect(screen.getByRole("region")).toBeInTheDocument();
  });

  it("takes class from the outside and arbitrary attributes", () => {
    const { container } = render(() => (
      <Carousel class="custom" data-testid="carousel" label="Slides" />
    ));

    expect(container.querySelector("[data-slot=carousel]")?.className).toContain("custom");
    expect(screen.getByTestId("carousel")).toHaveAttribute("aria-label", "Slides");
  });

  it("Supports vertical orientation", () => {
    const { container } = render(() => (
      <Carousel orientation="vertical" label="Vertical tape">
        <CarouselContent>
          <CarouselItem>Slide A</CarouselItem>
          <CarouselItem>Slide B</CarouselItem>
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    ));

    const root = screen.getByRole("region", { name: "Vertical tape" });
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

import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Skeleton } from "./skeleton";

describe("Skeleton", () => {
  it("скрыт от скринридеров и пульсирует", () => {
    const { container } = render(() => <Skeleton />);

    const skeleton = container.querySelector("[data-slot=skeleton]");
    expect(skeleton).toHaveAttribute("aria-hidden", "true");
    expect(skeleton?.className).toContain("bg-muted");
    expect(skeleton?.className).toContain("animate-pulse");
    expect(skeleton?.className).toContain("motion-reduce:animate-none");
  });

  it("рисует несколько строк текста, последняя короче", () => {
    const { container } = render(() => <Skeleton variant="text" lines={3} />);

    const lines = container.querySelectorAll("[data-slot=skeleton-line]");
    expect(lines).toHaveLength(3);
    expect(lines[0]?.className).toContain("w-full");
    expect(lines[2]?.className).toContain("w-2/3");
  });

  it("рисует круг под аватар", () => {
    const { container } = render(() => <Skeleton variant="circle" />);

    const skeleton = container.querySelector("[data-slot=skeleton]");
    expect(skeleton?.className).toContain("rounded-full");
    expect(skeleton?.className).toContain("size-10");
  });

  it("переопределяется классом снаружи и пробрасывает атрибуты", () => {
    const { container } = render(() => <Skeleton class="custom-skeleton" data-testid="skeleton" />);

    const skeleton = screen.getByTestId("skeleton");
    expect(skeleton.className).toContain("custom-skeleton");
    expect(container.querySelector("[data-slot=skeleton]")).toBe(skeleton);
  });
});

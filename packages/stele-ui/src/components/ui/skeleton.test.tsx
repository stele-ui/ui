import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Skeleton } from "./skeleton";

describe("Skeleton", () => {
  it("Hidden from the screen readers and pulsating", () => {
    const { container } = render(() => <Skeleton />);

    const skeleton = container.querySelector("[data-slot=skeleton]");
    expect(skeleton).toHaveAttribute("aria-hidden", "true");
    expect(skeleton?.className).toContain("bg-muted");
    expect(skeleton?.className).toContain("animate-pulse");
    expect(skeleton?.className).toContain("motion-reduce:animate-none");
  });

  it("Draws several lines of text, the last is shorter, and the root is transparent", () => {
    const { container } = render(() => <Skeleton variant="text" lines={3} />);

    const root = container.querySelector("[data-slot=skeleton]");
    expect(root?.className).not.toContain("bg-muted");
    expect(root?.className).not.toContain("animate-pulse");

    const lines = container.querySelectorAll("[data-slot=skeleton-line]");
    expect(lines).toHaveLength(3);
    expect(lines[0]?.className).toContain("w-full");
    expect(lines[0]?.className).not.toContain("w-2/3");
    expect(lines[1]?.className).not.toContain("w-2/3");
    expect(lines[2]?.className).toContain("w-2/3");
  });

  it("Sticks the text line up to the 14px/20px line - the wrestle does not jump", () => {
    const { container } = render(() => <Skeleton variant="text" lines={3} />);

    const lines = [...container.querySelectorAll("[data-slot=skeleton-line]")];
    // h-5 = 20px: The string takes exactly as much `text-sm`, and column
    // The line does not add any retreats between them.
    expect(lines).toHaveLength(3);
    for (const line of lines) expect(line.className).toContain("h-5");
    expect(container.querySelector("[data-slot=skeleton]")?.className).not.toContain("gap-");

    const bar = container.querySelector("[data-slot=skeleton-bar]");
    expect(bar?.className).toContain("h-3");
    expect(bar?.className).toContain("bg-muted");
    expect(bar?.className).toContain("animate-pulse");
  });

  it("One line of text — the same slot in height and width", () => {
    const { container } = render(() => <Skeleton variant="text" />);

    const root = container.querySelector("[data-slot=skeleton]");
    expect(root?.className).not.toContain("bg-muted");

    const lines = container.querySelectorAll("[data-slot=skeleton-line]");
    expect(lines).toHaveLength(1);
    expect(lines[0]?.className).toContain("w-full");
    expect(lines[0]?.className).not.toContain("w-2/3");

    const bar = container.querySelector("[data-slot=skeleton-bar]");
    expect(bar?.className).toContain("bg-muted");
  });

  it("Draws a circle under the avatar", () => {
    const { container } = render(() => <Skeleton variant="circle" />);

    const skeleton = container.querySelector("[data-slot=skeleton]");
    expect(skeleton?.className).toContain("rounded-full");
    expect(skeleton?.className).toContain("size-10");
  });

  it("Redefined by the class outside and dropped attributes", () => {
    const { container } = render(() => <Skeleton class="custom-skeleton" data-testid="skeleton" />);

    const skeleton = screen.getByTestId("skeleton");
    expect(skeleton.className).toContain("custom-skeleton");
    expect(container.querySelector("[data-slot=skeleton]")).toBe(skeleton);
  });
});

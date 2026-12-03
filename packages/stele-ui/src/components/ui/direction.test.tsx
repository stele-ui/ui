import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { DirectionProvider, useDirection } from "./direction";

/** The customer of context: shows what direction the components saw. */
function DirectionProbe() {
  const dir = useDirection();
  return <span data-testid="probe">{dir()}</span>;
}

describe("DirectionProvider", () => {
  it("Puts dir on the root and gives it through context", () => {
    render(() => (
      <DirectionProvider dir="rtl">
        <DirectionProbe />
      </DirectionProvider>
    ));

    const root = document.querySelector('[data-slot="direction"]');
    expect(root).toHaveAttribute("dir", "rtl");
    expect(screen.getByTestId("probe")).toHaveTextContent("rtl");
  });

  it("default works from left to right", () => {
    render(() => (
      <DirectionProvider>
        <DirectionProbe />
      </DirectionProvider>
    ));

    expect(document.querySelector('[data-slot="direction"]')).toHaveAttribute("dir", "ltr");
    expect(screen.getByTestId("probe")).toHaveTextContent("ltr");
  });

  it("outside the provider returns ltr, not falls", () => {
    render(() => <DirectionProbe />);
    expect(screen.getByTestId("probe")).toHaveTextContent("ltr");
  });

  it("Doesn’t create his own boxes in the setup and takes the outer class", () => {
    render(() => <DirectionProvider dir="rtl" class="custom" data-testid="direction" />);

    const root = screen.getByTestId("direction");
    expect(root.className).toContain("contents");
    expect(root.className).toContain("custom");
  });
});

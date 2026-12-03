import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { ScrollArea } from "./scroll-area";

describe("ScrollArea", () => {
  it("Re-engineer the focus area of the scroll with an accessible name", () => {
    render(() => (
      <ScrollArea label="List of components">
        <p>Button</p>
      </ScrollArea>
    ));

    const region = screen.getByRole("region", { name: "List of components" });
    expect(region).toHaveAttribute("data-slot", "scroll-area-viewport");
    expect(region).toHaveAttribute("tabindex", "0");
    expect(screen.getByText("Button")).toBeInTheDocument();
  });

  it("includes rolling on the required axle", () => {
    render(() => (
      <>
        <ScrollArea data-testid="vertical" />
        <ScrollArea orientation="horizontal" data-testid="horizontal" />
        <ScrollArea orientation="both" data-testid="both" />
      </>
    ));

    const viewport = (id: string) =>
      screen.getByTestId(id).querySelector('[data-slot="scroll-area-viewport"]')!;

    expect(viewport("vertical").className).toContain("overflow-y-auto");
    expect(viewport("horizontal").className).toContain("overflow-x-auto");
    expect(viewport("both").className).toContain("overflow-auto");
  });

  it("Shows a shadow clue only when there’s a place to spin", () => {
    render(() => (
      <ScrollArea label="Lent">
        <p>Line</p>
      </ScrollArea>
    ));

    const viewport = screen.getByRole("region", { name: "Lent" });
    Object.defineProperty(viewport, "scrollHeight", { value: 400, configurable: true });
    Object.defineProperty(viewport, "clientHeight", { value: 100, configurable: true });

    viewport.scrollTop = 150;
    fireEvent.scroll(viewport);

    expect(document.querySelector('[data-slot="scroll-area-fade-start"]')).not.toBeNull();
    expect(document.querySelector('[data-slot="scroll-area-fade-end"]')).not.toBeNull();

    viewport.scrollTop = 300;
    fireEvent.scroll(viewport);

    expect(document.querySelector('[data-slot="scroll-area-fade-end"]')).toBeNull();
  });

  it("Disables the clues of the missing fade", () => {
    render(() => <ScrollArea fade={false} label="No clues" />);

    expect(document.querySelector('[data-slot="scroll-area-fade-start"]')).toBeNull();
    expect(document.querySelector('[data-slot="scroll-area-fade-end"]')).toBeNull();
  });

  it("in orientation mode=both tracks both vertical and horizontal overcrowding", () => {
    render(() => (
      <ScrollArea orientation="both" label="Table">
        <div>Cells</div>
      </ScrollArea>
    ));

    const viewport = screen.getByRole("region", { name: "Table" });
    Object.defineProperty(viewport, "scrollHeight", { value: 400, configurable: true });
    Object.defineProperty(viewport, "clientHeight", { value: 100, configurable: true });
    Object.defineProperty(viewport, "scrollWidth", { value: 500, configurable: true });
    Object.defineProperty(viewport, "clientWidth", { value: 150, configurable: true });

    viewport.scrollTop = 100;
    viewport.scrollLeft = 80;
    fireEvent.scroll(viewport);

    expect(
      document.querySelector('[data-slot="scroll-area-fade-start"][data-orientation="vertical"]'),
    ).not.toBeNull();
    expect(
      document.querySelector('[data-slot="scroll-area-fade-end"][data-orientation="vertical"]'),
    ).not.toBeNull();
    expect(
      document.querySelector('[data-slot="scroll-area-fade-start"][data-orientation="horizontal"]'),
    ).not.toBeNull();
    expect(
      document.querySelector('[data-slot="scroll-area-fade-end"][data-orientation="horizontal"]'),
    ).not.toBeNull();

    // Roll horizontally to the right edge: vertical remains, right horizontal disappears
    viewport.scrollLeft = 350;
    fireEvent.scroll(viewport);

    expect(
      document.querySelector('[data-slot="scroll-area-fade-end"][data-orientation="vertical"]'),
    ).not.toBeNull();
    expect(
      document.querySelector('[data-slot="scroll-area-fade-end"][data-orientation="horizontal"]'),
    ).toBeNull();
  });

  it("allows the class to be re-defined from the outside and throws out attributes", () => {
    render(() => <ScrollArea class="custom" data-testid="scroll" aria-label="Newscast" />);

    const root = screen.getByTestId("scroll");
    expect(root.className).toContain("custom");
    expect(root).toHaveAttribute("aria-label", "Newscast");
    expect(root).toHaveAttribute("data-slot", "scroll-area");
  });
});

import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "./sheet";

describe("Sheet", () => {
  it("renders the panel to the right with an accessible name", async () => {
    render(() => (
      <Sheet defaultOpen>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Filters</SheetTitle>
            <SheetDescription>Selection of status and mark tasks.</SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>
    ));

    const sheet = await screen.findByRole("dialog", { name: "Filters" });

    expect(sheet).toHaveAttribute("data-slot", "sheet-content");
    expect(sheet).toHaveAttribute("data-side", "right");
    expect(sheet).toHaveAttribute("aria-modal", "true");
    expect(sheet.className).toContain("shadow-overlay");
    expect(sheet.className).toContain("transition-transform");
    expect(sheet.className).toContain("starting:translate-x-full");
    expect(sheet).toHaveAccessibleDescription("Selection of status and mark tasks.");
  });

  it("Switches the side of exit", async () => {
    render(() => (
      <Sheet defaultOpen>
        <SheetContent side="left">
          <SheetTitle>Left</SheetTitle>
        </SheetContent>
      </Sheet>
    ));

    const sheet = await screen.findByRole("dialog", { name: "Left" });
    expect(sheet).toHaveAttribute("data-side", "left");
    expect(sheet.className).toContain("left-0");
    expect(sheet.className).toContain("starting:-translate-x-full");
  });

  it.each([
    ["right", "half", "md:w-1/2"],
    ["bottom", "wide", "md:h-[80dvh]"],
  ] as const)("===Axis and dimension===The axis and side size for the side %s", async (side, size, dimension) => {
    render(() => (
      <Sheet defaultOpen>
        <SheetContent side={side} size={size}>
          <SheetTitle>Panel Size</SheetTitle>
        </SheetContent>
      </Sheet>
    ));

    const sheet = await screen.findByRole("dialog", { name: "Panel Size" });
    expect(sheet).toHaveAttribute("data-size", size);
    expect(sheet.className).toContain(dimension);
  });

  it("Opens with a trigger and closes with a button", async () => {
    render(() => (
      <Sheet>
        <SheetTrigger>Open Panel</SheetTrigger>
        <SheetContent side="bottom">
          <SheetTitle>Panel</SheetTitle>
        </SheetContent>
      </Sheet>
    ));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Open Panel" }));
    await screen.findByRole("dialog", { name: "Panel" });

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("He closes with his button in the basement", async () => {
    render(() => (
      <Sheet defaultOpen>
        <SheetContent>
          <SheetTitle>Basement</SheetTitle>
          <SheetClose>Done</SheetClose>
        </SheetContent>
      </Sheet>
    ));

    await screen.findByRole("dialog", { name: "Basement" });
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("Closes on Escape", async () => {
    render(() => (
      <Sheet defaultOpen>
        <SheetContent>
          <SheetTitle>Escape</SheetTitle>
        </SheetContent>
      </Sheet>
    ));

    await screen.findByRole("dialog", { name: "Escape" });
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("Can unplug the cross", async () => {
    render(() => (
      <Sheet defaultOpen>
        <SheetContent showCloseButton={false}>
          <SheetTitle>Without the cross</SheetTitle>
        </SheetContent>
      </Sheet>
    ));

    await screen.findByRole("dialog", { name: "Without the cross" });
    expect(screen.queryByRole("button", { name: "Close" })).not.toBeInTheDocument();
  });

  it("allows the class to be re-defined and drops attributes", async () => {
    render(() => (
      <Sheet defaultOpen>
        <SheetContent class="w-96 custom-sheet" data-testid="sheet">
          <SheetTitle>Classes</SheetTitle>
        </SheetContent>
      </Sheet>
    ));

    const sheet = await screen.findByTestId("sheet");
    expect(sheet.className).toContain("custom-sheet");
    expect(sheet.className).toContain("w-96");
  });
});

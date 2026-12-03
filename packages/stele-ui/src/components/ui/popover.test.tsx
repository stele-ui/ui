import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "./popover";

/** Kobalte hangs the listener pointdown on the document via SetTimeout(0). */
const nextTick = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("Popover", () => {
  it("Opens the trigger and closes the Escape", async () => {
    render(() => (
      <Popover>
        <PopoverTrigger>Settings</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Type of table</PopoverTitle>
          <PopoverDescription>The density of the lines and the visible columns.</PopoverDescription>
        </PopoverContent>
      </Popover>
    ));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    const trigger = screen.getByRole("button", { name: "Settings" });
    fireEvent.click(trigger);

    const content = await screen.findByRole("dialog", { name: "Type of table" });
    expect(content).toHaveAttribute("data-slot", "popover-content");
    expect(content.className).toContain("shadow-popover");
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("Closes with his button and clicks past", async () => {
    render(() => (
      <div>
        <Popover defaultOpen>
          <PopoverTrigger>Open</PopoverTrigger>
          <PopoverContent>
            <PopoverTitle>Panel</PopoverTitle>
            <PopoverClose>Done</PopoverClose>
          </PopoverContent>
        </Popover>
        <button type="button">Outside</button>
      </div>
    ));

    await screen.findByRole("dialog", { name: "Panel" });
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("Closes by click by external element", async () => {
    render(() => (
      <div>
        <Popover defaultOpen>
          <PopoverTrigger>Open</PopoverTrigger>
          <PopoverContent>
            <PopoverTitle>External click</PopoverTitle>
          </PopoverContent>
        </Popover>
        <button type="button">Outside</button>
      </div>
    ));

    await screen.findByRole("dialog", { name: "External click" });
    await nextTick();

    fireEvent.pointerDown(screen.getByRole("button", { name: "Outside" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("allows the class to be re-defined and drops attributes", async () => {
    render(() => (
      <Popover defaultOpen>
        <PopoverContent class="custom-popover" data-testid="popover">
          <PopoverTitle>Classes</PopoverTitle>
        </PopoverContent>
      </Popover>
    ));

    const content = await screen.findByTestId("popover");
    expect(content.className).toContain("custom-popover");
    expect(content.className).toContain("duration-fast");
  });

  it("Collects the hat from the title and description", async () => {
    render(() => (
      <Popover defaultOpen>
        <PopoverContent>
          <PopoverHeader data-testid="header">
            <PopoverTitle>Type of table</PopoverTitle>
            <PopoverDescription>The density of the lines and the visible columns.</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
    ));

    const header = await screen.findByTestId("header");
    expect(header).toHaveAttribute("data-slot", "popover-header");
    expect(header.className).toContain("flex-col");
    // The panel’s available name still comes from the title inside the hat.
    expect(await screen.findByRole("dialog", { name: "Type of table" })).toBeInTheDocument();
  });

  it("♪ ♪ ♪ ♪ Aria-label ♪='Close' for PopoverClose without text", async () => {
    render(() => (
      <Popover defaultOpen>
        <PopoverContent>
          <PopoverTitle>No text</PopoverTitle>
          <PopoverClose />
        </PopoverContent>
      </Popover>
    ));

    await screen.findByRole("dialog", { name: "No text" });
    const closeBtn = screen.getByRole("button", { name: "Close" });
    expect(closeBtn).toHaveAttribute("data-slot", "popover-close");
    expect(closeBtn).toHaveAttribute("aria-label", "Close");
  });
});

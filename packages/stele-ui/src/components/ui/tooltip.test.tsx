import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

describe("Tooltip", () => {
  it("shows a clue by focus and links it to a trigger", async () => {
    render(() => (
      <Tooltip openDelay={0}>
        <TooltipTrigger aria-label="Save">S</TooltipTrigger>
        <TooltipContent>Save)</TooltipContent>
      </Tooltip>
    ));

    const trigger = screen.getByRole("button", { name: "Save" });
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    fireEvent.focus(trigger);

    const tooltip = await screen.findByRole("tooltip");
    expect(tooltip).toHaveAttribute("data-slot", "tooltip-content");
    expect(tooltip).toHaveTextContent("Save)");
    expect(tooltip.className).toContain("shadow-popover");
    await waitFor(() =>
      expect(trigger.getAttribute("aria-describedby")).toBe(tooltip.getAttribute("id")),
    );
  });

  it("is shown by orientation and hidden by the departure of the cruising system", async () => {
    render(() => (
      <Tooltip openDelay={0} closeDelay={0}>
        <TooltipTrigger>Print</TooltipTrigger>
        <TooltipContent>Send to Print</TooltipContent>
      </Tooltip>
    ));

    const trigger = screen.getByRole("button", { name: "Print" });
    fireEvent.pointerEnter(trigger);
    await screen.findByRole("tooltip");

    fireEvent.pointerLeave(trigger);
    await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument());
  });

  it("Doesn’t interrupt the focus: the trigger remains active", async () => {
    render(() => (
      <Tooltip openDelay={0}>
        <TooltipTrigger>Focus</TooltipTrigger>
        <TooltipContent>A clue</TooltipContent>
      </Tooltip>
    ));

    const trigger = screen.getByRole("button", { name: "Focus" });
    trigger.focus();
    await screen.findByRole("tooltip");

    expect(document.activeElement).toBe(trigger);
  });

  it("Closes on Escape without taking the trick", async () => {
    render(() => (
      <Tooltip openDelay={0}>
        <TooltipTrigger>Escape</TooltipTrigger>
        <TooltipContent>Hide</TooltipContent>
      </Tooltip>
    ));

    const trigger = screen.getByRole("button", { name: "Escape" });
    trigger.focus();
    await screen.findByRole("tooltip");

    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument());
    expect(document.activeElement).toBe(trigger);
  });

  it("allows the class to be re-defined and drops attributes", async () => {
    render(() => (
      <Tooltip openDelay={0}>
        <TooltipTrigger data-testid="trigger">Trigger</TooltipTrigger>
        <TooltipContent class="custom-tooltip" data-testid="tooltip">
          A clue
        </TooltipContent>
      </Tooltip>
    ));

    fireEvent.focus(screen.getByTestId("trigger"));

    const tooltip = await screen.findByTestId("tooltip");
    expect(tooltip.className).toContain("custom-tooltip");
    expect(tooltip.className).toContain("rounded-md");
  });
});

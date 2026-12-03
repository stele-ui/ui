import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Stack } from "./stack";

describe("Stack", () => {
  it("default collection of vertical flow", () => {
    render(() => (
      <Stack data-testid="stack">
        <span>First</span>
        <span>Second</span>
      </Stack>
    ));

    const stack = screen.getByTestId("stack");
    expect(stack).toHaveAttribute("data-slot", "stack");
    expect(stack.className).toContain("flex-col");
    expect(stack.className).toContain("gap-3");
    expect(screen.getByText("Second")).toBeInTheDocument();
  });

  it("Turns the flow and changes the step through the props", () => {
    render(() => (
      <Stack
        direction="horizontal"
        gap="lg"
        align="center"
        justify="between"
        wrap
        data-testid="stack"
      />
    ));

    const stack = screen.getByTestId("stack");
    expect(stack.className).toContain("flex-row");
    expect(stack.className).toContain("gap-4");
    expect(stack.className).toContain("items-center");
    expect(stack.className).toContain("justify-between");
    expect(stack.className).toContain("flex-wrap");
  });

  it("allows the class to be re-defined from the outside", () => {
    render(() => <Stack class="custom" data-testid="stack" />);
    expect(screen.getByTestId("stack").className).toContain("custom");
  });

  it("Throws away arbitrary attributes", () => {
    render(() => <Stack aria-label="List of actions" data-testid="stack" />);
    expect(screen.getByTestId("stack")).toHaveAttribute("aria-label", "List of actions");
  });
});

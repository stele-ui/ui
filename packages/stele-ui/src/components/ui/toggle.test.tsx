import { createSignal } from "solid-js";
import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { Bold } from "lucide-solid";
import { Toggle } from "./toggle";

describe("Toggle", () => {
  it("Refends the switch button with an accessible name", () => {
    render(() => (
      <Toggle aria-label="Fat">
        <Bold />
      </Toggle>
    ));

    const toggle = screen.getByRole("button", { name: "Fat" });
    expect(toggle).toHaveAttribute("data-slot", "toggle");
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(toggle).toHaveAttribute("data-state", "off");
  });

  it("Switches click and gives a new state", () => {
    const onChange = vi.fn();
    render(() => <Toggle aria-label="Fat" onChange={onChange} />);

    const toggle = screen.getByRole("button", { name: "Fat" });
    fireEvent.click(toggle);

    expect(onChange).toHaveBeenCalledWith(true);
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(toggle).toHaveAttribute("data-state", "on");

    fireEvent.click(toggle);
    expect(onChange).toHaveBeenLastCalledWith(false);
    expect(toggle).toHaveAttribute("data-state", "off");
  });

  it("It works in controlled mode and keeps the data-state in synchronous with pressed", () => {
    const [pressed, setPressed] = createSignal(false);
    const onChange = vi.fn();
    render(() => <Toggle aria-label="Fat" pressed={pressed()} onChange={onChange} />);

    const toggle = screen.getByRole("button", { name: "Fat" });
    expect(toggle).toHaveAttribute("data-state", "off");

    // The click calls onChange, but without updating the signal, the data-state attribute should not be intermingled.
    fireEvent.click(toggle);
    expect(onChange).toHaveBeenCalledWith(true);
    expect(toggle).toHaveAttribute("data-state", "off");

    setPressed(true);
    expect(toggle).toHaveAttribute("data-state", "on");
  });

  it("Applys options and allows classes to be re-defined", () => {
    render(() => (
      <Toggle aria-label="Fat" variant="outline" size="sm" class="custom-class" data-testid="t" />
    ));

    const toggle = screen.getByTestId("t");
    expect(toggle.className).toContain("border-border");
    expect(toggle.className).toContain("h-control-sm");
    expect(toggle.className).toContain("custom-class");
  });

  it("The current is the same as the frame", () => {
    render(() => <Toggle aria-label="Fat" variant="outline" data-testid="t" />);

    // The orientation and state of play divide one step of gray
    // (`--tag-bg` === `--accent`), so the player also has a frame.
    expect(screen.getByTestId("t").className).toContain("data-pressed:border-ring");
  });

  it("The iconic dimension is the same as the normal button", () => {
    render(() => <Toggle aria-label="Fat" size="icon" data-testid="t" />);
    expect(screen.getByTestId("t").className).toContain("size-control-md");
  });

  it("not available in disabled state", () => {
    const onChange = vi.fn();
    render(() => <Toggle aria-label="Fat" disabled onChange={onChange} />);

    const toggle = screen.getByRole("button", { name: "Fat" });
    expect(toggle).toBeDisabled();
    fireEvent.click(toggle);
    expect(onChange).not.toHaveBeenCalled();
  });
});

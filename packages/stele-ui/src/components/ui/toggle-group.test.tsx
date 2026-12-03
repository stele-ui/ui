import { createSignal } from "solid-js";
import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { ToggleGroup, ToggleGroupItem, ToggleGroupSeparator } from "./toggle-group";

describe("ToggleGroup", () => {
  it("renders group with group role and accessible name", () => {
    render(() => (
      <ToggleGroup aria-label="List">
        <ToggleGroupItem value="bold">J</ToggleGroupItem>
        <ToggleGroupItem value="italic">K</ToggleGroupItem>
      </ToggleGroup>
    ));

    const group = screen.getByRole("group", { name: "List" });
    expect(group).toHaveAttribute("data-slot", "toggle-group");
    expect(group).toHaveAttribute("data-orientation", "horizontal");
    expect(screen.getByRole("button", { name: "J" })).toHaveAttribute("data-state", "off");
  });

  it("Switches one paragraph and removes the previous selection", () => {
    const onChange = vi.fn();
    render(() => (
      <ToggleGroup defaultValue="bold" onChange={onChange}>
        <ToggleGroupItem value="bold">J</ToggleGroupItem>
        <ToggleGroupItem value="italic">K</ToggleGroupItem>
      </ToggleGroup>
    ));

    const bold = screen.getByRole("button", { name: "J" });
    const italic = screen.getByRole("button", { name: "K" });
    expect(bold).toHaveAttribute("data-state", "on");

    fireEvent.click(italic);

    expect(onChange).toHaveBeenLastCalledWith("italic");
    expect(italic).toHaveAttribute("data-state", "on");
    expect(italic).toHaveAttribute("aria-pressed", "true");
    expect(bold).toHaveAttribute("data-state", "off");
  });

  it("Supports multiple choices", () => {
    const onChange = vi.fn();
    render(() => (
      <ToggleGroup multiple defaultValue={["bold"]} onChange={onChange}>
        <ToggleGroupItem value="bold">J</ToggleGroupItem>
        <ToggleGroupItem value="italic">K</ToggleGroupItem>
      </ToggleGroup>
    ));

    const bold = screen.getByRole("button", { name: "J" });
    const italic = screen.getByRole("button", { name: "K" });
    expect(bold).toHaveAttribute("data-state", "on");

    fireEvent.click(italic);

    expect(onChange).toHaveBeenLastCalledWith(["bold", "italic"]);
    expect(italic).toHaveAttribute("data-state", "on");
  });

  it("Consists points with common borders", () => {
    render(() => (
      <ToggleGroup aria-label="Equalization" class="custom-class" data-testid="group">
        <ToggleGroupItem value="left">L</ToggleGroupItem>
        <ToggleGroupItem value="center">W</ToggleGroupItem>
      </ToggleGroup>
    ));

    const group = screen.getByTestId("group");
    expect(group.className).toContain("custom-class");
    expect(screen.getByRole("button", { name: "L" }).className).toContain("-ms-px");
  });

  it("Vertically glued points in vertical position", () => {
    render(() => (
      <ToggleGroup aria-label="Equalization" orientation="vertical">
        <ToggleGroupItem value="left">L</ToggleGroupItem>
        <ToggleGroupItem value="right">S</ToggleGroupItem>
      </ToggleGroup>
    ));

    const item = screen.getByRole("button", { name: "S" });
    expect(item.className).toContain("-mt-px");
    expect(item.className).not.toContain("-ml-px");
    expect(item.className).toContain("rounded-t-none");
  });

  it("Deploys the group-axial divider", () => {
    render(() => (
      <ToggleGroup aria-label="Format" orientation="vertical">
        <ToggleGroupItem value="bold">J</ToggleGroupItem>
        <ToggleGroupSeparator />
      </ToggleGroup>
    ));

    const separator = screen.getByRole("separator");
    expect(separator).toHaveAttribute("aria-orientation", "horizontal");
    expect(separator.className).toContain("h-px");
  });

  it("shows the active point with a frame, not just a filler", () => {
    render(() => (
      <ToggleGroup aria-label="List" defaultValue="bold">
        <ToggleGroupItem value="bold">J</ToggleGroupItem>
      </ToggleGroup>
    ));

    // `hover:bg-tag` and `data-pressed:bg-accent` - same step
    // The grey one, so the included item has to be different.
    expect(screen.getByRole("button", { name: "J" }).className).toContain(
      "data-pressed:border-ring",
    );
  });

  it("Draws a divider between blocks", () => {
    render(() => (
      <ToggleGroup aria-label="Format">
        <ToggleGroupItem value="bold">J</ToggleGroupItem>
        <ToggleGroupSeparator />
        <ToggleGroupItem value="code">Code</ToggleGroupItem>
      </ToggleGroup>
    ));

    expect(screen.getByRole("separator")).toHaveAttribute("data-slot", "toggle-group-separator");
  });

  it("block the whole group", () => {
    const onChange = vi.fn();
    render(() => (
      <ToggleGroup aria-label="Format" disabled onChange={onChange}>
        <ToggleGroupItem value="bold">J</ToggleGroupItem>
      </ToggleGroup>
    ));

    const item = screen.getByRole("button", { name: "J" });
    expect(item).toBeDisabled();
    fireEvent.click(item);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("keeps the data-state in synchronous with controlled value", () => {
    const [val, setVal] = createSignal<string | null>("bold");
    const onChange = vi.fn();

    render(() => (
      <ToggleGroup aria-label="List" value={val()} onChange={onChange}>
        <ToggleGroupItem value="bold">J</ToggleGroupItem>
        <ToggleGroupItem value="italic">K</ToggleGroupItem>
      </ToggleGroup>
    ));

    const bold = screen.getByRole("button", { name: "J" });
    const italic = screen.getByRole("button", { name: "K" });
    expect(bold).toHaveAttribute("data-state", "on");
    expect(italic).toHaveAttribute("data-state", "off");

    // Click on "K" No change of signal val() shall change the data-state
    fireEvent.click(italic);
    expect(onChange).toHaveBeenCalledWith("italic");
    expect(bold).toHaveAttribute("data-state", "on");
    expect(italic).toHaveAttribute("data-state", "off");

    setVal("italic");
    expect(bold).toHaveAttribute("data-state", "off");
    expect(italic).toHaveAttribute("data-state", "on");
  });
});

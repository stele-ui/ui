import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible";

describe("Collapsible", () => {
  it("Opens the contents click and links them to the trigger", () => {
    render(() => (
      <Collapsible>
        <CollapsibleTrigger>Details</CollapsibleTrigger>
        <CollapsibleContent>Text hidden</CollapsibleContent>
      </Collapsible>
    ));

    const trigger = screen.getByRole("button", { name: "Details" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    trigger.click();

    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const content = screen.getByText("Text hidden");
    expect(content).toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-controls", content.id);
  });

  it("is disclosed immediately if defaultOpen", () => {
    render(() => (
      <Collapsible defaultOpen>
        <CollapsibleTrigger>Details</CollapsibleTrigger>
        <CollapsibleContent>Open by default</CollapsibleContent>
      </Collapsible>
    ));

    const trigger = screen.getByRole("button", { name: "Details" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    // The content area is a normal div with id: Kobalte only plays
    // The trigger, and the connection is held by a couple of aria-expanded ♪ aria-controls.
    const content = screen.getByText("Open by default");
    expect(content).toHaveAttribute("data-slot", "collapsible-content");
    expect(trigger).toHaveAttribute("aria-controls", content.id);
  });

  it("not disclosed in disabled state", () => {
    render(() => (
      <Collapsible disabled>
        <CollapsibleTrigger>Details</CollapsibleTrigger>
        <CollapsibleContent>Hidden forever</CollapsibleContent>
      </Collapsible>
    ));

    const trigger = screen.getByRole("button", { name: "Details" });
    expect(trigger).toBeDisabled();
    trigger.click();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("allows the class to be re-defined from the outside and throws out attributes", () => {
    render(() => (
      <Collapsible forceMount class="custom" data-testid="root">
        <CollapsibleTrigger class="custom-trigger" data-testid="trigger">
          Details
        </CollapsibleTrigger>
        <CollapsibleContent data-testid="content">Content</CollapsibleContent>
      </Collapsible>
    ));

    expect(screen.getByTestId("root").className).toContain("custom");
    expect(screen.getByTestId("trigger").className).toContain("custom-trigger");
    expect(screen.getByTestId("content").getAttribute("data-slot")).toBe("collapsible-content");
  });
});

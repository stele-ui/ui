import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";

function Demo() {
  return (
    <Tabs defaultValue="props">
      <TabsList variant="pill">
        <TabsTrigger value="props">Props</TabsTrigger>
        <TabsTrigger value="a11y">Accessibility</TabsTrigger>
      </TabsList>
      <TabsContent value="props">Table of props</TabsContent>
      <TabsContent value="a11y">Keyboard and ARIA</TabsContent>
    </Tabs>
  );
}

describe("Tabs", () => {
  it("Re-deletion of tab list and active panel", () => {
    render(() => <Demo />);

    expect(screen.getByRole("tablist")).toHaveAttribute("data-variant", "pill");
    expect(screen.getAllByRole("tab")).toHaveLength(2);
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Table of props");
  });

  it("Notes active tab data-state and aria-selected", () => {
    render(() => <Demo />);

    const active = screen.getByRole("tab", { name: "Props" });
    expect(active).toHaveAttribute("data-state", "active");
    expect(active).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Accessibility" })).toHaveAttribute(
      "data-state",
      "inactive",
    );
  });

  it("connects tab and panel via aria-controls and aria-labelledby", () => {
    render(() => <Demo />);

    const tab = screen.getByRole("tab", { name: "Props" });
    const panel = screen.getByRole("tabpanel");

    expect(tab).toHaveAttribute("aria-controls", panel.id);
    expect(panel).toHaveAttribute("aria-labelledby", tab.id);
  });

  it("Switches the panel click", () => {
    render(() => <Demo />);

    screen.getByRole("tab", { name: "Accessibility" }).click();

    expect(screen.getByRole("tab", { name: "Accessibility" })).toHaveAttribute(
      "data-state",
      "active",
    );
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Keyboard and ARIA");
  });

  it("Switches the arrow tabs from the keyboard", () => {
    render(() => <Demo />);

    const first = screen.getByRole("tab", { name: "Props" });
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowRight" });

    expect(screen.getByRole("tab", { name: "Accessibility" })).toHaveAttribute(
      "data-state",
      "active",
    );
  });

  it("allows the class to be re-defined from the outside and throws out attributes", () => {
    render(() => (
      <Tabs defaultValue="one" class="custom" data-testid="tabs" aria-label="Component sections">
        <TabsList class="custom-list">
          <TabsTrigger value="one">First</TabsTrigger>
        </TabsList>
        <TabsContent value="one" class="custom-content">
          Content
        </TabsContent>
      </Tabs>
    ));

    expect(screen.getByTestId("tabs").className).toContain("custom");
    expect(screen.getByTestId("tabs")).toHaveAttribute("aria-label", "Component sections");
    expect(screen.getByRole("tablist").className).toContain("custom-list");
    expect(screen.getByRole("tabpanel").className).toContain("custom-content");
  });

  it("Supports vertical orientation", () => {
    render(() => (
      <Tabs defaultValue="props" orientation="vertical" data-testid="vertical-tabs">
        <TabsList variant="line">
          <TabsTrigger value="props">Props</TabsTrigger>
          <TabsTrigger value="a11y">Accessibility</TabsTrigger>
        </TabsList>
        <TabsContent value="props">Table of props</TabsContent>
        <TabsContent value="a11y">Keyboard and ARIA</TabsContent>
      </Tabs>
    ));

    const root = screen.getByTestId("vertical-tabs");
    const list = screen.getByRole("tablist");
    const first = screen.getByRole("tab", { name: "Props" });

    expect(root).toHaveAttribute("data-orientation", "vertical");
    expect(root.className).toContain("data-[orientation=vertical]:flex-row");
    expect(list).toHaveAttribute("aria-orientation", "vertical");
    expect(list).toHaveAttribute("data-orientation", "vertical");
    expect(list.className).toContain("data-[orientation=vertical]:flex-col");
    expect(first).toHaveAttribute("data-orientation", "vertical");

    first.focus();
    fireEvent.keyDown(first, { key: "ArrowDown" });
    expect(screen.getByRole("tab", { name: "Accessibility" })).toHaveAttribute(
      "data-state",
      "active",
    );
  });
});

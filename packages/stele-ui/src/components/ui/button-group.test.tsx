import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Button } from "./button";
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "./button-group";

describe("ButtonGroup", () => {
  it("renders the group of buttons and binds them to the boundaries", () => {
    render(() => (
      <ButtonGroup aria-label="Actions">
        <Button>Save</Button>
        <Button>Blackberries</Button>
      </ButtonGroup>
    ));

    const group = screen.getByRole("group", { name: "Actions" });
    expect(group).toHaveAttribute("data-slot", "button-group");
    // 1px seam and radius only for outer edges - rules hang on the edges, not on the edges
    // on the “medium“ buttons: they don’t argue with the radius of the button itself.
    expect(group.className).toContain("[&>*:not(:first-child)]:-ml-px");
    expect(group.className).toContain("[&>*:not(:first-child)]:rounded-l-none");
    expect(group.className).toContain("[&>*:not(:last-child)]:rounded-r-none");
    expect(screen.getAllByRole("button")).toHaveLength(2);
  });

  it("it’s sticking all parts of the group, not just the buttons", () => {
    render(() => (
      <ButtonGroup aria-label="Scale">
        <Button>−</Button>
        <ButtonGroupText>100 %</ButtonGroupText>
        <Button>+</Button>
      </ButtonGroup>
    ));

    const group = screen.getByRole("group", { name: "Scale" });
    // General rule `[&>*…]` it also covers the text plate, otherwise its left
    // The frame would have been placed next to the right frame of the neighbor and the sew would have been 2px.
    expect(group.className).toContain("[&>*:not(:first-child)]:-ml-px");
    expect(screen.getByText("100 %").className).toContain("bg-muted");
  });

  it("Turns vertically", () => {
    render(() => (
      <ButtonGroup aria-label="Actions" orientation="vertical" data-testid="vertical">
        <Button>Up</Button>
        <Button>Down</Button>
      </ButtonGroup>
    ));

    const group = screen.getByTestId("vertical");
    expect(group).toHaveAttribute("data-orientation", "vertical");
    expect(group.className).toContain("-mt-px");
    expect(group.className).toContain("flex-col");
    expect(group.className).not.toContain("-ml-px");
  });

  it("contains a partition and a text cap", () => {
    render(() => (
      <ButtonGroup aria-label="Search">
        <Button>Find</Button>
        <ButtonGroupSeparator />
        <ButtonGroupText>or</ButtonGroupText>
      </ButtonGroup>
    ));

    expect(screen.getByRole("separator")).toHaveAttribute("data-slot", "button-group-separator");
    expect(screen.getByText("or")).toHaveAttribute("data-slot", "button-group-text");
  });

  it("Deploys the group-axial divider", () => {
    const { unmount } = render(() => (
      <ButtonGroup aria-label="Search">
        <Button>Find</Button>
        <ButtonGroupSeparator />
      </ButtonGroup>
    ));
    expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
    unmount();

    render(() => (
      <ButtonGroup aria-label="Search" orientation="vertical">
        <Button>Find</Button>
        <ButtonGroupSeparator />
      </ButtonGroup>
    ));
    const separator = screen.getByRole("separator");
    expect(separator).toHaveAttribute("aria-orientation", "horizontal");
    expect(separator.className).toContain("h-px");
  });

  it("allows you to re-identify classes and throws attributes", () => {
    render(() => (
      <ButtonGroup aria-label="Actions" class="custom-class" data-testid="group">
        <Button>Okay</Button>
      </ButtonGroup>
    ));

    const group = screen.getByTestId("group");
    expect(group.className).toContain("custom-class");
    expect(group).toHaveAttribute("aria-label", "Actions");
  });
});

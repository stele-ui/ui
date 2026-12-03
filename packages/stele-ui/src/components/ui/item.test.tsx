import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemEnd,
  ItemGroup,
  ItemStart,
  ItemTitle,
} from "./item";

describe("Item", () => {
  it("Re-navigate the list line with slots start/content/end", () => {
    render(() => (
      <ItemGroup>
        <Item>
          <ItemStart>01</ItemStart>
          <ItemContent>
            <ItemTitle>Contract</ItemTitle>
            <ItemDescription>Updated today</ItemDescription>
          </ItemContent>
          <ItemEnd>12 KB</ItemEnd>
        </Item>
      </ItemGroup>
    ));

    const item = screen.getByRole("listitem");
    expect(item).toHaveAttribute("data-slot", "item");
    expect(screen.getByText("Contract")).toBeInTheDocument();
    expect(screen.getByText("12 KB")).toBeInTheDocument();
    expect(document.querySelector('[data-slot="item-start"]')).not.toBeNull();
    expect(document.querySelector('[data-slot="item-end"]')).not.toBeNull();
  });

  it("Marks the selected row status", () => {
    render(() => (
      <ItemGroup>
        <Item selected>
          <ItemContent>
            <ItemTitle>Select line</ItemTitle>
          </ItemContent>
        </Item>
      </ItemGroup>
    ));

    const item = screen.getByRole("listitem");
    expect(item).toHaveAttribute("data-state", "selected");
    expect(item.className).toContain("bg-accent");
  });

  it("Disables the line and reports this to the auxiliary technologies", () => {
    render(() => (
      <ItemGroup>
        <Item disabled>
          <ItemContent>
            <ItemTitle>Unaccessible Line</ItemTitle>
          </ItemContent>
        </Item>
      </ItemGroup>
    ));

    const item = screen.getByRole("listitem");
    expect(item).toHaveAttribute("data-disabled");
    expect(item).toHaveAttribute("aria-disabled", "true");
    expect(item.className).toContain("opacity-50");
  });

  it("includes guidance lighting only in interactive lines", () => {
    render(() => (
      <ItemGroup>
        <Item interactive data-testid="interactive" />
        <Item data-testid="static" />
      </ItemGroup>
    ));

    expect(screen.getByTestId("interactive").className).toContain("hover:bg-accent");
    expect(screen.getByTestId("static").className).not.toContain("hover:bg-accent");
  });

  it("allows the class to be re-defined from the outside and throws out attributes", () => {
    render(() => (
      <ItemGroup class="custom-group" aria-label="Project files" data-testid="group">
        <Item class="custom-item" data-testid="item" />
      </ItemGroup>
    ));

    expect(screen.getByTestId("group").className).toContain("custom-group");
    expect(screen.getByTestId("group")).toHaveAttribute("aria-label", "Project files");
    expect(screen.getByTestId("item").className).toContain("custom-item");
  });

  it("equalizes the slot to the title when there is a description", () => {
    render(() => (
      <ItemGroup>
        <Item data-testid="item">
          <ItemStart data-testid="start" />
          <ItemContent>
            <ItemTitle>Contract</ItemTitle>
            <ItemDescription>The rules of reception</ItemDescription>
          </ItemContent>
        </Item>
      </ItemGroup>
    ));

    expect(screen.getByTestId("item").className).toContain("group/item");
    const start = screen.getByTestId("start");
    expect(start.className).toContain("group-has-data-[slot=item-description]/item:self-start");
    expect(start.className).toContain("group-has-data-[slot=item-description]/item:mt-0.5");
  });

  it("Cuts the long value in the end slot, not outslips the line", () => {
    render(() => (
      <ItemGroup>
        <Item>
          <ItemContent>
            <ItemTitle>Tokens</ItemTitle>
          </ItemContent>
          <ItemEnd data-testid="end">
            <span class="mono">12 KB</span>
          </ItemEnd>
        </Item>
      </ItemGroup>
    ));

    const end = screen.getByTestId("end");
    expect(end.className).toContain("min-w-0");
    expect(end.className).not.toContain("shrink-0");
    expect(end.className).toContain("*:truncate");
  });
});

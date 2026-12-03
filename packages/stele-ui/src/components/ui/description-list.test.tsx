import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { DescriptionItem, DescriptionList } from "./description-list";

describe("DescriptionList", () => {
  it("renders “termin × value“ pairs", () => {
    const { container } = render(() => (
      <DescriptionList>
        <DescriptionItem term="Stack">SolidJS 1.9</DescriptionItem>
        <DescriptionItem term="Steeles">Tailwind CSS v4</DescriptionItem>
      </DescriptionList>
    ));

    expect(container.querySelector("[data-slot=description-list]")?.tagName).toBe("DL");
    expect(screen.getByText("Stack").tagName).toBe("DT");
    expect(screen.getByText("SolidJS 1.9").tagName).toBe("DD");
    expect(container.querySelectorAll("[data-slot=description-item]")).toHaveLength(2);
  });

  it("Turns pairs into one column on a mobile", () => {
    const { container } = render(() => (
      <DescriptionList>
        <DescriptionItem term="Licensing">MIT</DescriptionItem>
      </DescriptionList>
    ));

    const row = container.querySelector("[data-slot=description-item]");
    expect(row?.className).toContain("grid");
    expect(row?.className).toContain("md:grid-cols-[minmax(0,12rem)_1fr]");
    expect(row?.className).toContain("border-b");
    expect(row?.className).toContain("border-border");
  });

  it("Shows the symbol when value is not available", () => {
    render(() => (
      <DescriptionList>
        <DescriptionItem term="Updated" />
      </DescriptionList>
    ));

    expect(screen.getByText("—")).toBeInTheDocument();
  });

  it("takes class from the outside and arbitrary attributes on the list and line", () => {
    const { container } = render(() => (
      <DescriptionList class="custom" aria-label="Characteristics">
        <DescriptionItem term="Version" data-testid="row-version" class="item-custom">
          0.1.0
        </DescriptionItem>
      </DescriptionList>
    ));

    const list = container.querySelector("[data-slot=description-list]");
    expect(list?.className).toContain("custom");
    expect(list).toHaveAttribute("aria-label", "Characteristics");

    const item = screen.getByTestId("row-version");
    expect(item).toHaveAttribute("data-slot", "description-item");
    expect(item.className).toContain("item-custom");
  });
});

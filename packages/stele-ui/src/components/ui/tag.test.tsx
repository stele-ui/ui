import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Tag } from "./tag";

describe("Tag", () => {
  it("renders theg port .tag-pill", () => {
    render(() => <Tag>SolidJS</Tag>);

    const tag = screen.getByText("SolidJS");
    expect(tag).toHaveAttribute("data-slot", "tag");
    expect(tag.className).toContain("bg-tag");
    expect(tag.className).toContain("text-tag-foreground");
    expect(tag.className).toContain("rounded-xs");
    expect(tag.className).toContain("font-semibold");
  });

  it("in ghost leaves only the boundary", () => {
    render(() => <Tag variant="ghost">Tailwind</Tag>);

    const tag = screen.getByText("Tailwind");
    expect(tag.className).toContain("border-border");
    expect(tag.className).not.toContain("bg-tag");
  });

  it("takes class from the outside and arbitrary attributes", () => {
    render(() => (
      <Tag class="custom" data-testid="tag" title="Mark">
        SSR
      </Tag>
    ));

    const tag = screen.getByTestId("tag");
    expect(tag.className).toContain("custom");
    expect(tag).toHaveAttribute("title", "Mark");
  });
});

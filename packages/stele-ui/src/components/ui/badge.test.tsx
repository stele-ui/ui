import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Badge } from "./badge";

describe("Badge", () => {
  it("Refends the text of the cap and marks the part through the data-slot", () => {
    render(() => <Badge>Published</Badge>);

    const badge = screen.getByText("Published");
    expect(badge).toHaveAttribute("data-slot", "badge");
    expect(badge.className).toContain("rounded-xs");
  });

  it("Changes option", () => {
    const { unmount } = render(() => <Badge>Blackberries</Badge>);
    expect(screen.getByText("Blackberries").className).toContain("bg-primary");
    unmount();

    render(() => <Badge variant="success">Done</Badge>);
    expect(screen.getByText("Done").className).toContain("text-success");
  });

  it("takes class from the outside and arbitrary attributes", () => {
    render(() => (
      <Badge class="custom" aria-label="Assembly status" data-testid="build-badge">
        Building
      </Badge>
    ));

    const badge = screen.getByTestId("build-badge");
    expect(badge.className).toContain("custom");
    expect(badge).toHaveAttribute("aria-label", "Assembly status");
  });
});

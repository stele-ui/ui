import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Separator } from "./separator";

describe("Separator", () => {
  it("renders the point divider with the role of separator", () => {
    render(() => <Separator data-testid="separator" />);

    const separator = screen.getByRole("separator");
    expect(separator).toBeInTheDocument();
    expect(separator).toHaveAttribute("data-slot", "separator");
    expect(separator.className).toContain("h-px");
  });

  it("Marks the vertical aria-orientation divider", () => {
    render(() => <Separator orientation="vertical" data-testid="separator" />);

    const separator = screen.getByRole("separator");
    expect(separator).toHaveAttribute("aria-orientation", "vertical");
    expect(separator.className).toContain("w-px");
  });

  it("hides the decorative separation from the screen reader", () => {
    render(() => <Separator decorative data-testid="separator" />);

    expect(screen.queryByRole("separator")).not.toBeInTheDocument();
    expect(screen.getByTestId("separator")).toHaveAttribute("role", "none");
  });

  it("allows the class to be re-defined from the outside", () => {
    render(() => <Separator class="custom" data-testid="separator" />);
    expect(screen.getByTestId("separator").className).toContain("custom");
  });

  it("Throws away arbitrary attributes", () => {
    render(() => <Separator aria-label="Block boundary" data-testid="separator" />);
    expect(screen.getByTestId("separator")).toHaveAttribute("aria-label", "Block boundary");
  });
});

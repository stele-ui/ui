import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Spinner } from "./spinner";

describe("Spinner", () => {
  it("Sounds like a download status", () => {
    const { container } = render(() => <Spinner />);

    const spinner = screen.getByRole("status", { name: "Loading" });
    expect(spinner).toHaveAttribute("data-slot", "spinner");
    expect(screen.getByText("Loading")).toHaveClass("sr-only");

    const icon = container.querySelector("[data-slot=spinner-icon]");
    expect(icon).toHaveAttribute("aria-hidden", "true");
    expect(icon?.getAttribute("class")).toContain("animate-spin");
    // The arc is kept in reduced motion but does not rotate.
    expect(icon?.getAttribute("class")).toContain("motion-reduce:animate-none");
  });

  it("changes size and signature", () => {
    const { container } = render(() => <Spinner size="lg" label="Keep the Change" />);

    expect(screen.getByRole("status", { name: "Keep the Change" })).toBeInTheDocument();
    expect(container.querySelector("[data-slot=spinner-icon]")?.getAttribute("class")).toContain(
      "size-6",
    );
  });

  it("Redefined by the class outside and dropped attributes", () => {
    render(() => <Spinner class="custom-spinner" data-testid="spinner" />);

    const spinner = screen.getByTestId("spinner");
    expect(spinner.className).toContain("custom-spinner");
    expect(spinner).toHaveAttribute("aria-label", "Loading");
  });
});

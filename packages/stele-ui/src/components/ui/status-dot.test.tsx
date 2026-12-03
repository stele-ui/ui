import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { StatusDot } from "./status-dot";

describe("StatusDot", () => {
  it("is text-based in an accessible name", () => {
    const { container } = render(() => <StatusDot status="online" showLabel />);

    const dot = screen.getByRole("img", { name: "Online" });
    expect(dot).toHaveAttribute("data-slot", "status-dot");
    expect(container.querySelector("[data-slot=status-dot-core]")?.className).toContain("bg-success");
    expect(container.querySelector("[data-slot=status-dot-label]")).toHaveTextContent("Online");
  });

  it("Translates status into its color and signature", () => {
    const { container } = render(() => <StatusDot status="busy" showLabel />);

    expect(screen.getByRole("img", { name: "Busy" })).toBeInTheDocument();
    expect(container.querySelector("[data-slot=status-dot-core]")?.className).toContain(
      "bg-destructive",
    );
  });

  it("Paints pulse only on request and extinguishes it at reduce", () => {
    const { container } = render(() => <StatusDot pulse />);

    const pulse = container.querySelector("[data-slot=status-dot-pulse]");
    expect(pulse?.className).toContain("animate-ping");
    expect(pulse?.className).toContain("motion-reduce:hidden");
  });

  it("No pulse without pulse", () => {
    const { container } = render(() => <StatusDot />);

    expect(container.querySelector("[data-slot=status-dot-pulse]")).toBeNull();
  });

  it("changes size, signature and re-defined by the class outside", () => {
    const { container } = render(() => (
      <StatusDot size="lg" label="Recording" class="custom-dot" data-testid="dot" />
    ));

    const dot = screen.getByTestId("dot");
    expect(dot.className).toContain("custom-dot");
    expect(dot).toHaveAttribute("aria-label", "Recording");
    expect(container.querySelector("[data-slot=status-dot-core]")?.className).toContain("size-3");
  });
});

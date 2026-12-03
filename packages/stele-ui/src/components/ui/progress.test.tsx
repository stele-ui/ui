import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Progress } from "./progress";

describe("Progress", () => {
  it("gives values via ARIA and reads by signature", () => {
    const { container } = render(() => <Progress value={42} label="File upload" showValue />);

    const progress = screen.getByRole("progressbar", { name: "File upload" });
    expect(progress).toHaveAttribute("aria-valuenow", "42");
    expect(progress).toHaveAttribute("aria-valuemin", "0");
    expect(progress).toHaveAttribute("aria-valuemax", "100");
    expect(progress).toHaveAttribute("aria-valuetext", "42% complete");
    expect(screen.getByText("42%")).toHaveAttribute("data-slot", "progress-value");

    const track = container.querySelector("[data-slot=progress-track]");
    expect(track?.className).toContain("bg-muted");
    expect(track?.className).toContain("h-1");

    const fill = container.querySelector("[data-slot=progress-fill]");
    expect(fill?.className).toContain("bg-foreground");
    expect(fill?.className).toContain("w-(--kb-progress-fill-width)");
  });

  it("the percentage in its range", () => {
    render(() => <Progress value={5} min={0} max={10} label="Steps" showValue />);

    const progress = screen.getByRole("progressbar", { name: "Steps" });
    expect(progress).toHaveAttribute("aria-valuemax", "10");
    expect(progress).toHaveAttribute("aria-valuetext", "50% complete");
  });

  it("without signature holds the percentage to the right edge", () => {
    const { container } = render(() => <Progress value={10} showValue />);

    const header = container.querySelector("[data-slot=progress-header]");
    expect(header?.className).toContain("justify-end");
    expect(screen.getByText("10%")).toHaveAttribute("data-slot", "progress-value");
  });

  it("Undeterminated does not display aria-valuenow and pulsates", () => {
    const { container } = render(() => <Progress indeterminate label="Looking for an update" />);

    const progress = screen.getByRole("progressbar", { name: "Looking for an update" });
    expect(progress).not.toHaveAttribute("aria-valuenow");
    expect(progress).toHaveAttribute("data-indeterminate");

    const fill = container.querySelector("[data-slot=progress-fill]");
    expect(fill?.className).toContain("animate-pulse");
    expect(fill?.className).toContain("motion-reduce:animate-none");
  });

  it("changes the thickness of the option and is redefined by the class outside", () => {
    const { container } = render(() => <Progress value={10} size="lg" class="custom-progress" />);

    expect(screen.getByRole("progressbar").className).toContain("custom-progress");
    expect(container.querySelector("[data-slot=progress-track]")?.className).toContain("h-1.5");
  });

  it("Throws away arbitrary attributes", () => {
    render(() => <Progress value={1} id="upload-progress" data-testid="progress" />);

    const progress = screen.getByTestId("progress");
    expect(progress).toHaveAttribute("data-slot", "progress");
    expect(progress).toHaveAttribute("id", "upload-progress");
  });
});

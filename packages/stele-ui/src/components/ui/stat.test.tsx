import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Stat } from "./stat";

describe("Stat", () => {
  it("renders signature, meaning and delta", () => {
    const { container } = render(() => (
      <Stat label="Visits" value={42} delta={4.2} deltaLabel="during the week" />
    ));

    expect(screen.getByText("Visits")).toHaveAttribute("data-slot", "stat-label");
    expect(screen.getByText("42")).toHaveAttribute("data-slot", "stat-value");
    expect(container.querySelector("[data-slot=stat-delta]")).toHaveTextContent("+4.2 %");
    expect(screen.getByText("during the week")).toBeInTheDocument();
  });

  it("“Calls up and down with a arrow and a word, not just a color", () => {
    const { unmount } = render(() => <Stat label="Installations" value={10} delta={2} />);
    const growth = document.querySelector("[data-slot=stat-delta]");
    expect(growth).toHaveAttribute("data-trend", "up");
    expect(growth?.className).toContain("text-success");
    expect(screen.getByText("increase")).toBeInTheDocument();
    unmount();

    render(() => <Stat label="Errors" value={10} delta={-3} />);
    const drop = document.querySelector("[data-slot=stat-delta]");
    expect(drop).toHaveAttribute("data-trend", "down");
    expect(drop?.className).toContain("text-danger");
    expect(drop).toHaveTextContent("−3 %");
    expect(screen.getByText("decrease")).toBeInTheDocument();
  });

  it("allows you to re-shape when growth is bad", () => {
    render(() => <Stat label="Response time" value="120 ms" delta={8} tone="muted" />);

    const delta = document.querySelector("[data-slot=stat-delta]");
    expect(delta).toHaveAttribute("data-trend", "up");
    expect(delta?.className).toContain("text-muted-foreground");
  });

  it("takes class outside, clue and arbitrary attributes", () => {
    const { container } = render(() => (
      <Stat
        label="Conversion"
        value="3,4 %"
        hint="Monthly data"
        class="custom"
        data-testid="stat"
      />
    ));

    expect(container.querySelector("[data-slot=stat]")?.className).toContain("custom");
    expect(screen.getByText("Monthly data")).toHaveAttribute("data-slot", "stat-hint");
    expect(screen.getByTestId("stat")).toHaveAttribute("data-slot", "stat");
  });
});

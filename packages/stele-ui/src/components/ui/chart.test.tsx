import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Chart, type ChartPoint } from "./chart";

const DATA: ChartPoint[] = [
  { label: "Mon", value: 12 },
  { label: "Tue", value: 18 },
  { label: "Wed", value: 9 },
];

describe("Chart", () => {
  it("Declares himself an image of a data sheet", () => {
    render(() => <Chart data={DATA} label="Visits" />);

    const chart = screen.getByRole("img", { name: /Visits/ });
    expect(chart).toHaveAttribute("data-slot", "chart-svg");
    expect(chart.getAttribute("aria-label")).toContain("Point: 3");
    expect(chart.getAttribute("aria-label")).toContain("Minimum: 9");
    expect(chart.getAttribute("aria-label")).toContain("Last value: 9");
  });

  it("Opens the keyboard clue", () => {
    const { container } = render(() => <Chart data={DATA} />);
    const chart = screen.getByRole("img");

    expect(container.querySelector("[data-slot=chart-tooltip]")).toBeNull();

    fireEvent.focus(chart);
    fireEvent.keyDown(chart, { key: "ArrowLeft" });

    const tooltip = container.querySelector("[data-slot=chart-tooltip]");
    expect(tooltip).not.toBeNull();
    expect(tooltip?.textContent).toContain("Tue");
    expect(tooltip?.textContent).toContain("18");
    expect(container.querySelector("[data-slot=chart-active]")).not.toBeNull();
  });

  it("Draws columns by number of points", () => {
    const { container } = render(() => <Chart data={DATA} type="bar" />);

    expect(container.querySelectorAll("rect")).toHaveLength(DATA.length);
  });

  it("Comparison by signature and show both values", () => {
    const { container } = render(() => (
      <Chart
        data={DATA}
        seriesLabel="This week"
        comparison={{
          label: "Last week",
          data: [{ label: "Tue", value: 30 }, { label: "Mon", value: 0 }],
        }}
      />
    ));

    const chart = screen.getByRole("img", { name: /This week.*Last week/ });
    expect(container.querySelector("[data-slot=chart-comparison]")).toHaveAttribute("stroke-dasharray");
    fireEvent.focus(chart);
    fireEvent.keyDown(chart, { key: "Home" });
    expect(container.querySelector("[data-slot=chart-tooltip]")?.textContent)
      .toContain("This week12Last week0");
    fireEvent.keyDown(chart, { key: "ArrowRight" });
    expect(container.querySelector("[data-slot=chart-tooltip]")?.textContent)
      .toContain("This week18Last week30");
  });

  it("shows empty state without data", () => {
    render(() => <Chart data={[]} />);

    expect(screen.getByText("No data")).toHaveAttribute("data-slot", "chart-empty");
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("takes class from the outside and arbitrary attributes", () => {
    const { container } = render(() => (
      <Chart data={DATA} class="custom" data-testid="chart" aria-describedby="hint" />
    ));

    expect(container.querySelector("[data-slot=chart]")?.className).toContain("custom");
    expect(screen.getByTestId("chart")).toHaveAttribute("aria-describedby", "hint");
  });
});

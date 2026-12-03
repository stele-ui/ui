import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Meter, meterState } from "./meter";

describe("Meter", () => {
  it("the value and status of the measurement", () => {
    const { container } = render(() => (
      <Meter label="Loading Disk" unit="%" value={92} low={60} high={85} optimum={30} />
    ));

    const meter = screen.getByRole("meter", { name: "Loading Disk" });
    expect(meter).toHaveAttribute("aria-valuenow", "92");
    expect(meter).toHaveAttribute("aria-valuemin", "0");
    expect(meter).toHaveAttribute("aria-valuemax", "100");
    // Unit is glued to an indissoluble space: “92%“ shall not be torn.
    expect(meter).toHaveAttribute("aria-valuetext", "92\u00A0% — Critical");
    expect(meter).toHaveAttribute("data-state", "poor");

    // Three carriers have meaning: the meaning, the word status and the icon.
    expect(container.querySelector("[data-slot=meter-value]")?.textContent).toBe("92\u00A0%");
    expect(screen.getByText("Critical")).toHaveAttribute("data-slot", "meter-status-label");
    expect(container.querySelector("[data-slot=meter-status] svg")).not.toBeNull();

    const fill = container.querySelector("[data-slot=meter-fill]");
    expect(fill?.className).toContain("bg-foreground");
    expect(fill?.className).toContain("w-(--kb-meter-fill-width)");
  });

  it("The scale areas are defined by the threshold", () => {
    const thresholds = { min: 0, max: 100, low: 20, high: 80, optimum: 90 };

    // Optimum is above the upper threshold: the greater the better.
    expect(meterState(90, thresholds)).toBe("optimum");
    expect(meterState(50, thresholds)).toBe("suboptimal");
    expect(meterState(10, thresholds)).toBe("poor");
  });

  it("Considers the corridor the norm when optimum within the thresholds", () => {
    const thresholds = { min: 0, max: 100, low: 30, high: 70, optimum: 50 };

    expect(meterState(50, thresholds)).toBe("optimum");
    expect(meterState(10, thresholds)).toBe("poor");
    expect(meterState(95, thresholds)).toBe("poor");
  });

  it("without thresholds any range value is considered as the norm", () => {
    render(() => <Meter label="Charging level" unit="%" value={64} />);

    expect(screen.getByRole("meter", { name: "Charging level" })).toHaveAttribute(
      "data-state",
      "optimum",
    );
    expect(screen.getByText("Normal")).toBeInTheDocument();
  });

  it("does not change the page printing", () => {
    const { container } = render(() => <Meter label="Loading Disk" unit="%" value={92} />);

    // Status is `<p>`:: without `m-0` He’s catching `margin-block` from prose-steel
    // The master pages and the stripes are off the grid.
    expect(container.querySelector("[data-slot=meter-status]")?.className).toContain("m-0");
  });

  it("it allows the status icon to be hidden by leaving the text", () => {
    const { container } = render(() => <Meter label="Temperature" unit="°C" value={80} icon={null} />);

    expect(container.querySelector("[data-slot=meter-status] svg")).toBeNull();
    expect(screen.getByText("Normal")).toBeInTheDocument();
  });

  it("Creates a user status icon once", () => {
    let renders = 0;
    function StatusIcon() {
      renders += 1;
      return <span data-testid="status-icon" />;
    }

    render(() => <Meter label="Temperature" value={80} icon={<StatusIcon />} />);

    expect(screen.getByTestId("status-icon")).toBeInTheDocument();
    expect(renders).toBe(1);
  });

  it("allows status-based re-identifying of status-signatures", () => {
    render(() => (
      <Meter
        label="Disk usage"
        unit="%"
        value={92}
        low={60}
        high={85}
        optimum={30}
        statusLabels={{ optimum: "normal", suboptimal: "warning", poor: "critical" }}
      />
    ));

    const meter = screen.getByRole("meter", { name: "Disk usage" });
    expect(meter).toHaveAttribute("aria-valuetext", "92\u00A0% — critical");
    expect(screen.getByText("critical")).toHaveAttribute("data-slot", "meter-status-label");
  });

  it("Redefined by the class outside and dropped attributes", () => {
    render(() => (
      <Meter label="Memory" unit="GB" value={4} class="custom-meter" data-testid="meter" />
    ));

    const meter = screen.getByTestId("meter");
    expect(meter.className).toContain("custom-meter");
    expect(meter).toHaveAttribute("data-slot", "meter");
  });
});

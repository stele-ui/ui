import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Meter, meterState } from "./meter";

describe("Meter", () => {
  it("сообщает значение и статус измерения", () => {
    const { container } = render(() => (
      <Meter label="Загрузка диска" unit="%" value={92} low={60} high={85} optimum={30} />
    ));

    const meter = screen.getByRole("meter", { name: "Загрузка диска" });
    expect(meter).toHaveAttribute("aria-valuenow", "92");
    expect(meter).toHaveAttribute("aria-valuemin", "0");
    expect(meter).toHaveAttribute("aria-valuemax", "100");
    expect(meter).toHaveAttribute("aria-valuetext", "92 % — отклонение");
    expect(meter).toHaveAttribute("data-state", "poor");

    // Смысл несут три носителя: значение, слово статуса и иконка.
    expect(screen.getByText("92 %")).toHaveAttribute("data-slot", "meter-value");
    expect(screen.getByText("отклонение")).toHaveAttribute("data-slot", "meter-status-label");
    expect(container.querySelector("[data-slot=meter-status] svg")).not.toBeNull();

    const fill = container.querySelector("[data-slot=meter-fill]");
    expect(fill?.className).toContain("bg-foreground");
    expect(fill?.className).toContain("w-(--kb-meter-fill-width)");
  });

  it("различает области шкалы по порогам", () => {
    const thresholds = { min: 0, max: 100, low: 20, high: 80, optimum: 90 };

    // Оптимум выше верхнего порога: чем больше, тем лучше.
    expect(meterState(90, thresholds)).toBe("optimum");
    expect(meterState(50, thresholds)).toBe("suboptimal");
    expect(meterState(10, thresholds)).toBe("poor");
  });

  it("считает нормой коридор, когда оптимум внутри порогов", () => {
    const thresholds = { min: 0, max: 100, low: 30, high: 70, optimum: 50 };

    expect(meterState(50, thresholds)).toBe("optimum");
    expect(meterState(10, thresholds)).toBe("poor");
    expect(meterState(95, thresholds)).toBe("poor");
  });

  it("без порогов считает нормой любое значение диапазона", () => {
    render(() => <Meter label="Уровень заряда" unit="%" value={64} />);

    expect(screen.getByRole("meter", { name: "Уровень заряда" })).toHaveAttribute(
      "data-state",
      "optimum",
    );
    expect(screen.getByText("норма")).toBeInTheDocument();
  });

  it("позволяет скрыть иконку статуса, оставив текст", () => {
    const { container } = render(() => <Meter label="Температура" unit="°C" value={80} icon={null} />);

    expect(container.querySelector("[data-slot=meter-status] svg")).toBeNull();
    expect(screen.getByText("норма")).toBeInTheDocument();
  });

  it("переопределяется классом снаружи и пробрасывает атрибуты", () => {
    render(() => (
      <Meter label="Память" unit="ГБ" value={4} class="custom-meter" data-testid="meter" />
    ));

    const meter = screen.getByTestId("meter");
    expect(meter.className).toContain("custom-meter");
    expect(meter).toHaveAttribute("data-slot", "meter");
  });
});

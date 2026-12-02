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
    // Единица приклеена неразрывным пробелом: «92 %» не должно разрываться.
    expect(meter).toHaveAttribute("aria-valuetext", "92\u00A0% — отклонение");
    expect(meter).toHaveAttribute("data-state", "poor");

    // Смысл несут три носителя: значение, слово статуса и иконка.
    expect(container.querySelector("[data-slot=meter-value]")?.textContent).toBe("92\u00A0%");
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

  it("держит статус без отступов абзаца — типографика страницы его не сдвигает", () => {
    const { container } = render(() => <Meter label="Загрузка диска" unit="%" value={92} />);

    // Статус — это `<p>`: без `m-0` он ловит `margin-block` из prose-стилей
    // страницы-хозяина и отрывается от полосы.
    expect(container.querySelector("[data-slot=meter-status]")?.className).toContain("m-0");
  });

  it("позволяет скрыть иконку статуса, оставив текст", () => {
    const { container } = render(() => <Meter label="Температура" unit="°C" value={80} icon={null} />);

    expect(container.querySelector("[data-slot=meter-status] svg")).toBeNull();
    expect(screen.getByText("норма")).toBeInTheDocument();
  });

  it("создаёт пользовательскую иконку статуса один раз", () => {
    let renders = 0;
    function StatusIcon() {
      renders += 1;
      return <span data-testid="status-icon" />;
    }

    render(() => <Meter label="Температура" value={80} icon={<StatusIcon />} />);

    expect(screen.getByTestId("status-icon")).toBeInTheDocument();
    expect(renders).toBe(1);
  });

  it("позволяет переопределить подписи статусов через statusLabels", () => {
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

  it("переопределяется классом снаружи и пробрасывает атрибуты", () => {
    render(() => (
      <Meter label="Память" unit="ГБ" value={4} class="custom-meter" data-testid="meter" />
    ));

    const meter = screen.getByTestId("meter");
    expect(meter.className).toContain("custom-meter");
    expect(meter).toHaveAttribute("data-slot", "meter");
  });
});

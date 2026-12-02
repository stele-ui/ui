import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Chart, type ChartPoint } from "./chart";

const DATA: ChartPoint[] = [
  { label: "Пн", value: 12 },
  { label: "Вт", value: 18 },
  { label: "Ср", value: 9 },
];

describe("Chart", () => {
  it("объявляет себя изображением со сводкой данных", () => {
    render(() => <Chart data={DATA} label="Визиты" />);

    const chart = screen.getByRole("img", { name: /Визиты/ });
    expect(chart).toHaveAttribute("data-slot", "chart-svg");
    expect(chart.getAttribute("aria-label")).toContain("Точек: 3");
    expect(chart.getAttribute("aria-label")).toContain("Минимум: 9");
    expect(chart.getAttribute("aria-label")).toContain("Последнее значение: 9");
  });

  it("открывает подсказку с клавиатуры", () => {
    const { container } = render(() => <Chart data={DATA} />);
    const chart = screen.getByRole("img");

    expect(container.querySelector("[data-slot=chart-tooltip]")).toBeNull();

    fireEvent.focus(chart);
    fireEvent.keyDown(chart, { key: "ArrowLeft" });

    const tooltip = container.querySelector("[data-slot=chart-tooltip]");
    expect(tooltip).not.toBeNull();
    expect(tooltip?.textContent).toContain("Вт");
    expect(tooltip?.textContent).toContain("18");
    expect(container.querySelector("[data-slot=chart-active]")).not.toBeNull();
  });

  it("рисует столбцы по числу точек", () => {
    const { container } = render(() => <Chart data={DATA} type="bar" />);

    expect(container.querySelectorAll("rect")).toHaveLength(DATA.length);
  });

  it("сопоставляет сравнение по подписи и показывает оба значения", () => {
    const { container } = render(() => (
      <Chart
        data={DATA}
        seriesLabel="Эта неделя"
        comparison={{
          label: "Прошлая неделя",
          data: [{ label: "Вт", value: 30 }, { label: "Пн", value: 0 }],
        }}
      />
    ));

    const chart = screen.getByRole("img", { name: /Эта неделя.*Прошлая неделя/ });
    expect(container.querySelector("[data-slot=chart-comparison]")).toHaveAttribute("stroke-dasharray");
    fireEvent.focus(chart);
    fireEvent.keyDown(chart, { key: "Home" });
    expect(container.querySelector("[data-slot=chart-tooltip]")?.textContent)
      .toContain("Эта неделя12Прошлая неделя0");
    fireEvent.keyDown(chart, { key: "ArrowRight" });
    expect(container.querySelector("[data-slot=chart-tooltip]")?.textContent)
      .toContain("Эта неделя18Прошлая неделя30");
  });

  it("показывает пустое состояние без данных", () => {
    render(() => <Chart data={[]} />);

    expect(screen.getByText("Нет данных")).toHaveAttribute("data-slot", "chart-empty");
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("принимает класс снаружи и произвольные атрибуты", () => {
    const { container } = render(() => (
      <Chart data={DATA} class="custom" data-testid="chart" aria-describedby="hint" />
    ));

    expect(container.querySelector("[data-slot=chart]")?.className).toContain("custom");
    expect(screen.getByTestId("chart")).toHaveAttribute("aria-describedby", "hint");
  });
});

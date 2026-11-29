import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Stat } from "./stat";

describe("Stat", () => {
  it("рендерит подпись, значение и дельту", () => {
    const { container } = render(() => (
      <Stat label="Визиты" value={42} delta={4.2} deltaLabel="за неделю" />
    ));

    expect(screen.getByText("Визиты")).toHaveAttribute("data-slot", "stat-label");
    expect(screen.getByText("42")).toHaveAttribute("data-slot", "stat-value");
    expect(container.querySelector("[data-slot=stat-delta]")).toHaveTextContent("+4,2 %");
    expect(screen.getByText("за неделю")).toBeInTheDocument();
  });

  it("помечает рост и падение стрелкой и словом, а не только цветом", () => {
    const { unmount } = render(() => <Stat label="Установки" value={10} delta={2} />);
    const growth = document.querySelector("[data-slot=stat-delta]");
    expect(growth).toHaveAttribute("data-trend", "up");
    expect(growth?.className).toContain("text-success");
    expect(screen.getByText("рост")).toBeInTheDocument();
    unmount();

    render(() => <Stat label="Ошибки" value={10} delta={-3} />);
    const drop = document.querySelector("[data-slot=stat-delta]");
    expect(drop).toHaveAttribute("data-trend", "down");
    expect(drop?.className).toContain("text-danger");
    expect(drop).toHaveTextContent("−3 %");
    expect(screen.getByText("падение")).toBeInTheDocument();
  });

  it("позволяет переопределить тон, когда рост — это плохо", () => {
    render(() => <Stat label="Время ответа" value="120 мс" delta={8} tone="muted" />);

    const delta = document.querySelector("[data-slot=stat-delta]");
    expect(delta).toHaveAttribute("data-trend", "up");
    expect(delta?.className).toContain("text-muted-foreground");
  });

  it("принимает класс снаружи, подсказку и произвольные атрибуты", () => {
    const { container } = render(() => (
      <Stat
        label="Конверсия"
        value="3,4 %"
        hint="По данным за месяц"
        class="custom"
        data-testid="stat"
      />
    ));

    expect(container.querySelector("[data-slot=stat]")?.className).toContain("custom");
    expect(screen.getByText("По данным за месяц")).toHaveAttribute("data-slot", "stat-hint");
    expect(screen.getByTestId("stat")).toHaveAttribute("data-slot", "stat");
  });
});

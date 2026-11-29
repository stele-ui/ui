import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { DirectionProvider, useDirection } from "./direction";

/** Потребитель контекста: показывает, какое направление увидели компоненты. */
function DirectionProbe() {
  const dir = useDirection();
  return <span data-testid="probe">{dir()}</span>;
}

describe("DirectionProvider", () => {
  it("выставляет dir на корне и отдаёт его через контекст", () => {
    render(() => (
      <DirectionProvider dir="rtl">
        <DirectionProbe />
      </DirectionProvider>
    ));

    const root = document.querySelector('[data-slot="direction"]');
    expect(root).toHaveAttribute("dir", "rtl");
    expect(screen.getByTestId("probe")).toHaveTextContent("rtl");
  });

  it("по умолчанию работает слева направо", () => {
    render(() => (
      <DirectionProvider>
        <DirectionProbe />
      </DirectionProvider>
    ));

    expect(document.querySelector('[data-slot="direction"]')).toHaveAttribute("dir", "ltr");
    expect(screen.getByTestId("probe")).toHaveTextContent("ltr");
  });

  it("вне провайдера возвращает ltr, а не падает", () => {
    render(() => <DirectionProbe />);
    expect(screen.getByTestId("probe")).toHaveTextContent("ltr");
  });

  it("не создаёт собственной коробки в раскладке и принимает внешний класс", () => {
    render(() => <DirectionProvider dir="rtl" class="custom" data-testid="direction" />);

    const root = screen.getByTestId("direction");
    expect(root.className).toContain("contents");
    expect(root.className).toContain("custom");
  });
});

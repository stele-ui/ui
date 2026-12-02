import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { ScrollArea } from "./scroll-area";

describe("ScrollArea", () => {
  it("рендерит фокусируемую область прокрутки с доступным именем", () => {
    render(() => (
      <ScrollArea label="Список компонентов">
        <p>Кнопка</p>
      </ScrollArea>
    ));

    const region = screen.getByRole("region", { name: "Список компонентов" });
    expect(region).toHaveAttribute("data-slot", "scroll-area-viewport");
    expect(region).toHaveAttribute("tabindex", "0");
    expect(screen.getByText("Кнопка")).toBeInTheDocument();
  });

  it("включает прокрутку по нужной оси", () => {
    render(() => (
      <>
        <ScrollArea data-testid="vertical" />
        <ScrollArea orientation="horizontal" data-testid="horizontal" />
        <ScrollArea orientation="both" data-testid="both" />
      </>
    ));

    const viewport = (id: string) =>
      screen.getByTestId(id).querySelector('[data-slot="scroll-area-viewport"]')!;

    expect(viewport("vertical").className).toContain("overflow-y-auto");
    expect(viewport("horizontal").className).toContain("overflow-x-auto");
    expect(viewport("both").className).toContain("overflow-auto");
  });

  it("показывает тень-подсказку только когда есть куда прокручивать", () => {
    render(() => (
      <ScrollArea label="Лента">
        <p>Строка</p>
      </ScrollArea>
    ));

    const viewport = screen.getByRole("region", { name: "Лента" });
    Object.defineProperty(viewport, "scrollHeight", { value: 400, configurable: true });
    Object.defineProperty(viewport, "clientHeight", { value: 100, configurable: true });

    viewport.scrollTop = 150;
    fireEvent.scroll(viewport);

    expect(document.querySelector('[data-slot="scroll-area-fade-start"]')).not.toBeNull();
    expect(document.querySelector('[data-slot="scroll-area-fade-end"]')).not.toBeNull();

    viewport.scrollTop = 300;
    fireEvent.scroll(viewport);

    expect(document.querySelector('[data-slot="scroll-area-fade-end"]')).toBeNull();
  });

  it("отключает подсказки пропом fade", () => {
    render(() => <ScrollArea fade={false} label="Без подсказок" />);

    expect(document.querySelector('[data-slot="scroll-area-fade-start"]')).toBeNull();
    expect(document.querySelector('[data-slot="scroll-area-fade-end"]')).toBeNull();
  });

  it("в режиме orientation=both отслеживает и вертикальное, и горизонтальное переполнение", () => {
    render(() => (
      <ScrollArea orientation="both" label="Таблица">
        <div>Ячейки</div>
      </ScrollArea>
    ));

    const viewport = screen.getByRole("region", { name: "Таблица" });
    Object.defineProperty(viewport, "scrollHeight", { value: 400, configurable: true });
    Object.defineProperty(viewport, "clientHeight", { value: 100, configurable: true });
    Object.defineProperty(viewport, "scrollWidth", { value: 500, configurable: true });
    Object.defineProperty(viewport, "clientWidth", { value: 150, configurable: true });

    viewport.scrollTop = 100;
    viewport.scrollLeft = 80;
    fireEvent.scroll(viewport);

    expect(
      document.querySelector('[data-slot="scroll-area-fade-start"][data-orientation="vertical"]'),
    ).not.toBeNull();
    expect(
      document.querySelector('[data-slot="scroll-area-fade-end"][data-orientation="vertical"]'),
    ).not.toBeNull();
    expect(
      document.querySelector('[data-slot="scroll-area-fade-start"][data-orientation="horizontal"]'),
    ).not.toBeNull();
    expect(
      document.querySelector('[data-slot="scroll-area-fade-end"][data-orientation="horizontal"]'),
    ).not.toBeNull();

    // Прокручиваем по горизонтали до правого края: вертикальные остаются, правая горизонтальная исчезает
    viewport.scrollLeft = 350;
    fireEvent.scroll(viewport);

    expect(
      document.querySelector('[data-slot="scroll-area-fade-end"][data-orientation="vertical"]'),
    ).not.toBeNull();
    expect(
      document.querySelector('[data-slot="scroll-area-fade-end"][data-orientation="horizontal"]'),
    ).toBeNull();
  });

  it("позволяет переопределить класс снаружи и пробрасывает атрибуты", () => {
    render(() => <ScrollArea class="custom" data-testid="scroll" aria-label="Лента новостей" />);

    const root = screen.getByTestId("scroll");
    expect(root.className).toContain("custom");
    expect(root).toHaveAttribute("aria-label", "Лента новостей");
    expect(root).toHaveAttribute("data-slot", "scroll-area");
  });
});

import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Progress } from "./progress";

describe("Progress", () => {
  it("отдаёт значения через ARIA и читается по подписи", () => {
    const { container } = render(() => <Progress value={42} label="Загрузка файла" showValue />);

    const progress = screen.getByRole("progressbar", { name: "Загрузка файла" });
    expect(progress).toHaveAttribute("aria-valuenow", "42");
    expect(progress).toHaveAttribute("aria-valuemin", "0");
    expect(progress).toHaveAttribute("aria-valuemax", "100");
    expect(progress).toHaveAttribute("aria-valuetext", "Выполнено 42%");
    expect(screen.getByText("42%")).toHaveAttribute("data-slot", "progress-value");

    const track = container.querySelector("[data-slot=progress-track]");
    expect(track?.className).toContain("bg-muted");
    expect(track?.className).toContain("h-1");

    const fill = container.querySelector("[data-slot=progress-fill]");
    expect(fill?.className).toContain("bg-foreground");
    expect(fill?.className).toContain("w-(--kb-progress-fill-width)");
  });

  it("считает процент в своём диапазоне", () => {
    render(() => <Progress value={5} min={0} max={10} label="Шаги" showValue />);

    const progress = screen.getByRole("progressbar", { name: "Шаги" });
    expect(progress).toHaveAttribute("aria-valuemax", "10");
    expect(progress).toHaveAttribute("aria-valuetext", "Выполнено 50%");
  });

  it("без подписи прижимает процент к правому краю", () => {
    const { container } = render(() => <Progress value={10} showValue />);

    const header = container.querySelector("[data-slot=progress-header]");
    expect(header?.className).toContain("justify-end");
    expect(screen.getByText("10%")).toHaveAttribute("data-slot", "progress-value");
  });

  it("в недетерминированном режиме не выставляет aria-valuenow и пульсирует", () => {
    const { container } = render(() => <Progress indeterminate label="Ищем обновления" />);

    const progress = screen.getByRole("progressbar", { name: "Ищем обновления" });
    expect(progress).not.toHaveAttribute("aria-valuenow");
    expect(progress).toHaveAttribute("data-indeterminate");

    const fill = container.querySelector("[data-slot=progress-fill]");
    expect(fill?.className).toContain("animate-pulse");
    expect(fill?.className).toContain("motion-reduce:animate-none");
  });

  it("меняет толщину вариантом и переопределяется классом снаружи", () => {
    const { container } = render(() => <Progress value={10} size="lg" class="custom-progress" />);

    expect(screen.getByRole("progressbar").className).toContain("custom-progress");
    expect(container.querySelector("[data-slot=progress-track]")?.className).toContain("h-1.5");
  });

  it("пробрасывает произвольные атрибуты", () => {
    render(() => <Progress value={1} id="upload-progress" data-testid="progress" />);

    const progress = screen.getByTestId("progress");
    expect(progress).toHaveAttribute("data-slot", "progress");
    expect(progress).toHaveAttribute("id", "upload-progress");
  });
});

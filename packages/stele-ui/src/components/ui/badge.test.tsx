import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Badge } from "./badge";

describe("Badge", () => {
  it("рендерит текст плашки и помечает часть через data-slot", () => {
    render(() => <Badge>Опубликовано</Badge>);

    const badge = screen.getByText("Опубликовано");
    expect(badge).toHaveAttribute("data-slot", "badge");
    expect(badge.className).toContain("rounded-xs");
  });

  it("переключает вариант", () => {
    const { unmount } = render(() => <Badge>Черновик</Badge>);
    expect(screen.getByText("Черновик").className).toContain("bg-primary");
    unmount();

    render(() => <Badge variant="success">Готово</Badge>);
    expect(screen.getByText("Готово").className).toContain("text-success");
  });

  it("принимает класс снаружи и произвольные атрибуты", () => {
    render(() => (
      <Badge class="custom" aria-label="Статус сборки" data-testid="build-badge">
        Сборка
      </Badge>
    ));

    const badge = screen.getByTestId("build-badge");
    expect(badge.className).toContain("custom");
    expect(badge).toHaveAttribute("aria-label", "Статус сборки");
  });
});

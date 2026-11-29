import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./button";

describe("Button", () => {
  it("рендерит кнопку с текстом и типом по умолчанию", () => {
    render(() => <Button>Сохранить</Button>);
    const button = screen.getByRole("button", { name: "Сохранить" });
    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveAttribute("data-slot", "button");
  });

  it("вызывает onClick по клику", async () => {
    const onClick = vi.fn();
    render(() => <Button onClick={onClick}>Жми</Button>);
    screen.getByRole("button", { name: "Жми" }).click();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("не вызывает onClick в состоянии disabled", () => {
    const onClick = vi.fn();
    render(() => (
      <Button disabled onClick={onClick}>
        Нельзя
      </Button>
    ));
    const button = screen.getByRole("button", { name: "Нельзя" });
    expect(button).toBeDisabled();
    button.click();
    expect(onClick).not.toHaveBeenCalled();
  });

  it("применяет варианты и позволяет переопределить классы снаружи", () => {
    render(() => (
      <Button variant="primary" size="lg" class="custom-class">
        Ок
      </Button>
    ));
    const button = screen.getByRole("button", { name: "Ок" });
    expect(button.className).toContain("bg-primary");
    expect(button.className).toContain("h-control-lg");
    expect(button.className).toContain("custom-class");
  });

  it("пробрасывает произвольные атрибуты", () => {
    render(() => (
      <Button aria-label="Закрыть" data-testid="x">
        ×
      </Button>
    ));
    expect(screen.getByTestId("x")).toHaveAttribute("aria-label", "Закрыть");
  });
});

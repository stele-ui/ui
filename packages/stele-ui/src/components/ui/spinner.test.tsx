import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Spinner } from "./spinner";

describe("Spinner", () => {
  it("озвучивается как статус загрузки", () => {
    const { container } = render(() => <Spinner />);

    const spinner = screen.getByRole("status", { name: "Загрузка" });
    expect(spinner).toHaveAttribute("data-slot", "spinner");
    expect(screen.getByText("Загрузка")).toHaveClass("sr-only");

    const icon = container.querySelector("[data-slot=spinner-icon]");
    expect(icon).toHaveAttribute("aria-hidden", "true");
    expect(icon?.getAttribute("class")).toContain("animate-spin");
    // При уменьшенном движении дуга остаётся, но не вращается.
    expect(icon?.getAttribute("class")).toContain("motion-reduce:animate-none");
  });

  it("меняет размер и подпись", () => {
    const { container } = render(() => <Spinner size="lg" label="Сохраняем изменения" />);

    expect(screen.getByRole("status", { name: "Сохраняем изменения" })).toBeInTheDocument();
    expect(container.querySelector("[data-slot=spinner-icon]")?.getAttribute("class")).toContain(
      "size-6",
    );
  });

  it("переопределяется классом снаружи и пробрасывает атрибуты", () => {
    render(() => <Spinner class="custom-spinner" data-testid="spinner" />);

    const spinner = screen.getByTestId("spinner");
    expect(spinner.className).toContain("custom-spinner");
    expect(spinner).toHaveAttribute("aria-label", "Загрузка");
  });
});

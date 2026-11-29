import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Separator } from "./separator";

describe("Separator", () => {
  it("рендерит смысловой разделитель с ролью separator", () => {
    render(() => <Separator data-testid="separator" />);

    const separator = screen.getByRole("separator");
    expect(separator).toBeInTheDocument();
    expect(separator).toHaveAttribute("data-slot", "separator");
    expect(separator.className).toContain("h-px");
  });

  it("помечает вертикальный разделитель aria-orientation", () => {
    render(() => <Separator orientation="vertical" data-testid="separator" />);

    const separator = screen.getByRole("separator");
    expect(separator).toHaveAttribute("aria-orientation", "vertical");
    expect(separator.className).toContain("w-px");
  });

  it("скрывает декоративный разделитель от скринридеров", () => {
    render(() => <Separator decorative data-testid="separator" />);

    expect(screen.queryByRole("separator")).not.toBeInTheDocument();
    expect(screen.getByTestId("separator")).toHaveAttribute("role", "none");
  });

  it("позволяет переопределить класс снаружи", () => {
    render(() => <Separator class="custom" data-testid="separator" />);
    expect(screen.getByTestId("separator").className).toContain("custom");
  });

  it("пробрасывает произвольные атрибуты", () => {
    render(() => <Separator aria-label="Граница блока" data-testid="separator" />);
    expect(screen.getByTestId("separator")).toHaveAttribute("aria-label", "Граница блока");
  });
});

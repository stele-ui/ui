import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Stack } from "./stack";

describe("Stack", () => {
  it("по умолчанию собирает вертикальный поток", () => {
    render(() => (
      <Stack data-testid="stack">
        <span>Первый</span>
        <span>Второй</span>
      </Stack>
    ));

    const stack = screen.getByTestId("stack");
    expect(stack).toHaveAttribute("data-slot", "stack");
    expect(stack.className).toContain("flex-col");
    expect(stack.className).toContain("gap-3");
    expect(screen.getByText("Второй")).toBeInTheDocument();
  });

  it("разворачивает поток и меняет шаг через пропсы", () => {
    render(() => (
      <Stack
        direction="horizontal"
        gap="lg"
        align="center"
        justify="between"
        wrap
        data-testid="stack"
      />
    ));

    const stack = screen.getByTestId("stack");
    expect(stack.className).toContain("flex-row");
    expect(stack.className).toContain("gap-4");
    expect(stack.className).toContain("items-center");
    expect(stack.className).toContain("justify-between");
    expect(stack.className).toContain("flex-wrap");
  });

  it("позволяет переопределить класс снаружи", () => {
    render(() => <Stack class="custom" data-testid="stack" />);
    expect(screen.getByTestId("stack").className).toContain("custom");
  });

  it("пробрасывает произвольные атрибуты", () => {
    render(() => <Stack aria-label="Список действий" data-testid="stack" />);
    expect(screen.getByTestId("stack")).toHaveAttribute("aria-label", "Список действий");
  });
});

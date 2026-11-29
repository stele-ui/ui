import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Container } from "./container";

describe("Container", () => {
  it("рендерит содержимое и центрирует его полями 10px", () => {
    render(() => (
      <Container data-testid="container">
        <p>Компоненты</p>
      </Container>
    ));

    const container = screen.getByTestId("container");
    expect(container).toHaveAttribute("data-slot", "container");
    expect(container.className).toContain("mx-auto");
    expect(container.className).toContain("px-2.5");
    expect(screen.getByText("Компоненты")).toBeInTheDocument();
  });

  it("переключает ширину вариантом size", () => {
    render(() => (
      <>
        <Container size="narrow" data-testid="narrow" />
        <Container data-testid="default" />
        <Container size="wide" data-testid="wide" />
      </>
    ));

    expect(screen.getByTestId("narrow").className).toContain("max-w-3xl");
    expect(screen.getByTestId("default").className).toContain("max-w-page");
    expect(screen.getByTestId("wide").className).toContain("max-w-full");
  });

  it("позволяет переопределить класс снаружи", () => {
    render(() => <Container class="custom" data-testid="container" />);
    expect(screen.getByTestId("container").className).toContain("custom");
  });

  it("пробрасывает произвольные атрибуты", () => {
    render(() => <Container aria-label="Рабочая область" data-testid="container" />);
    expect(screen.getByTestId("container")).toHaveAttribute("aria-label", "Рабочая область");
  });
});

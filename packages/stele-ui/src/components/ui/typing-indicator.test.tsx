import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { TypingIndicator } from "./typing-indicator";

describe("TypingIndicator", () => {
  it("объявляет статус набора с доступным именем", () => {
    render(() => <TypingIndicator />);

    const status = screen.getByRole("status", { name: "Модель печатает" });
    expect(status).toHaveAttribute("data-slot", "typing-indicator");
  });

  it("гасит анимацию при reduced motion, оставляя статичную подпись", () => {
    render(() => <TypingIndicator />);

    const dots = document.querySelector("[data-slot=typing-indicator-dots]");
    expect(dots?.className).toContain("motion-reduce:hidden");

    const dot = dots?.firstElementChild;
    expect(dot?.className).toContain("animate-bounce");
    expect(dot?.className).toContain("[animation-delay:-0.3s]");

    const caption = screen.getByText("Модель печатает");
    expect(caption).toHaveAttribute("data-slot", "typing-indicator-label");
    expect(caption.className).toContain("motion-reduce:inline");
  });

  it("локализуется через проп label", () => {
    render(() => <TypingIndicator label="Печатает…" />);
    expect(screen.getByRole("status", { name: "Печатает…" })).toBeInTheDocument();
  });

  it("переопределяет класс и пробрасывает атрибуты", () => {
    render(() => <TypingIndicator class="custom-class" data-testid="typing" />);
    const indicator = screen.getByTestId("typing");
    expect(indicator.className).toContain("custom-class");
    expect(indicator).toHaveAttribute("role", "status");
  });
});

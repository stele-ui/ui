import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { TypingIndicator } from "./typing-indicator";

describe("TypingIndicator", () => {
  it("Declares the status of a recruitment with an accessible name", () => {
    render(() => <TypingIndicator />);

    const status = screen.getByRole("status", { name: "Model Prints" });
    expect(status).toHaveAttribute("data-slot", "typing-indicator");
  });

  it("Disables the animation when re-educated action, leaving a static signature", () => {
    render(() => <TypingIndicator />);

    const dots = document.querySelector("[data-slot=typing-indicator-dots]");
    expect(dots?.className).toContain("motion-reduce:hidden");

    const dot = dots?.firstElementChild;
    expect(dot?.className).toContain("animate-bounce");
    expect(dot?.className).toContain("[animation-delay:-0.3s]");

    const caption = screen.getByText("Model Prints");
    expect(caption).toHaveAttribute("data-slot", "typing-indicator-label");
    expect(caption.className).toContain("motion-reduce:inline");
  });

  it("is located via prop label", () => {
    render(() => <TypingIndicator label="Printing..." />);
    expect(screen.getByRole("status", { name: "Printing..." })).toBeInTheDocument();
  });

  it("Re-identifies class and drops attributes", () => {
    render(() => <TypingIndicator class="custom-class" data-testid="typing" />);
    const indicator = screen.getByTestId("typing");
    expect(indicator.className).toContain("custom-class");
    expect(indicator).toHaveAttribute("role", "status");
  });
});

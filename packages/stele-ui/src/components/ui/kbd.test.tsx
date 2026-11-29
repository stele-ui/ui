import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Kbd, KbdGroup } from "./kbd";

describe("Kbd", () => {
  it("рендерит сочетание клавиш", () => {
    render(() => (
      <KbdGroup aria-label="Горячая клавиша">
        <Kbd>Ctrl</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
    ));

    expect(screen.getByText("Ctrl")).toHaveAttribute("data-slot", "kbd");
    expect(screen.getByText("K")).toHaveAttribute("data-slot", "kbd");
    expect(screen.getByLabelText("Горячая клавиша")).toHaveAttribute("data-slot", "kbd-group");
  });

  it("держит моноширинный кегль и нижнюю грань", () => {
    render(() => <Kbd>Enter</Kbd>);

    const key = screen.getByText("Enter");
    expect(key.tagName).toBe("KBD");
    expect(key.className).toContain("font-mono");
    expect(key.className).toContain("border-b-2");
    expect(key.className).toContain("text-sm");
  });

  it("принимает класс снаружи", () => {
    render(() => (
      <Kbd class="custom" data-testid="key">
        Esc
      </Kbd>
    ));

    expect(screen.getByTestId("key").className).toContain("custom");
  });
});

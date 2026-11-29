import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { CodeBlock } from "./code-block";

const SOURCE = `pnpm add stele-ui\nimport { Button } from "stele-ui";`;

function stubClipboard() {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });
  return writeText;
}

describe("CodeBlock", () => {
  it("рендерит окно кода с шапкой и именем файла", () => {
    const { container } = render(() => (
      <CodeBlock code={SOURCE} filename="app.tsx" language="tsx" />
    ));

    expect(screen.getByText("app.tsx")).toHaveAttribute("data-slot", "code-block-filename");
    expect(container.querySelector("[data-slot=code-block-code]")).toHaveTextContent("pnpm add");
    expect(container.querySelectorAll("[data-slot=code-block-dot]")).toHaveLength(3);
    expect(container.querySelector("[data-slot=code-block]")).toHaveAttribute(
      "data-language",
      "tsx",
    );
  });

  it("копирует код и помечает кнопку состоянием", async () => {
    const writeText = stubClipboard();
    render(() => <CodeBlock code={SOURCE} />);

    const button = screen.getByRole("button", { name: "Скопировать код" });
    fireEvent.click(button);

    await screen.findByRole("button", { name: "Скопировано" });
    expect(writeText).toHaveBeenCalledWith(SOURCE);
    expect(button).toHaveAttribute("data-copied", "true");
  });

  it("нумерует строки, когда попросили", () => {
    const { container } = render(() => <CodeBlock code={"a\nb\nc\n"} showLineNumbers />);

    const numbers = container.querySelector("[data-slot=code-block-body] pre[aria-hidden=true]");
    expect(numbers?.textContent).toBe("1\n2\n3");
  });

  it("принимает класс снаружи и произвольные атрибуты", () => {
    const { container } = render(() => (
      <CodeBlock code="x" class="custom" data-testid="code" aria-label="Пример" />
    ));

    expect(container.querySelector("[data-slot=code-block]")?.className).toContain("custom");
    expect(screen.getByTestId("code")).toHaveAttribute("aria-label", "Пример");
  });
});

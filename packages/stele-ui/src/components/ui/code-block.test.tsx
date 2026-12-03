import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { CodeBlock } from "./code-block";

const SOURCE = `pnpm add stele-ui\nimport { Button } from "@stele-ui/ui";`;

function stubClipboard() {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });
  return writeText;
}

describe("CodeBlock", () => {
  it("renders the code window with the hat and file name", () => {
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

  it("Copys the code and marks the status button", async () => {
    const writeText = stubClipboard();
    render(() => <CodeBlock code={SOURCE} />);

    const button = screen.getByRole("button", { name: "Copy Code" });
    fireEvent.click(button);

    await screen.findByRole("button", { name: "Copied" });
    expect(writeText).toHaveBeenCalledWith(SOURCE);
    expect(button).toHaveAttribute("data-copied", "true");
  });

  it("numbering lines when asked", () => {
    const { container } = render(() => <CodeBlock code={"a\nb\nc\n"} showLineNumbers />);

    const numbers = container.querySelector("[data-slot=code-block-body] pre[aria-hidden=true]");
    expect(numbers?.textContent).toBe("1\n2\n3");
  });

  it("takes class from the outside and arbitrary attributes", () => {
    const { container } = render(() => (
      <CodeBlock code="x" class="custom" data-testid="code" aria-label="Example" />
    ));

    expect(container.querySelector("[data-slot=code-block]")?.className).toContain("custom");
    expect(screen.getByTestId("code")).toHaveAttribute("aria-label", "Example");
  });
});

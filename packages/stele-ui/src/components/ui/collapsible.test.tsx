import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible";

describe("Collapsible", () => {
  it("раскрывает содержимое по клику и связывает его с триггером", () => {
    render(() => (
      <Collapsible>
        <CollapsibleTrigger>Подробности</CollapsibleTrigger>
        <CollapsibleContent>Текст, который был скрыт</CollapsibleContent>
      </Collapsible>
    ));

    const trigger = screen.getByRole("button", { name: "Подробности" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    trigger.click();

    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const content = screen.getByText("Текст, который был скрыт");
    expect(content).toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-controls", content.id);
  });

  it("раскрывается сразу, если задан defaultOpen", () => {
    render(() => (
      <Collapsible defaultOpen>
        <CollapsibleTrigger>Подробности</CollapsibleTrigger>
        <CollapsibleContent>Открыто по умолчанию</CollapsibleContent>
      </Collapsible>
    ));

    const trigger = screen.getByRole("button", { name: "Подробности" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    // Область содержимого — обычный div с id: роль у Kobalte несёт только
    // триггер, а связь держится парой aria-expanded ↔ aria-controls.
    const content = screen.getByText("Открыто по умолчанию");
    expect(content).toHaveAttribute("data-slot", "collapsible-content");
    expect(trigger).toHaveAttribute("aria-controls", content.id);
  });

  it("не раскрывается в состоянии disabled", () => {
    render(() => (
      <Collapsible disabled>
        <CollapsibleTrigger>Подробности</CollapsibleTrigger>
        <CollapsibleContent>Скрыто навсегда</CollapsibleContent>
      </Collapsible>
    ));

    const trigger = screen.getByRole("button", { name: "Подробности" });
    expect(trigger).toBeDisabled();
    trigger.click();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("позволяет переопределить класс снаружи и пробрасывает атрибуты", () => {
    render(() => (
      <Collapsible forceMount class="custom" data-testid="root">
        <CollapsibleTrigger class="custom-trigger" data-testid="trigger">
          Подробности
        </CollapsibleTrigger>
        <CollapsibleContent data-testid="content">Содержимое</CollapsibleContent>
      </Collapsible>
    ));

    expect(screen.getByTestId("root").className).toContain("custom");
    expect(screen.getByTestId("trigger").className).toContain("custom-trigger");
    expect(screen.getByTestId("content").getAttribute("data-slot")).toBe("collapsible-content");
  });
});

import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

describe("Tooltip", () => {
  it("показывает подсказку по фокусу и связывает её с триггером", async () => {
    render(() => (
      <Tooltip openDelay={0}>
        <TooltipTrigger aria-label="Сохранить">S</TooltipTrigger>
        <TooltipContent>Сохранить (⌘S)</TooltipContent>
      </Tooltip>
    ));

    const trigger = screen.getByRole("button", { name: "Сохранить" });
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    fireEvent.focus(trigger);

    const tooltip = await screen.findByRole("tooltip");
    expect(tooltip).toHaveAttribute("data-slot", "tooltip-content");
    expect(tooltip).toHaveTextContent("Сохранить (⌘S)");
    expect(tooltip.className).toContain("shadow-popover");
    await waitFor(() =>
      expect(trigger.getAttribute("aria-describedby")).toBe(tooltip.getAttribute("id")),
    );
  });

  it("показывается по наведению и скрывается при уходе курсора", async () => {
    render(() => (
      <Tooltip openDelay={0} closeDelay={0}>
        <TooltipTrigger>Печать</TooltipTrigger>
        <TooltipContent>Отправить на печать</TooltipContent>
      </Tooltip>
    ));

    const trigger = screen.getByRole("button", { name: "Печать" });
    fireEvent.pointerEnter(trigger);
    await screen.findByRole("tooltip");

    fireEvent.pointerLeave(trigger);
    await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument());
  });

  it("не перехватывает фокус: активным остаётся триггер", async () => {
    render(() => (
      <Tooltip openDelay={0}>
        <TooltipTrigger>Фокус</TooltipTrigger>
        <TooltipContent>Подсказка</TooltipContent>
      </Tooltip>
    ));

    const trigger = screen.getByRole("button", { name: "Фокус" });
    trigger.focus();
    await screen.findByRole("tooltip");

    expect(document.activeElement).toBe(trigger);
  });

  it("закрывается по Escape, не забирая фокус", async () => {
    render(() => (
      <Tooltip openDelay={0}>
        <TooltipTrigger>Escape</TooltipTrigger>
        <TooltipContent>Скрыть</TooltipContent>
      </Tooltip>
    ));

    const trigger = screen.getByRole("button", { name: "Escape" });
    trigger.focus();
    await screen.findByRole("tooltip");

    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument());
    expect(document.activeElement).toBe(trigger);
  });

  it("позволяет переопределить класс и пробрасывает атрибуты", async () => {
    render(() => (
      <Tooltip openDelay={0}>
        <TooltipTrigger data-testid="trigger">Триггер</TooltipTrigger>
        <TooltipContent class="custom-tooltip" data-testid="tooltip">
          Подсказка
        </TooltipContent>
      </Tooltip>
    ));

    fireEvent.focus(screen.getByTestId("trigger"));

    const tooltip = await screen.findByTestId("tooltip");
    expect(tooltip.className).toContain("custom-tooltip");
    expect(tooltip.className).toContain("rounded-md");
  });
});

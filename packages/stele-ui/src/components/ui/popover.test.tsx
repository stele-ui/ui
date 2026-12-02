import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "./popover";

/** Kobalte вешает слушатель pointerdown на документ через setTimeout(0). */
const nextTick = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("Popover", () => {
  it("открывается по триггеру и закрывается по Escape", async () => {
    render(() => (
      <Popover>
        <PopoverTrigger>Настройки</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Вид таблицы</PopoverTitle>
          <PopoverDescription>Плотность строк и видимые колонки.</PopoverDescription>
        </PopoverContent>
      </Popover>
    ));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    const trigger = screen.getByRole("button", { name: "Настройки" });
    fireEvent.click(trigger);

    const content = await screen.findByRole("dialog", { name: "Вид таблицы" });
    expect(content).toHaveAttribute("data-slot", "popover-content");
    expect(content.className).toContain("shadow-popover");
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("закрывается своей кнопкой и кликом мимо", async () => {
    render(() => (
      <div>
        <Popover defaultOpen>
          <PopoverTrigger>Открыть</PopoverTrigger>
          <PopoverContent>
            <PopoverTitle>Панель</PopoverTitle>
            <PopoverClose>Готово</PopoverClose>
          </PopoverContent>
        </Popover>
        <button type="button">Снаружи</button>
      </div>
    ));

    await screen.findByRole("dialog", { name: "Панель" });
    fireEvent.click(screen.getByRole("button", { name: "Готово" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("закрывается кликом по внешнему элементу", async () => {
    render(() => (
      <div>
        <Popover defaultOpen>
          <PopoverTrigger>Открыть</PopoverTrigger>
          <PopoverContent>
            <PopoverTitle>Внешний клик</PopoverTitle>
          </PopoverContent>
        </Popover>
        <button type="button">Снаружи</button>
      </div>
    ));

    await screen.findByRole("dialog", { name: "Внешний клик" });
    await nextTick();

    fireEvent.pointerDown(screen.getByRole("button", { name: "Снаружи" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("позволяет переопределить класс и пробрасывает атрибуты", async () => {
    render(() => (
      <Popover defaultOpen>
        <PopoverContent class="custom-popover" data-testid="popover">
          <PopoverTitle>Классы</PopoverTitle>
        </PopoverContent>
      </Popover>
    ));

    const content = await screen.findByTestId("popover");
    expect(content.className).toContain("custom-popover");
    expect(content.className).toContain("duration-fast");
  });

  it("собирает шапку из заголовка и описания", async () => {
    render(() => (
      <Popover defaultOpen>
        <PopoverContent>
          <PopoverHeader data-testid="header">
            <PopoverTitle>Вид таблицы</PopoverTitle>
            <PopoverDescription>Плотность строк и видимые колонки.</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
    ));

    const header = await screen.findByTestId("header");
    expect(header).toHaveAttribute("data-slot", "popover-header");
    expect(header.className).toContain("flex-col");
    // Доступное имя панели по-прежнему приходит из заголовка внутри шапки.
    expect(await screen.findByRole("dialog", { name: "Вид таблицы" })).toBeInTheDocument();
  });

  it("подставляет aria-label='Закрыть' для PopoverClose без текста", async () => {
    render(() => (
      <Popover defaultOpen>
        <PopoverContent>
          <PopoverTitle>Без текста</PopoverTitle>
          <PopoverClose />
        </PopoverContent>
      </Popover>
    ));

    await screen.findByRole("dialog", { name: "Без текста" });
    const closeBtn = screen.getByRole("button", { name: "Закрыть" });
    expect(closeBtn).toHaveAttribute("data-slot", "popover-close");
    expect(closeBtn).toHaveAttribute("aria-label", "Закрыть");
  });
});

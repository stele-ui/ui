import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "./sheet";

describe("Sheet", () => {
  it("рендерит панель справа с доступным именем", async () => {
    render(() => (
      <Sheet defaultOpen>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Фильтры</SheetTitle>
            <SheetDescription>Отбор задач по статусу и меткам.</SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>
    ));

    const sheet = await screen.findByRole("dialog", { name: "Фильтры" });

    expect(sheet).toHaveAttribute("data-slot", "sheet-content");
    expect(sheet).toHaveAttribute("data-side", "right");
    expect(sheet).toHaveAttribute("aria-modal", "true");
    expect(sheet.className).toContain("shadow-overlay");
    expect(sheet.className).toContain("transition-transform");
    expect(sheet.className).toContain("starting:translate-x-full");
    expect(sheet).toHaveAccessibleDescription("Отбор задач по статусу и меткам.");
  });

  it("переключает сторону выезда", async () => {
    render(() => (
      <Sheet defaultOpen>
        <SheetContent side="left">
          <SheetTitle>Слева</SheetTitle>
        </SheetContent>
      </Sheet>
    ));

    const sheet = await screen.findByRole("dialog", { name: "Слева" });
    expect(sheet).toHaveAttribute("data-side", "left");
    expect(sheet.className).toContain("left-0");
    expect(sheet.className).toContain("starting:-translate-x-full");
  });

  it.each([
    ["right", "half", "md:w-1/2"],
    ["bottom", "wide", "md:h-[80dvh]"],
  ] as const)("учитывает ось и размер для стороны %s", async (side, size, dimension) => {
    render(() => (
      <Sheet defaultOpen>
        <SheetContent side={side} size={size}>
          <SheetTitle>Размер панели</SheetTitle>
        </SheetContent>
      </Sheet>
    ));

    const sheet = await screen.findByRole("dialog", { name: "Размер панели" });
    expect(sheet).toHaveAttribute("data-size", size);
    expect(sheet.className).toContain(dimension);
  });

  it("открывается триггером и закрывается кнопкой", async () => {
    render(() => (
      <Sheet>
        <SheetTrigger>Открыть панель</SheetTrigger>
        <SheetContent side="bottom">
          <SheetTitle>Панель</SheetTitle>
        </SheetContent>
      </Sheet>
    ));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Открыть панель" }));
    await screen.findByRole("dialog", { name: "Панель" });

    fireEvent.click(screen.getByRole("button", { name: "Закрыть" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("закрывается своей кнопкой в подвале", async () => {
    render(() => (
      <Sheet defaultOpen>
        <SheetContent>
          <SheetTitle>Подвал</SheetTitle>
          <SheetClose>Готово</SheetClose>
        </SheetContent>
      </Sheet>
    ));

    await screen.findByRole("dialog", { name: "Подвал" });
    fireEvent.click(screen.getByRole("button", { name: "Готово" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("закрывается по Escape", async () => {
    render(() => (
      <Sheet defaultOpen>
        <SheetContent>
          <SheetTitle>Escape</SheetTitle>
        </SheetContent>
      </Sheet>
    ));

    await screen.findByRole("dialog", { name: "Escape" });
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("можно отключить крестик", async () => {
    render(() => (
      <Sheet defaultOpen>
        <SheetContent showCloseButton={false}>
          <SheetTitle>Без крестика</SheetTitle>
        </SheetContent>
      </Sheet>
    ));

    await screen.findByRole("dialog", { name: "Без крестика" });
    expect(screen.queryByRole("button", { name: "Закрыть" })).not.toBeInTheDocument();
  });

  it("позволяет переопределить класс и пробрасывает атрибуты", async () => {
    render(() => (
      <Sheet defaultOpen>
        <SheetContent class="w-96 custom-sheet" data-testid="sheet">
          <SheetTitle>Классы</SheetTitle>
        </SheetContent>
      </Sheet>
    ));

    const sheet = await screen.findByTestId("sheet");
    expect(sheet.className).toContain("custom-sheet");
    expect(sheet.className).toContain("w-96");
  });
});

import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog";

/** Kobalte вешает слушатель pointerdown на документ через setTimeout(0) — даём ему сработать. */
const nextTick = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("Dialog", () => {
  it.each([
    ["default", "max-w-lg"],
    ["medium", "max-w-2xl"],
    ["wide", "max-w-5xl"],
  ] as const)("применяет размер %s к панели", async (size, width) => {
    render(() => (
      <Dialog defaultOpen>
        <DialogContent size={size}>
          <DialogTitle>Размер панели</DialogTitle>
        </DialogContent>
      </Dialog>
    ));

    const panel = await screen.findByRole("dialog", { name: "Размер панели" });
    expect(panel).toHaveAttribute("data-size", size);
    expect(panel.className).toContain(width);
  });

  it("рендерит модалку с доступным именем из заголовка", async () => {
    render(() => (
      <Dialog defaultOpen>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Удалить файл</DialogTitle>
            <DialogDescription>Файл исчезнет безвозвратно.</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    ));

    const dialog = await screen.findByRole("dialog", { name: "Удалить файл" });

    expect(dialog).toHaveAttribute("data-slot", "dialog-content");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleDescription("Файл исчезнет безвозвратно.");
  });

  it("открывается кликом по триггеру и закрывается крестиком", async () => {
    render(() => (
      <Dialog>
        <DialogTrigger>Открыть</DialogTrigger>
        <DialogContent>
          <DialogTitle>Форма</DialogTitle>
        </DialogContent>
      </Dialog>
    ));

    const trigger = screen.getByRole("button", { name: "Открыть" });
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(trigger);
    await screen.findByRole("dialog", { name: "Форма" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(screen.getByRole("button", { name: "Закрыть" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("возвращает фокус на триггер после закрытия", async () => {
    render(() => (
      <Dialog>
        <DialogTrigger>Открыть</DialogTrigger>
        <DialogContent>
          <DialogTitle>Фокус</DialogTitle>
          <DialogFooter>
            <DialogClose>Понятно</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    ));

    const trigger = screen.getByRole("button", { name: "Открыть" });
    fireEvent.click(trigger);
    await screen.findByRole("dialog", { name: "Фокус" });

    fireEvent.click(screen.getByRole("button", { name: "Понятно" }));
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it("закрывается по Escape", async () => {
    render(() => (
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>Escape</DialogTitle>
        </DialogContent>
      </Dialog>
    ));

    await screen.findByRole("dialog", { name: "Escape" });
    fireEvent.keyDown(document, { key: "Escape" });

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("закрывается по клику на подложку", async () => {
    render(() => (
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>Подложка</DialogTitle>
        </DialogContent>
      </Dialog>
    ));

    await screen.findByRole("dialog", { name: "Подложка" });
    const overlay = document.querySelector('[data-slot="dialog-overlay"]');
    expect(overlay).not.toBeNull();

    await nextTick();
    fireEvent.pointerDown(overlay as Element);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("сообщает о смене состояния через onOpenChange", async () => {
    const onOpenChange = vi.fn();
    render(() => (
      <Dialog onOpenChange={onOpenChange}>
        <DialogTrigger>Открыть</DialogTrigger>
        <DialogContent>
          <DialogTitle>Состояние</DialogTitle>
        </DialogContent>
      </Dialog>
    ));

    fireEvent.click(screen.getByRole("button", { name: "Открыть" }));
    await screen.findByRole("dialog", { name: "Состояние" });

    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it("позволяет переопределить класс и пробрасывает атрибуты", async () => {
    render(() => (
      <Dialog defaultOpen>
        <DialogContent class="custom-panel" data-testid="panel">
          <DialogHeader class="custom-header">
            <DialogTitle>Классы</DialogTitle>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    ));

    const panel = await screen.findByTestId("panel");
    expect(panel.className).toContain("custom-panel");
    expect(panel.className).toContain("shadow-overlay");
    expect(document.querySelector('[data-slot="dialog-header"]')?.className).toContain(
      "custom-header",
    );
  });

  it("рендерит кнопку закрытия в подвале при showCloseButton={true}", async () => {
    render(() => (
      <Dialog defaultOpen>
        <DialogContent showCloseButton={false}>
          <DialogTitle>Подвал с закрытием</DialogTitle>
          <DialogFooter showCloseButton>
            <button type="button">Сохранить</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    ));

    await screen.findByRole("dialog", { name: "Подвал с закрытием" });
    const footer = document.querySelector('[data-slot="dialog-footer"]');
    const closeBtn = screen.getByRole("button", { name: "Закрыть" });
    expect(footer).toContainElement(closeBtn);
    expect(closeBtn).toHaveAttribute("data-slot", "dialog-close");

    fireEvent.click(closeBtn);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});

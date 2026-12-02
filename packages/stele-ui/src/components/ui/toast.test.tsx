import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { Toaster, toast } from "./toast";

describe("Toast", () => {
  afterEach(() => {
    // Хранилище уведомлений общее на модуль — иначе тесты влияют друг на друга.
    toast.clear();
  });

  it("показывает уведомление с заголовком и описанием", async () => {
    render(() => <Toaster />);

    toast({ title: "Сохранено", description: "Черновик обновлён", variant: "success" });

    expect(await screen.findByText("Сохранено")).toHaveAttribute("data-slot", "toast-title");
    expect(screen.getByText("Черновик обновлён")).toHaveAttribute("data-slot", "toast-description");

    const card = document.querySelector("[data-slot=toast]");
    expect(card).toHaveAttribute("role", "status");
    expect(card).toHaveAttribute("aria-live", "assertive");
    expect(card).toHaveAttribute("data-variant", "success");
  });

  it("озвучивает фоновое уведомление вежливо", async () => {
    render(() => <Toaster />);

    toast({ title: "Индекс обновлён", priority: "low" });

    await screen.findByText("Индекс обновлён");
    expect(document.querySelector("[data-slot=toast]")).toHaveAttribute("aria-live", "polite");
  });

  it("закрывается кнопкой с доступным именем", async () => {
    render(() => <Toaster />);

    toast({ title: "Удалено" });
    await screen.findByText("Удалено");

    fireEvent.click(screen.getByRole("button", { name: "Закрыть уведомление" }));

    await waitFor(() => expect(screen.queryByText("Удалено")).toBeNull());
  });

  it("закрывается по Escape", async () => {
    render(() => <Toaster />);

    toast({ title: "Черновик" });
    const title = await screen.findByText("Черновик");
    const card = title.closest("[data-slot=toast]");
    expect(card).not.toBeNull();

    fireEvent.keyDown(card as Element, { key: "Escape" });

    await waitFor(() => expect(screen.queryByText("Черновик")).toBeNull());
  });

  it("позволяет закрыть уведомление по id", async () => {
    render(() => <Toaster />);

    const id = toast({ title: "Временное" });
    await screen.findByText("Временное");

    toast.dismiss(id);

    await waitFor(() => expect(screen.queryByText("Временное")).toBeNull());
  });

  it("рисует свой контейнер и переопределяется классом снаружи", () => {
    render(() => <Toaster class="custom-toaster" label="Системные сообщения" />);

    const toaster = screen.getByRole("region", { name: "Системные сообщения" });
    expect(toaster).toHaveAttribute("data-slot", "toaster");
    expect(toaster.className).toContain("custom-toaster");
    expect(toaster.className).toContain("fixed");
  });

  it("не показывает уведомление без вызова toast", () => {
    render(() => <Toaster />);

    expect(document.querySelector("[data-slot=toast]")).toBeNull();
  });

  it("поддерживает свою иконку и отказ от неё", async () => {
    render(() => <Toaster />);

    toast({ title: "Без иконки", icon: null });
    await screen.findByText("Без иконки");

    expect(document.querySelector("[data-slot=toast-icon]")).toBeNull();
  });

  it("рендерит действие и переопределяет подпись кнопки закрытия", async () => {
    render(() => <Toaster />);

    toast({
      title: "Письмо отправлено",
      action: <button type="button">Отменить</button>,
      closeLabel: "Close notification",
    });

    await screen.findByText("Письмо отправлено");

    const actionSlot = document.querySelector("[data-slot=toast-action]");
    expect(actionSlot).not.toBeNull();
    expect(screen.getByRole("button", { name: "Отменить" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Close notification" })).toHaveAttribute(
      "data-slot",
      "toast-close",
    );
  });

  it("скрывает уведомление по таймеру, но не трогает persistent", async () => {
    render(() => <Toaster />);

    toast({ title: "Исчезнет", duration: 40 });
    await screen.findByText("Исчезнет");
    await waitFor(() => expect(screen.queryByText("Исчезнет")).toBeNull(), { timeout: 2000 });

    toast({ title: "Останется", duration: 40, persistent: true });
    await screen.findByText("Останется");
    await new Promise((resolve) => setTimeout(resolve, 120));

    expect(screen.getByText("Останется")).toBeInTheDocument();
  });
});

import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./alert-dialog";

/** Kobalte вешает слушатель pointerdown на документ через setTimeout(0). */
const nextTick = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("AlertDialog", () => {
  it("рендерит alertdialog с именем и описанием", async () => {
    render(() => (
      <AlertDialog defaultOpen>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить файл?</AlertDialogTitle>
            <AlertDialogDescription>Файл исчезнет безвозвратно.</AlertDialogDescription>
          </AlertDialogHeader>
        </AlertDialogContent>
      </AlertDialog>
    ));

    const dialog = await screen.findByRole("alertdialog", { name: "Удалить файл?" });

    expect(dialog).toHaveAttribute("data-slot", "alert-dialog-content");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleDescription("Файл исчезнет безвозвратно.");
  });

  it("закрывается только выбором действия", async () => {
    render(() => (
      <AlertDialog>
        <AlertDialogTrigger>Удалить</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Удалить файл?</AlertDialogTitle>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction variant="destructive">Удалить</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    ));

    fireEvent.click(screen.getByRole("button", { name: "Удалить" }));
    await screen.findByRole("alertdialog", { name: "Удалить файл?" });

    fireEvent.click(screen.getByRole("button", { name: "Отмена" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
  });

  it("не закрывается по клику мимо", async () => {
    render(() => (
      <AlertDialog defaultOpen>
        <AlertDialogContent>
          <AlertDialogTitle>Требуется решение</AlertDialogTitle>
          <AlertDialogFooter>
            <AlertDialogAction>Понятно</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    ));

    await screen.findByRole("alertdialog", { name: "Требуется решение" });
    const overlay = document.querySelector('[data-slot="alert-dialog-overlay"]');
    expect(overlay).not.toBeNull();

    await nextTick();
    fireEvent.pointerDown(overlay as Element);
    await nextTick();

    expect(screen.getByRole("alertdialog", { name: "Требуется решение" })).toBeInTheDocument();
  });

  it("закрывается по Escape", async () => {
    render(() => (
      <AlertDialog defaultOpen>
        <AlertDialogContent>
          <AlertDialogTitle>Escape</AlertDialogTitle>
        </AlertDialogContent>
      </AlertDialog>
    ));

    await screen.findByRole("alertdialog", { name: "Escape" });
    fireEvent.keyDown(document, { key: "Escape" });

    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
  });

  it("вызывает onClick действия перед закрытием", async () => {
    const onClick = vi.fn();
    render(() => (
      <AlertDialog defaultOpen>
        <AlertDialogContent>
          <AlertDialogTitle>Подтверждение</AlertDialogTitle>
          <AlertDialogFooter>
            <AlertDialogAction onClick={onClick}>Подтвердить</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    ));

    fireEvent.click(await screen.findByRole("button", { name: "Подтвердить" }));

    expect(onClick).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
  });

  it("позволяет переопределить класс и пробрасывает атрибуты", async () => {
    render(() => (
      <AlertDialog defaultOpen>
        <AlertDialogContent class="custom-alert" data-testid="alert">
          <AlertDialogTitle>Классы</AlertDialogTitle>
          <AlertDialogFooter class="custom-footer">
            <AlertDialogCancel>Ок</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    ));

    const alert = await screen.findByTestId("alert");
    expect(alert.className).toContain("custom-alert");
    expect(alert.className).toContain("shadow-overlay");
    expect(document.querySelector('[data-slot="alert-dialog-footer"]')?.className).toContain(
      "custom-footer",
    );
  });

  it("показывает медальон под иконку", async () => {
    render(() => (
      <AlertDialog defaultOpen>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia data-testid="media" class="custom-media">
              <span aria-hidden="true">!</span>
            </AlertDialogMedia>
            <AlertDialogTitle>Удалить проект?</AlertDialogTitle>
          </AlertDialogHeader>
        </AlertDialogContent>
      </AlertDialog>
    ));

    const media = await screen.findByTestId("media");
    expect(media).toHaveAttribute("data-slot", "alert-dialog-media");
    expect(media.className).toContain("bg-muted");
    expect(media.className).toContain("custom-media");
    // Медальон не ломает доступное имя диалога из заголовка.
    expect(await screen.findByRole("alertdialog", { name: "Удалить проект?" })).toBeInTheDocument();
  });

  it("поддерживает размер size='sm' и проставляет data-size", async () => {
    render(() => (
      <AlertDialog defaultOpen>
        <AlertDialogContent size="sm" data-testid="small-alert">
          <AlertDialogTitle>Компактный диалог</AlertDialogTitle>
        </AlertDialogContent>
      </AlertDialog>
    ));

    const alert = await screen.findByTestId("small-alert");
    expect(alert).toHaveAttribute("data-size", "sm");
    expect(alert.className).toContain("sm:max-w-sm");
    expect(alert.className).not.toContain("sm:max-w-lg");
  });
});

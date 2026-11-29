import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "./drawer";

describe("Drawer", () => {
  it("рендерит панель с заголовком и доступным именем", async () => {
    render(() => (
      <Drawer initialOpen>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Корзина</DrawerTitle>
            <DrawerDescription>Три компонента готовы к удалению.</DrawerDescription>
          </DrawerHeader>
        </DrawerContent>
      </Drawer>
    ));

    const drawer = await screen.findByRole("dialog", { name: "Корзина" });

    expect(drawer).toHaveAttribute("data-slot", "drawer-content");
    expect(drawer.className).toContain("shadow-overlay");
    expect(drawer.className).toContain("transition-transform");
    expect(drawer).toHaveAccessibleDescription("Три компонента готовы к удалению.");
    expect(document.querySelector('[data-slot="drawer-handle"]')).not.toBeNull();
  });

  it("открывается триггером и закрывается кнопкой", async () => {
    render(() => (
      <Drawer>
        <DrawerTrigger>Открыть корзину</DrawerTrigger>
        <DrawerContent>
          <DrawerTitle>Корзина</DrawerTitle>
          <DrawerFooter>
            <DrawerClose>Закрыть</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    ));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Открыть корзину" }));
    await screen.findByRole("dialog", { name: "Корзина" });

    fireEvent.click(screen.getByRole("button", { name: "Закрыть" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("подложка закрывает ящик", async () => {
    render(() => (
      <Drawer initialOpen>
        <DrawerContent>
          <DrawerTitle>Подложка</DrawerTitle>
        </DrawerContent>
      </Drawer>
    ));

    await screen.findByRole("dialog", { name: "Подложка" });
    const overlay = document.querySelector('[data-slot="drawer-overlay"]');
    expect(overlay).not.toBeNull();

    fireEvent.pointerDown(overlay as Element, { pointerType: "mouse" });
    fireEvent.pointerUp(overlay as Element, { pointerType: "mouse" });
    fireEvent.click(overlay as Element);

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("позволяет переопределить класс и пробрасывает атрибуты", async () => {
    render(() => (
      <Drawer initialOpen>
        <DrawerContent class="custom-drawer" data-testid="drawer">
          <DrawerTitle>Классы</DrawerTitle>
        </DrawerContent>
      </Drawer>
    ));

    const drawer = await screen.findByTestId("drawer");
    expect(drawer.className).toContain("custom-drawer");
    expect(drawer.className).toContain("rounded-t-lg");
  });
});

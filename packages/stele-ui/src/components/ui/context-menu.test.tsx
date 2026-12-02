import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuItemIndicator,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "./context-menu";
import { Dialog, DialogContent, DialogTitle } from "./dialog";

/**
 * Kobalte не поддерживает `defaultOpen` у контекстного меню: оно всегда
 * раскрывается событием `contextmenu` от своей области.
 */
async function openMenu() {
  fireEvent.contextMenu(screen.getByText("Область предпросмотра"));
  return screen.findByRole("menu");
}

/** Активный пункт меню — тот, что помечен data-highlighted. */
function highlighted() {
  return document.querySelector("[role^='menuitem'][data-highlighted]");
}

describe("ContextMenu", () => {
  it("раскрывается правым кликом и закрывается по Escape", async () => {
    render(() => (
      <ContextMenu>
        <ContextMenuTrigger>Область предпросмотра</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Копировать</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    ));

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    const menu = await openMenu();
    expect(menu).toHaveAttribute("data-slot", "context-menu-content");
    expect(menu.className).toContain("shadow-popover");
    expect(menu.className).toContain("z-(--z-popover)");
    expect(screen.getByText("Область предпросмотра")).toHaveAttribute(
      "data-slot",
      "context-menu-trigger",
    );

    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  });

  it("раскрывается с клавиатуры по Shift+F10", async () => {
    render(() => (
      <ContextMenu>
        <ContextMenuTrigger>Область предпросмотра</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Копировать</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    ));

    const trigger = screen.getByText("Область предпросмотра");

    // Область обязана быть фокусируемой: иначе до Shift+F10 в браузере не добраться.
    expect(trigger).toHaveAttribute("tabindex", "0");
    trigger.focus();
    expect(document.activeElement).toBe(trigger);

    fireEvent.keyDown(trigger, {
      key: "F10",
      shiftKey: true,
    });

    expect(await screen.findByRole("menu")).toBeInTheDocument();
  });

  it("ходит стрелками, Home и End и ищет по первой букве", async () => {
    render(() => (
      <ContextMenu>
        <ContextMenuTrigger>Область предпросмотра</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Копировать</ContextMenuItem>
          <ContextMenuItem>Дублировать</ContextMenuItem>
          <ContextMenuItem>Архивировать</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    ));

    const menu = await openMenu();

    fireEvent.keyDown(menu, { key: "ArrowDown" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Копировать"));

    fireEvent.keyDown(menu, { key: "ArrowDown" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Дублировать"));

    fireEvent.keyDown(menu, { key: "End" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Архивировать"));

    fireEvent.keyDown(menu, { key: "Home" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Копировать"));

    // Typeahead работает при фокусе на панели — в браузере она получает его при открытии.
    menu.focus();
    fireEvent.keyDown(menu, { key: "Д" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Дублировать"));
  });

  it("выбирает пункт мышью и не выбирает disabled", async () => {
    const onSelect = vi.fn();
    const onDisabledSelect = vi.fn();

    render(() => (
      <ContextMenu>
        <ContextMenuTrigger>Область предпросмотра</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem onSelect={onSelect}>
            Копировать
            <ContextMenuShortcut>⌘C</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem disabled onSelect={onDisabledSelect}>
            Архивировать
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    ));

    await openMenu();

    fireEvent.pointerUp(screen.getByRole("menuitem", { name: /Копировать/ }), { button: 0 });
    expect(onSelect).toHaveBeenCalledTimes(1);

    const disabled = screen.getByRole("menuitem", { name: "Архивировать" });
    expect(disabled).toHaveAttribute("aria-disabled", "true");
    fireEvent.pointerUp(disabled, { button: 0 });
    expect(onDisabledSelect).not.toHaveBeenCalled();

    expect(screen.getByText("⌘C")).toHaveAttribute("data-slot", "context-menu-shortcut");
  });

  it("переключает флажок и радио-группу", async () => {
    const [checked, setChecked] = createSignal(false);
    const [zoom, setZoom] = createSignal("100");

    render(() => (
      <ContextMenu>
        <ContextMenuTrigger>Область предпросмотра</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuCheckboxItem checked={checked()} onChange={setChecked}>
            <ContextMenuItemIndicator>
              <span aria-hidden="true">✓</span>
            </ContextMenuItemIndicator>
            Показывать сетку
          </ContextMenuCheckboxItem>
          <ContextMenuGroup>
            <ContextMenuLabel>Масштаб</ContextMenuLabel>
            <ContextMenuRadioGroup value={zoom()} onChange={setZoom}>
              <ContextMenuRadioItem value="100">100 %</ContextMenuRadioItem>
              <ContextMenuRadioItem value="200">200 %</ContextMenuRadioItem>
            </ContextMenuRadioGroup>
          </ContextMenuGroup>
        </ContextMenuContent>
      </ContextMenu>
    ));

    await openMenu();

    const checkbox = screen.getByRole("menuitemcheckbox", { name: "Показывать сетку" });
    fireEvent.pointerUp(checkbox, { button: 0 });
    await waitFor(() => expect(checkbox).toHaveAttribute("aria-checked", "true"));

    const double = screen.getByRole("menuitemradio", { name: "200 %" });
    fireEvent.pointerUp(double, { button: 0 });
    await waitFor(() => expect(double).toHaveAttribute("aria-checked", "true"));
    expect(screen.getByRole("menuitemradio", { name: "100 %" })).toHaveAttribute(
      "aria-checked",
      "false",
    );

    expect(screen.getByText("Масштаб")).toHaveAttribute("data-slot", "context-menu-label");
  });

  it("отделяет группы разделителем", async () => {
    render(() => (
      <ContextMenu>
        <ContextMenuTrigger>Область предпросмотра</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Копировать</ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem>Удалить</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    ));

    await openMenu();
    expect(screen.getByRole("separator")).toHaveAttribute(
      "data-slot",
      "context-menu-separator",
    );
  });

  it("раскрывает подменю", async () => {
    render(() => (
      <ContextMenu>
        <ContextMenuTrigger>Область предпросмотра</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuSub>
            <ContextMenuSubTrigger icon={<span>↗</span>}>Экспорт</ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem icon={<span>↧</span>}>В PNG</ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuContent>
      </ContextMenu>
    ));

    const menu = await openMenu();

    fireEvent.keyDown(menu, { key: "ArrowDown" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Экспорт"));

    fireEvent.keyDown(highlighted() as Element, { key: "ArrowRight" });

    await waitFor(() => expect(screen.getAllByRole("menu")).toHaveLength(2));
    const item = screen.getByRole("menuitem", { name: "В PNG" });
    expect(item).toHaveAttribute("data-slot", "context-menu-item");
    expect(menu).not.toContainElement(item);
  });

  it("позволяет переопределить класс и пробрасывает атрибуты", async () => {
    render(() => (
      <ContextMenu>
        <ContextMenuTrigger class="custom-area" data-testid="area">
          Область предпросмотра
        </ContextMenuTrigger>
        <ContextMenuContent class="custom-menu" data-testid="menu">
          <ContextMenuItem class="custom-item">Пункт</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    ));

    expect(screen.getByTestId("area").className).toContain("custom-area");

    const menu = await openMenu();
    expect(menu).toHaveAttribute("data-testid", "menu");
    expect(menu.className).toContain("custom-menu");
    expect(screen.getByText("Пункт").className).toContain("custom-item");
  });

  it("не проваливается под подложку диалога", async () => {
    render(() => (
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>Диалог с контекстным меню</DialogTitle>
          <ContextMenu>
            <ContextMenuTrigger>Область предпросмотра</ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem>Копировать</ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        </DialogContent>
      </Dialog>
    ));

    const dialog = await screen.findByRole("dialog", { name: "Диалог с контекстным меню" });
    expect(dialog.className).toContain("z-(--z-overlay)");

    const menu = await openMenu();

    expect(menu.className).toContain("z-(--z-popover)");
    expect(menu.closest('[aria-hidden="true"]')).toBeNull();
  });

  it("поддерживает опасный вариант и отступ под иконку", async () => {
    render(() => (
      <ContextMenu>
        <ContextMenuTrigger>Область предпросмотра</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem variant="destructive" data-testid="danger">
            Удалить
          </ContextMenuItem>
          <ContextMenuItem inset data-testid="inset">
            С отступом
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    ));

    await openMenu();

    const danger = screen.getByTestId("danger");
    expect(danger.className).toContain("text-destructive");
    expect(danger).toHaveAttribute("data-variant", "destructive");

    const inset = screen.getByTestId("inset");
    expect(inset.className).toContain("pl-8");
    expect(inset).toHaveAttribute("data-inset", "");
  });

  it("поддерживает inset у ContextMenuLabel и ContextMenuSubTrigger", async () => {
    render(() => (
      <ContextMenu>
        <ContextMenuTrigger>Область предпросмотра</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuGroup>
            <ContextMenuLabel inset data-testid="inset-label">
              Раздел
            </ContextMenuLabel>
            <ContextMenuSub>
              <ContextMenuSubTrigger inset data-testid="inset-sub">
                Ещё
              </ContextMenuSubTrigger>
              <ContextMenuSubContent>
                <ContextMenuItem>Пункт</ContextMenuItem>
              </ContextMenuSubContent>
            </ContextMenuSub>
          </ContextMenuGroup>
        </ContextMenuContent>
      </ContextMenu>
    ));

    await openMenu();

    const label = screen.getByTestId("inset-label");
    expect(label).toHaveAttribute("data-inset", "");
    expect(label.className).toContain("pl-8");

    const sub = screen.getByTestId("inset-sub");
    expect(sub).toHaveAttribute("data-inset", "");
    expect(sub.className).toContain("pl-8");
  });
});

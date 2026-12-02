import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { Dialog, DialogContent, DialogTitle } from "./dialog";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuGroup,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuItemIndicator,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./dropdown-menu";

/** Открывает меню и возвращает панель. Kobalte открывает меню по pointerdown. */
async function openMenu() {
  fireEvent.pointerDown(screen.getByRole("button", { name: "Действия" }), { button: 0 });
  return screen.findByRole("menu");
}

/** Активный пункт меню — тот, что помечен data-highlighted. */
function highlighted() {
  return document.querySelector('[role="menuitem"][data-highlighted], [role="menuitemcheckbox"][data-highlighted], [role="menuitemradio"][data-highlighted]');
}

describe("DropdownMenu", () => {
  it("открывается по клику и закрывается по Escape", async () => {
    render(() => (
      <DropdownMenu>
        <DropdownMenuTrigger>Действия</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Копировать</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ));

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    const menu = await openMenu();
    expect(menu).toHaveAttribute("data-slot", "dropdown-menu-content");
    expect(menu.className).toContain("shadow-popover");
    expect(menu.className).toContain("z-(--z-popover)");

    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  });

  it("ходит стрелками, Home и End", async () => {
    render(() => (
      <DropdownMenu defaultOpen>
        <DropdownMenuContent>
          <DropdownMenuItem>Копировать</DropdownMenuItem>
          <DropdownMenuItem>Дублировать</DropdownMenuItem>
          <DropdownMenuItem>Архивировать</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ));

    const menu = await screen.findByRole("menu");

    fireEvent.keyDown(menu, { key: "ArrowDown" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Копировать"));

    fireEvent.keyDown(menu, { key: "ArrowDown" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Дублировать"));

    fireEvent.keyDown(menu, { key: "End" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Архивировать"));

    fireEvent.keyDown(menu, { key: "Home" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Копировать"));

    fireEvent.keyDown(menu, { key: "ArrowUp" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Архивировать"));
  });

  it("находит пункт по первой букве", async () => {
    render(() => (
      <DropdownMenu defaultOpen>
        <DropdownMenuContent>
          <DropdownMenuItem>Копировать</DropdownMenuItem>
          <DropdownMenuItem>Дублировать</DropdownMenuItem>
          <DropdownMenuItem>Архивировать</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ));

    const menu = await screen.findByRole("menu");
    // В браузере панель получает фокус при открытии; в jsdom фокусируем вручную.
    menu.focus();

    fireEvent.keyDown(menu, { key: "Д" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Дублировать"));
  });

  it("выбирает пункт мышью и с клавиатуры", async () => {
    const onSelect = vi.fn();
    render(() => (
      <DropdownMenu defaultOpen>
        <DropdownMenuContent>
          <DropdownMenuItem onSelect={onSelect}>
            Копировать
            <DropdownMenuShortcut>⌘C</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ));

    const menu = await screen.findByRole("menu");

    fireEvent.keyDown(menu, { key: "ArrowDown" });
    fireEvent.keyDown(highlighted() as Element, { key: "Enter" });

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.getByText("⌘C")).toHaveAttribute("data-slot", "dropdown-menu-shortcut");
  });

  it("не выбирает disabled-пункт", async () => {
    const onSelect = vi.fn();
    render(() => (
      <DropdownMenu defaultOpen>
        <DropdownMenuContent>
          <DropdownMenuItem disabled onSelect={onSelect}>
            Архивировать
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ));

    await screen.findByRole("menu");
    const item = screen.getByRole("menuitem", { name: "Архивировать" });

    expect(item).toHaveAttribute("aria-disabled", "true");
    expect(item).toHaveAttribute("data-disabled");

    fireEvent.pointerUp(item, { button: 0 });
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("переключает флажок и радио-группу", async () => {
    const [checked, setChecked] = createSignal(false);
    const [density, setDensity] = createSignal("compact");

    render(() => (
      <DropdownMenu defaultOpen>
        <DropdownMenuContent>
          <DropdownMenuCheckboxItem checked={checked()} onChange={setChecked}>
            <DropdownMenuItemIndicator>
              <span aria-hidden="true">✓</span>
            </DropdownMenuItemIndicator>
            Показывать сетку
          </DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
          <DropdownMenuRadioGroup value={density()} onChange={setDensity}>
            <DropdownMenuRadioItem value="compact">Компактно</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="normal">Обычно</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    ));

    await screen.findByRole("menu");

    const checkbox = screen.getByRole("menuitemcheckbox", { name: "Показывать сетку" });
    expect(checkbox).toHaveAttribute("aria-checked", "false");

    fireEvent.pointerUp(checkbox, { button: 0 });
    await waitFor(() => expect(checkbox).toHaveAttribute("aria-checked", "true"));
    expect(checkbox).toHaveAttribute("data-checked");

    const normal = screen.getByRole("menuitemradio", { name: "Обычно" });
    fireEvent.pointerUp(normal, { button: 0 });

    await waitFor(() => expect(normal).toHaveAttribute("aria-checked", "true"));
    expect(screen.getByRole("menuitemradio", { name: "Компактно" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
  });

  it("отделяет группы разделителем и заголовком", async () => {
    render(() => (
      <DropdownMenu defaultOpen>
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Файл</DropdownMenuLabel>
            <DropdownMenuItem>Открыть</DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem>Удалить</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ));

    await screen.findByRole("menu");

    expect(screen.getByRole("separator")).toHaveAttribute("data-slot", "dropdown-menu-separator");
    expect(screen.getByText("Файл")).toHaveAttribute("data-slot", "dropdown-menu-label");
  });

  it("раскрывает подменю с клавиатуры", async () => {
    render(() => (
      <DropdownMenu defaultOpen>
        <DropdownMenuContent>
          <DropdownMenuItem>Копировать</DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Экспорт</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem>В PNG</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuContent>
      </DropdownMenu>
    ));

    const menu = await screen.findByRole("menu");

    fireEvent.keyDown(menu, { key: "ArrowDown" });
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Экспорт"));

    fireEvent.keyDown(highlighted() as Element, { key: "ArrowRight" });

    await waitFor(() => expect(screen.getAllByRole("menu")).toHaveLength(2));
    const item = screen.getByRole("menuitem", { name: "В PNG" });
    expect(item).toHaveAttribute("data-slot", "dropdown-menu-item");
    expect(menu).not.toContainElement(item);
  });

  it("позволяет переопределить класс и пробрасывает атрибуты", async () => {
    render(() => (
      <DropdownMenu defaultOpen>
        <DropdownMenuContent class="custom-menu" data-testid="menu">
          <DropdownMenuItem class="custom-item" data-testid="item">
            Пункт
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ));

    const menu = await screen.findByTestId("menu");
    expect(menu.className).toContain("custom-menu");

    const item = screen.getByTestId("item");
    expect(item.className).toContain("custom-item");
    expect(item.className).toContain("rounded-md");
  });

  it("не проваливается под подложку диалога", async () => {
    render(() => (
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>Диалог с меню</DialogTitle>
          <DropdownMenu>
            <DropdownMenuTrigger>Действия</DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Дублировать</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </DialogContent>
      </Dialog>
    ));

    const dialog = await screen.findByRole("dialog", { name: "Диалог с меню" });
    expect(dialog.className).toContain("z-(--z-overlay)");

    const menu = await openMenu();

    expect(menu.className).toContain("z-(--z-popover)");
    // Меню — верхний слой: диалог не должен прятать его от скринридера.
    expect(menu.closest('[aria-hidden="true"]')).toBeNull();
  });

  it("поддерживает опасный вариант и отступ под иконку", async () => {
    render(() => (
      <DropdownMenu defaultOpen>
        <DropdownMenuContent>
          <DropdownMenuItem variant="destructive" data-testid="danger">
            Удалить проект
          </DropdownMenuItem>
          <DropdownMenuItem inset data-testid="inset">
            С отступом
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ));

    const danger = await screen.findByTestId("danger");
    expect(danger.className).toContain("text-destructive");
    expect(danger).toHaveAttribute("data-variant", "destructive");

    // `inset` сдвигает текст на место галочки — строки в меню выравниваются.
    const inset = screen.getByTestId("inset");
    expect(inset.className).toContain("pl-8");
    expect(inset).toHaveAttribute("data-inset", "");
  });

  it("поддерживает inset у DropdownMenuLabel и DropdownMenuSubTrigger", async () => {
    render(() => (
      <DropdownMenu defaultOpen>
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuLabel inset data-testid="inset-label">
              Раздел
            </DropdownMenuLabel>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger inset data-testid="inset-sub">
                Ещё
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem>Пункт</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    ));

    const label = await screen.findByTestId("inset-label");
    expect(label).toHaveAttribute("data-inset", "");
    expect(label.className).toContain("pl-8");

    const sub = screen.getByTestId("inset-sub");
    expect(sub).toHaveAttribute("data-inset", "");
    expect(sub.className).toContain("pl-8");
  });
});

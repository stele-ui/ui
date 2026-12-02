import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarItemIndicator,
  MenubarLabel,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "./menubar";

/** Открывает меню строки по её триггеру. Kobalte открывает меню по pointerdown. */
async function openMenu(name: string) {
  fireEvent.pointerDown(screen.getByRole("menuitem", { name }), { button: 0 });
  return screen.findByRole("menu");
}

/**
 * Активный пункт открытого меню. Ищем внутри панели: у строки меню свои
 * элементы с ролью `menuitem`, и они тоже получают `data-highlighted`.
 */
function highlighted() {
  return document.querySelector(
    "[data-slot='menubar-content'] [role^='menuitem'][data-highlighted]",
  );
}

function MenubarFixture() {
  const [wordWrap, setWordWrap] = createSignal(true);

  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>Файл</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>
            Новый файл
            <MenubarShortcut>⌘N</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>Открыть…</MenubarItem>
          <MenubarSeparator />
          <MenubarItem disabled>Восстановить</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Вид</MenubarTrigger>
        <MenubarContent>
          <MenubarCheckboxItem checked={wordWrap()} onChange={setWordWrap}>
            <MenubarItemIndicator>
              <span aria-hidden="true">✓</span>
            </MenubarItemIndicator>
            Перенос строк
          </MenubarCheckboxItem>
          <MenubarSub>
            <MenubarSubTrigger>Масштаб</MenubarSubTrigger>
            <MenubarSubContent>
              <MenubarItem>100 %</MenubarItem>
            </MenubarSubContent>
          </MenubarSub>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}

describe("Menubar", () => {
  it("рендерит строку меню и раскрывает меню по триггеру", async () => {
    render(() => <MenubarFixture />);

    expect(screen.getByRole("menubar")).toHaveAttribute("data-slot", "menubar");
    expect(screen.getByRole("menuitem", { name: "Файл" })).toHaveAttribute(
      "data-slot",
      "menubar-trigger",
    );

    const menu = await openMenu("Файл");
    expect(menu).toHaveAttribute("data-slot", "menubar-content");
    expect(menu.className).toContain("shadow-popover");
    expect(menu.className).toContain("z-(--z-popover)");
  });

  it("переключает меню стрелками влево и вправо", async () => {
    render(() => <MenubarFixture />);

    const menu = await openMenu("Файл");
    menu.focus();

    fireEvent.keyDown(menu, { key: "ArrowRight" });

    await waitFor(() =>
      expect(screen.getByRole("menuitem", { name: "Вид" })).toHaveAttribute("data-expanded"),
    );
    expect(screen.getByRole("menuitemcheckbox", { name: "Перенос строк" })).toBeInTheDocument();

    const next = screen.getByRole("menu");
    next.focus();
    fireEvent.keyDown(next, { key: "ArrowLeft" });

    await waitFor(() =>
      expect(screen.getByRole("menuitem", { name: "Файл" })).toHaveAttribute("data-expanded"),
    );
  });

  it("ходит стрелками, Home/End и ищет по первой букве", async () => {
    render(() => <MenubarFixture />);

    const menu = await openMenu("Файл");

    fireEvent.keyDown(menu, { key: "ArrowDown" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Новый файл"));

    // End ведёт к последнему доступному пункту: disabled-пункт пропускается.
    fireEvent.keyDown(menu, { key: "End" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Открыть"));

    menu.focus();
    fireEvent.keyDown(menu, { key: "Н" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Новый файл"));
  });

  it("выбирает пункт и не выбирает disabled", async () => {
    const onSelect = vi.fn();
    const onDisabledSelect = vi.fn();

    render(() => (
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>Правка</MenubarTrigger>
          <MenubarContent>
            <MenubarItem onSelect={onSelect}>Отменить</MenubarItem>
            <MenubarItem disabled onSelect={onDisabledSelect}>
              Повторить
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    ));

    await openMenu("Правка");

    fireEvent.pointerUp(screen.getByRole("menuitem", { name: "Отменить" }), { button: 0 });
    expect(onSelect).toHaveBeenCalledTimes(1);

    const disabled = screen.getByRole("menuitem", { name: "Повторить" });
    expect(disabled).toHaveAttribute("aria-disabled", "true");
    fireEvent.pointerUp(disabled, { button: 0 });
    expect(onDisabledSelect).not.toHaveBeenCalled();
  });

  it("переключает галочку и раскрывает подменю", async () => {
    render(() => <MenubarFixture />);

    await openMenu("Вид");

    const checkbox = screen.getByRole("menuitemcheckbox", { name: "Перенос строк" });
    expect(checkbox).toHaveAttribute("aria-checked", "true");

    fireEvent.pointerUp(checkbox, { button: 0 });
    await waitFor(() => expect(checkbox).toHaveAttribute("aria-checked", "false"));

    const menu = screen.getByRole("menu");
    menu.focus();
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Масштаб"));

    fireEvent.keyDown(highlighted() as Element, { key: "ArrowRight" });
    await waitFor(() => expect(screen.getAllByRole("menu")).toHaveLength(2));
    expect(screen.getByRole("menuitem", { name: "100 %" })).toHaveAttribute(
      "data-slot",
      "menubar-item",
    );
  });

  it("отделяет группы разделителем и пробрасывает класс с атрибутами", async () => {
    render(() => (
      <Menubar class="custom-menubar" data-testid="menubar">
        <MenubarMenu>
          <MenubarTrigger>Файл</MenubarTrigger>
          <MenubarContent class="custom-content" data-testid="content">
            <MenubarItem class="custom-item" data-testid="item">
              Новый файл
              <MenubarShortcut>⌘N</MenubarShortcut>
            </MenubarItem>
            <MenubarSeparator />
            <MenubarItem>Открыть…</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    ));

    const menubar = screen.getByTestId("menubar");
    expect(menubar.className).toContain("custom-menubar");
    expect(menubar.className).toContain("h-control-md");

    const menu = await openMenu("Файл");
    expect(menu).toHaveAttribute("data-testid", "content");
    expect(menu.className).toContain("custom-content");
    expect(screen.getByTestId("item").className).toContain("custom-item");
    expect(screen.getByRole("separator")).toHaveAttribute("data-slot", "menubar-separator");
    expect(screen.getByText("⌘N")).toHaveAttribute("data-slot", "menubar-shortcut");
  });

  it("поддерживает опасный вариант и отступ под иконку", async () => {
    render(() => (
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>Файл</MenubarTrigger>
          <MenubarContent>
            <MenubarItem variant="destructive" data-testid="danger">
              Удалить проект
            </MenubarItem>
            <MenubarItem inset data-testid="inset">
              С отступом
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    ));

    fireEvent.pointerDown(screen.getByRole("menuitem", { name: "Файл" }), { button: 0 });
    await screen.findByRole("menu");

    const danger = screen.getByTestId("danger");
    expect(danger.className).toContain("text-destructive");
    expect(danger).toHaveAttribute("data-variant", "destructive");

    const inset = screen.getByTestId("inset");
    expect(inset.className).toContain("pl-8");
    expect(inset).toHaveAttribute("data-inset", "");
  });

  it("поддерживает inset у MenubarLabel и MenubarSubTrigger", async () => {
    render(() => (
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>Файл</MenubarTrigger>
          <MenubarContent>
            <MenubarGroup>
              <MenubarLabel inset data-testid="inset-label">
                Раздел
              </MenubarLabel>
              <MenubarSub>
                <MenubarSubTrigger inset data-testid="inset-sub">
                  Ещё
                </MenubarSubTrigger>
                <MenubarSubContent>
                  <MenubarItem>Пункт</MenubarItem>
                </MenubarSubContent>
              </MenubarSub>
            </MenubarGroup>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    ));

    fireEvent.pointerDown(screen.getByRole("menuitem", { name: "Файл" }), { button: 0 });
    await screen.findByRole("menu");

    const label = screen.getByTestId("inset-label");
    expect(label).toHaveAttribute("data-inset", "");
    expect(label.className).toContain("pl-8");

    const sub = screen.getByTestId("inset-sub");
    expect(sub).toHaveAttribute("data-inset", "");
    expect(sub.className).toContain("pl-8");
  });
});

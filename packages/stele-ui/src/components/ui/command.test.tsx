import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "./command";

/** Фильтруемая палитра: два раздела, ключевые слова и недоступный пункт. */
function CommandFixture(props: { onSelect?: (value: string) => void }) {
  return (
    <Command>
      <CommandInput placeholder="Найти компонент…" />
      <CommandList>
        <CommandEmpty>Ничего не найдено</CommandEmpty>
        <CommandGroup heading="Оверлеи">
          <CommandItem keywords={["dialog", "модалка"]} onSelect={props.onSelect}>
            Диалог
            <CommandShortcut>⌘D</CommandShortcut>
          </CommandItem>
          <CommandItem keywords={["dropdown", "меню"]} onSelect={props.onSelect}>
            Выпадающее меню
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Формы">
          <CommandItem keywords={["input", "поле"]} disabled onSelect={props.onSelect}>
            Поле ввода
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
}

const input = () => screen.getByRole("combobox") as HTMLInputElement;

/** Видимые пункты списка: скрытые не находятся по роли. */
const options = () => screen.queryAllByRole("option");

describe("Command", () => {
  it("рендерит поле поиска и список с ролью listbox", () => {
    render(() => <CommandFixture />);

    expect(input()).toHaveAttribute("aria-expanded", "true");
    expect(input()).toHaveAttribute("aria-autocomplete", "list");
    expect(screen.getByRole("listbox", { name: "Список команд" })).toHaveAttribute(
      "data-slot",
      "command-list",
    );
    expect(options()).toHaveLength(3);
    expect(screen.getByRole("group", { name: "Оверлеи" })).toBeInTheDocument();
    expect(screen.getByRole("separator")).toHaveAttribute("data-slot", "command-separator");
  });

  it("фильтрует по названию и по ключевым словам", async () => {
    render(() => <CommandFixture />);

    fireEvent.input(input(), { target: { value: "меню" } });
    await waitFor(() => expect(options()).toHaveLength(1));
    expect(screen.getByRole("option", { name: /Выпадающее меню/ })).toBeInTheDocument();

    // Ключевое слово на английском: «dialog» находит «Диалог».
    fireEvent.input(input(), { target: { value: "dialog" } });
    await waitFor(() => expect(options()).toHaveLength(1));
    expect(screen.getByRole("option", { name: /Диалог/ })).toBeInTheDocument();
  });

  it("понимает нечёткий запрос", async () => {
    render(() => <CommandFixture />);

    // «длг» — подпоследовательность символов «Диалог».
    fireEvent.input(input(), { target: { value: "длг" } });

    await waitFor(() => expect(options()).toHaveLength(1));
    expect(screen.getByRole("option", { name: /Диалог/ })).toBeInTheDocument();
  });

  it("показывает пустое состояние и прячет пустые группы", async () => {
    render(() => <CommandFixture />);

    fireEvent.input(input(), { target: { value: "зебра" } });

    await waitFor(() => expect(options()).toHaveLength(0));
    expect(screen.getByText("Ничего не найдено")).toHaveAttribute("data-slot", "command-empty");
    expect(screen.queryByRole("group", { name: "Оверлеи" })).not.toBeInTheDocument();
    expect(screen.queryByRole("separator")).not.toBeInTheDocument();
  });

  it("ходит стрелками, Home и End и выбирает по Enter", async () => {
    const onSelect = vi.fn();
    render(() => <CommandFixture onSelect={onSelect} />);

    expect(screen.getByRole("option", { name: /Диалог/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(input()).toHaveAttribute("aria-activedescendant");

    fireEvent.keyDown(input(), { key: "ArrowDown" });
    await waitFor(() =>
      expect(screen.getByRole("option", { name: /Выпадающее меню/ })).toHaveAttribute(
        "aria-selected",
        "true",
      ),
    );

    // End ведёт к последнему доступному пункту: disabled «Поле ввода» пропускается.
    fireEvent.keyDown(input(), { key: "End" });
    await waitFor(() =>
      expect(screen.getByRole("option", { name: /Выпадающее меню/ })).toHaveAttribute(
        "aria-selected",
        "true",
      ),
    );

    fireEvent.keyDown(input(), { key: "Home" });
    await waitFor(() =>
      expect(screen.getByRole("option", { name: /Диалог/ })).toHaveAttribute(
        "aria-selected",
        "true",
      ),
    );

    fireEvent.keyDown(input(), { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith("Диалог");
  });

  it("пропускает disabled-пункты при навигации", async () => {
    const onSelect = vi.fn();
    render(() => (
      <Command>
        <CommandInput />
        <CommandList>
          <CommandItem onSelect={onSelect}>Первый</CommandItem>
          <CommandItem disabled onSelect={onSelect}>
            Недоступный
          </CommandItem>
          <CommandItem onSelect={onSelect}>Третий</CommandItem>
        </CommandList>
      </Command>
    ));

    const disabled = screen.getByRole("option", { name: "Недоступный" });
    expect(disabled).toHaveAttribute("aria-disabled", "true");

    fireEvent.keyDown(input(), { key: "ArrowUp" });
    await waitFor(() =>
      expect(screen.getByRole("option", { name: "Третий" })).toHaveAttribute(
        "aria-selected",
        "true",
      ),
    );

    fireEvent.pointerUp(disabled, { button: 0 });
    fireEvent.click(disabled);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("выбирает пункт кликом и наведением", async () => {
    const onSelect = vi.fn();
    render(() => <CommandFixture onSelect={onSelect} />);

    const item = screen.getByRole("option", { name: /Выпадающее меню/ });
    fireEvent.pointerMove(item);
    await waitFor(() => expect(item).toHaveAttribute("aria-selected", "true"));

    fireEvent.click(item);
    expect(onSelect).toHaveBeenCalledWith("Выпадающее меню");
  });

  it("позволяет переопределить класс и пробрасывает атрибуты", () => {
    render(() => (
      <Command class="custom-command" data-testid="command">
        <CommandInput class="custom-input" wrapperClass="custom-wrapper" data-testid="input" />
        <CommandList class="custom-list" data-testid="list">
          <CommandItem class="custom-item" value="Пункт" data-testid="item">
            Пункт
          </CommandItem>
        </CommandList>
      </Command>
    ));

    expect(screen.getByTestId("command").className).toContain("custom-command");
    expect(screen.getByTestId("command").className).toContain("shadow-popover");
    expect(screen.getByTestId("input").className).toContain("custom-input");
    expect(document.querySelector('[data-slot="command-input-wrapper"]')?.className).toContain(
      "custom-wrapper",
    );
    expect(screen.getByTestId("list").className).toContain("custom-list");
    expect(screen.getByTestId("item").className).toContain("custom-item");
    expect(screen.getByText("Пункт")).toHaveAttribute("data-slot", "command-item");
  });

  it("работает в модальном окне и закрывается по Escape", async () => {
    render(() => (
      <CommandDialog defaultOpen description="Быстрые действия с проектом">
        <CommandInput placeholder="Найти команду…" />
        <CommandList>
          <CommandItem>Открыть настройки</CommandItem>
        </CommandList>
      </CommandDialog>
    ));

    const dialog = await screen.findByRole("dialog", { name: "Командная палитра" });
    expect(dialog).toHaveAttribute("data-slot", "dialog-content");
    expect(dialog).toHaveAccessibleDescription("Быстрые действия с проектом");
    expect(screen.getByPlaceholderText("Найти команду…")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Открыть настройки" })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("поддерживает управляемый запрос value и onValueChange в Command", async () => {
    const onValueChange = vi.fn();
    render(() => (
      <Command value="меню" onValueChange={onValueChange}>
        <CommandInput />
        <CommandList>
          <CommandItem>Диалог</CommandItem>
          <CommandItem>Выпадающее меню</CommandItem>
        </CommandList>
      </Command>
    ));

    expect(input().value).toBe("меню");
    expect(options()).toHaveLength(1);
    expect(screen.getByRole("option", { name: "Выпадающее меню" })).toBeInTheDocument();

    fireEvent.input(input(), { target: { value: "диалог" } });
    expect(onValueChange).toHaveBeenCalledWith("диалог");
  });

  it("поддерживает title, description и showCloseButton в CommandDialog", async () => {
    render(() => (
      <CommandDialog
        defaultOpen
        title="Быстрый переход"
        description="Поиск по страницам и действиям"
        showCloseButton
      >
        <CommandInput />
        <CommandList>
          <CommandItem>Главная</CommandItem>
        </CommandList>
      </CommandDialog>
    ));

    const dialog = await screen.findByRole("dialog", { name: "Быстрый переход" });
    expect(dialog).toHaveAccessibleDescription("Поиск по страницам и действиям");
    expect(screen.getByRole("button", { name: "Закрыть" })).toBeInTheDocument();
  });
});

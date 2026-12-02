import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Search } from "lucide-solid";
import { Input } from "./input";
import { InputGroup, InputGroupAddon, InputGroupText } from "./input-group";
import { Field, FieldDescription, FieldLabel } from "./field";

describe("InputGroup", () => {
  it("рендерит поле с аддоном в общей рамке", () => {
    render(() => (
      <InputGroup aria-label="Поиск по каталогу">
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
        <Input aria-label="Запрос" placeholder="Найти" />
      </InputGroup>
    ));

    const group = screen.getByRole("group", { name: "Поиск по каталогу" });
    expect(group).toHaveAttribute("data-slot", "input-group");
    expect(group.querySelector("[data-slot=input-group-addon]")).toHaveAttribute(
      "data-align",
      "start",
    );
    expect(screen.getByRole("textbox", { name: "Запрос" })).toHaveAttribute("data-slot", "input");
  });

  it("снимает рамку с вложенного поля и оставляет её группе", () => {
    render(() => (
      <InputGroup aria-label="Сумма" data-testid="group">
        <Input aria-label="Сумма" />
        <InputGroupAddon align="end">
          <InputGroupText>₽</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    ));

    const group = screen.getByTestId("group");
    expect(group.className).toContain("[&>[data-slot=input]]:border-0");
    expect(group.className).toContain("has-[input:focus-visible]:border-ring");
    expect(group.className).toContain("h-control-md");
    expect(screen.getByText("₽")).toHaveAttribute("data-slot", "input-group-text");
  });

  it("принимает размер и переопределение класса", () => {
    render(() => <InputGroup aria-label="Поле" data-testid="group" size="lg" class="custom-class" />);

    const group = screen.getByTestId("group");
    expect(group.className).toContain("h-control-lg");
    expect(group.className).toContain("custom-class");
  });

  it("красит общую рамку, когда ошибка помечена на самой группе", () => {
    render(() => <InputGroup aria-label="Адрес" invalid data-testid="group" />);

    const group = screen.getByTestId("group");
    expect(group).toHaveAttribute("data-invalid");
    // Раньше ошибка искалась только у вложенного контрола (`has-[…]`), и
    // `invalid` на самой группе не красил ничего.
    expect(group.className).toContain("data-[invalid]:border-destructive");
  });

  it("растягивает аддон на высоту группы", () => {
    render(() => (
      <InputGroup aria-label="Сумма">
        <Input aria-label="Сумма" />
        <InputGroupAddon align="end" divider data-testid="addon">
          <InputGroupText>в год</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    ));

    // Без `self-stretch` разделитель рисовался бы чёрточкой по центру.
    const addon = screen.getByTestId("addon");
    expect(addon.className).toContain("self-stretch");
    expect(addon.className).toContain("border-s");
    expect(addon.className).toContain("bg-muted");
  });

  it("внутри Field получает описание и признак ошибки", () => {
    render(() => (
      <Field invalid>
        <FieldLabel>Сумма</FieldLabel>
        <InputGroup aria-label="Сумма">
          <Input />
          <InputGroupAddon align="end">
            <InputGroupText>₽</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
        <FieldDescription>Без учёта доставки</FieldDescription>
      </Field>
    ));

    const group = document.querySelector("[data-slot=input-group]");
    expect(group).toHaveAttribute("data-invalid");
    expect(group?.getAttribute("aria-describedby")).toBe(screen.getByText("Без учёта доставки").id);
  });

  it("пробрасывает id на корневой элемент группы", () => {
    render(() => <InputGroup id="price-group" aria-label="Цена" />);
    expect(screen.getByRole("group", { name: "Цена" })).toHaveAttribute("id", "price-group");
  });
});

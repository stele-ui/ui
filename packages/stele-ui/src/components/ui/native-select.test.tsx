import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { NativeSelect, NativeSelectOption, NativeSelectOptGroup } from "./native-select";
import { Field, FieldDescription, FieldLabel } from "./field";

describe("NativeSelect", () => {
  it("рендерит нативный список с доступным именем и опциями", () => {
    render(() => (
      <>
        <label for="city">Город</label>
        <NativeSelect id="city" value="msk">
          <NativeSelectOption value="msk">Москва</NativeSelectOption>
          <NativeSelectOption value="spb">Санкт-Петербург</NativeSelectOption>
        </NativeSelect>
      </>
    ));

    const select = screen.getByRole("combobox", { name: "Город" });
    expect(select).toHaveAttribute("data-slot", "native-select-control");
    expect(screen.getAllByRole("option")).toHaveLength(2);
    expect(select.className).toContain("appearance-none");
  });

  it("сообщает о смене значения", () => {
    const onChange = vi.fn();
    render(() => (
      <NativeSelect aria-label="Город" onChange={onChange}>
        <NativeSelectOption value="msk">Москва</NativeSelectOption>
        <NativeSelectOption value="spb">Санкт-Петербург</NativeSelectOption>
      </NativeSelect>
    ));

    fireEvent.change(screen.getByRole("combobox", { name: "Город" }), {
      target: { value: "spb" },
    });

    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("помечает пустое значение как плейсхолдер в неконтролируемом режиме", () => {
    render(() => (
      <NativeSelect aria-label="Статус">
        <NativeSelectOption value="">Выберите статус</NativeSelectOption>
        <NativeSelectOption value="done">Готово</NativeSelectOption>
      </NativeSelect>
    ));

    const select = screen.getByRole("combobox", { name: "Статус" });
    expect(select).toHaveAttribute("data-placeholder");
    expect(select.className).toContain("data-[placeholder]:text-muted-foreground");

    fireEvent.change(select, { target: { value: "done" } });
    expect(select).not.toHaveAttribute("data-placeholder");
  });

  it("поддерживает optgroup и переопределение классов", () => {
    render(() => (
      <NativeSelect aria-label="Тариф" class="custom-class" data-testid="tariff">
        <NativeSelectOptGroup label="Месяц">
          <NativeSelectOption value="m1">Старт</NativeSelectOption>
        </NativeSelectOptGroup>
      </NativeSelect>
    ));

    const select = screen.getByTestId("tariff");
    expect(select.className).toContain("custom-class");
    expect(screen.getByRole("group", { name: "Месяц" })).toHaveAttribute(
      "data-slot",
      "native-select-optgroup",
    );
  });

  it("недоступен в состоянии disabled", () => {
    render(() => (
      <NativeSelect aria-label="Город" disabled>
        <NativeSelectOption value="msk">Москва</NativeSelectOption>
      </NativeSelect>
    ));

    expect(screen.getByRole("combobox", { name: "Город" })).toBeDisabled();
  });

  it("внутри Field получает id, описание и признак ошибки", () => {
    render(() => (
      <Field invalid>
        <FieldLabel>Город</FieldLabel>
        <NativeSelect>
          <NativeSelectOption value="msk">Москва</NativeSelectOption>
        </NativeSelect>
        <FieldDescription>Влияет на срок доставки</FieldDescription>
      </Field>
    ));

    const select = screen.getByRole("combobox", { name: "Город" });
    expect(select).toHaveAttribute("aria-invalid", "true");
    expect(select.getAttribute("aria-describedby")).toBe(
      screen.getByText("Влияет на срок доставки").id,
    );
  });
});

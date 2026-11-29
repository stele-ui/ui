import { fireEvent, render, screen, waitFor, within } from "@solidjs/testing-library";
import { For } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import {
  Combobox,
  ComboboxContent,
  ComboboxControl,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemDescription,
  ComboboxItemIndicator,
  ComboboxItemLabel,
  ComboboxListbox,
  ComboboxTrigger,
} from "./combobox";
import { Field, FieldDescription, FieldError, FieldLabel } from "./field";

type City = { name: string; region: string };

const CITIES: City[] = [
  { name: "Москва", region: "Центр" },
  { name: "Мурманск", region: "Север" },
  { name: "Казань", region: "Поволжье" },
  { name: "Якутск", region: "Якутия" },
];

/** Типовое поле — ровно то, что показывает демо в доке. */
function CityPicker(props: {
  onChange?: (value: City | null) => void;
  disabled?: boolean;
  invalid?: boolean;
  rootClass?: string;
  inputClass?: string;
  "data-testid"?: string;
}) {
  return (
    <Combobox
      options={CITIES}
      optionValue="name"
      optionTextValue="name"
      placeholder="Начните вводить город"
      allowsEmptyCollection
      onChange={props.onChange}
      disabled={props.disabled}
      invalid={props.invalid}
      class={props.rootClass}
      itemComponent={(itemProps) => (
        <ComboboxItem item={itemProps.item}>
          <ComboboxItemLabel>{itemProps.item.rawValue.name}</ComboboxItemLabel>
          <ComboboxItemDescription>{itemProps.item.rawValue.region}</ComboboxItemDescription>
          <ComboboxItemIndicator />
        </ComboboxItem>
      )}
    >
      <ComboboxControl>
        <ComboboxInput
          aria-label="Город"
          data-testid={props["data-testid"]}
          class={props.inputClass}
        />
        <ComboboxTrigger aria-label="Показать города" />
      </ComboboxControl>
      <ComboboxContent>
        <ComboboxEmpty>Ничего не найдено</ComboboxEmpty>
        <ComboboxListbox />
      </ComboboxContent>
    </Combobox>
  );
}

/** Ввод в поле так, как это делает браузер: значение + событие `input`. */
function type(input: HTMLElement, value: string) {
  (input as HTMLInputElement).value = value;
  fireEvent.input(input);
}

describe("Combobox", () => {
  it("рендерит поле с доступным именем и плейсхолдером", () => {
    render(() => <CityPicker />);

    const input = screen.getByRole("combobox", { name: "Город" });
    expect(input).toHaveAttribute("data-slot", "combobox-input");
    expect(input).toHaveAttribute("placeholder", "Начните вводить город");
    expect(input.className).toContain("placeholder:text-muted-foreground");
    expect(input).toHaveAttribute("aria-expanded", "false");

    const control = document.querySelector('[data-slot="combobox-control"]');
    expect(control?.className).toContain("h-control-md");
    expect(control?.className).toContain("focus-within:border-ring");
  });

  it("фильтрует список по вводу", async () => {
    render(() => <CityPicker />);

    const input = screen.getByRole("combobox", { name: "Город" });
    type(input, "Мур");

    const listbox = await screen.findByRole("listbox");
    const options = within(listbox).getAllByRole("option");

    expect(options).toHaveLength(1);
    expect(options[0]).toHaveTextContent("Мурманск");
    expect(within(listbox).getByText("Север")).toHaveAttribute(
      "data-slot",
      "combobox-item-description",
    );
    expect(screen.queryByText("Ничего не найдено")).not.toBeInTheDocument();
  });

  it("показывает пустое состояние, когда фильтр ничего не нашёл", async () => {
    render(() => <CityPicker />);

    const input = screen.getByRole("combobox", { name: "Город" });
    type(input, "Атлантида");

    const listbox = await screen.findByRole("listbox");
    expect(within(listbox).queryAllByRole("option")).toHaveLength(0);
    expect(screen.getByText("Ничего не найдено")).toHaveAttribute(
      "data-slot",
      "combobox-empty",
    );
  });

  it("выбирает пункт и подставляет его метку в поле", async () => {
    const onChange = vi.fn();
    render(() => <CityPicker onChange={onChange} />);

    const input = screen.getByRole("combobox", { name: "Город" });
    type(input, "Каз");

    const option = await screen.findByRole("option", { name: /Казань/ });
    fireEvent.pointerDown(option, { pointerId: 1, pointerType: "mouse" });
    fireEvent.pointerUp(option, { pointerId: 1, pointerType: "mouse" });

    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    expect(onChange.mock.calls[0]?.[0]).toStrictEqual(CITIES[2]);
    expect((input as HTMLInputElement).value).toBe("Казань");
  });

  it("открывает список кнопкой-раскрывашкой", async () => {
    render(() => <CityPicker />);

    const trigger = screen.getByRole("button", { name: "Показать города" });
    fireEvent.pointerDown(trigger, { pointerId: 1, pointerType: "mouse", button: 0 });

    const listbox = await screen.findByRole("listbox");
    expect(within(listbox).getAllByRole("option")).toHaveLength(CITIES.length);
  });

  it("не открывается и не принимает ввод в состоянии disabled", () => {
    render(() => <CityPicker disabled />);

    const input = screen.getByRole("combobox", { name: "Город" });
    expect(input).toBeDisabled();
    expect(document.querySelector('[data-slot="combobox-control"]')).toHaveAttribute(
      "data-disabled",
    );

    fireEvent.pointerDown(screen.getByRole("button", { name: "Показать города" }), {
      pointerId: 1,
      pointerType: "mouse",
      button: 0,
    });
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("поддерживает выбор нескольких значений с плашками в поле", async () => {
    const onChange = vi.fn();
    render(() => (
      <Combobox
        multiple
        options={CITIES}
        optionValue="name"
        optionTextValue="name"
        allowsEmptyCollection
        onChange={onChange}
        itemComponent={(itemProps) => (
          <ComboboxItem item={itemProps.item}>
            <ComboboxItemLabel>{itemProps.item.rawValue.name}</ComboboxItemLabel>
            <ComboboxItemIndicator />
          </ComboboxItem>
        )}
      >
        <ComboboxControl<City>>
          {(state) => (
            <>
              <For each={state.selectedOptions()}>
                {(city) => (
                  <span data-slot="test-chip">
                    {city.name}
                    <button
                      type="button"
                      aria-label={`Убрать ${city.name}`}
                      onClick={() => state.remove(city)}
                    />
                  </span>
                )}
              </For>
              <ComboboxInput aria-label="Города" />
              <ComboboxTrigger />
            </>
          )}
        </ComboboxControl>
        <ComboboxContent>
          <ComboboxEmpty>Ничего не найдено</ComboboxEmpty>
          <ComboboxListbox />
        </ComboboxContent>
      </Combobox>
    ));

    const input = screen.getByRole("combobox", { name: "Города" });
    type(input, "Мос");

    const option = await screen.findByRole("option", { name: "Москва" });
    fireEvent.pointerDown(option, { pointerId: 1, pointerType: "mouse" });
    fireEvent.pointerUp(option, { pointerId: 1, pointerType: "mouse" });

    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    expect(onChange.mock.calls[0]?.[0]).toStrictEqual([CITIES[0]]);

    // Выбранное значение показывает потребитель — рендер-проп `ComboboxControl`.
    const chip = await screen.findByText("Москва", { selector: '[data-slot="test-chip"]' });
    expect(chip).toHaveAttribute("data-slot", "test-chip");

    fireEvent.click(screen.getByRole("button", { name: "Убрать Москва" }));
    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(2));
    expect(onChange.mock.calls[1]?.[0]).toStrictEqual([]);
  });

  it("позволяет переопределить классы и пробрасывает произвольные атрибуты", () => {
    render(() => (
      <CityPicker rootClass="root-class" inputClass="custom-class" data-testid="city" />
    ));

    const input = screen.getByTestId("city");
    expect(input.className).toContain("custom-class");
    expect(input).toHaveAttribute("aria-label", "Город");
    expect(document.querySelector('[data-slot="combobox"]')?.className).toContain("root-class");
  });

  it("внутри Field получает id, описание и признак ошибки", () => {
    render(() => (
      <Field invalid>
        <FieldLabel>Город</FieldLabel>
        <Combobox
          options={CITIES}
          optionValue="name"
          optionTextValue="name"
          itemComponent={(itemProps) => (
            <ComboboxItem item={itemProps.item}>
              <ComboboxItemLabel>{itemProps.item.rawValue.name}</ComboboxItemLabel>
            </ComboboxItem>
          )}
        >
          <ComboboxControl>
            <ComboboxInput />
            <ComboboxTrigger />
          </ComboboxControl>
          <ComboboxContent>
            <ComboboxListbox />
          </ComboboxContent>
        </Combobox>
        <FieldDescription>Город прописки</FieldDescription>
        <FieldError>Город не найден</FieldError>
      </Field>
    ));

    const input = screen.getByRole("combobox");
    const describedBy = input.getAttribute("aria-describedby") ?? "";

    expect(input).toHaveAttribute("id", screen.getByText("Город").getAttribute("for"));
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(document.querySelector('[data-slot="combobox-control"]')).toHaveAttribute(
      "data-invalid",
    );
    expect(describedBy.split(" ")).toContain(screen.getByText("Город прописки").id);
    expect(describedBy.split(" ")).toContain(screen.getByRole("alert").id);
  });

  it("переносит содержимое рамки: плашки multiple не выдавливают триггер", () => {
    render(() => (
      <Combobox<City>
        multiple
        options={CITIES}
        optionValue="name"
        optionTextValue="name"
        itemComponent={(itemProps) => (
          <ComboboxItem item={itemProps.item}>
            <ComboboxItemLabel>{itemProps.item.rawValue.name}</ComboboxItemLabel>
          </ComboboxItem>
        )}
      >
        <ComboboxControl>
          <ComboboxInput aria-label="Маршрут" />
          <ComboboxTrigger />
        </ComboboxControl>
        <ComboboxContent>
          <ComboboxListbox />
        </ComboboxContent>
      </Combobox>
    ));

    const control = document.querySelector('[data-slot="combobox-control"]');
    // Фиксированная высота и `flex-nowrap` заставляли плашки уезжать за
    // границу поля: замер показывал scrollWidth 424 при clientWidth 382.
    expect(control?.className).toContain("flex-wrap");
    expect(control?.className).toContain("min-h-control-md");
    expect(control?.className.split(" ")).not.toContain("h-control-md");
  });

  it("принимает размер рамки", () => {
    render(() => (
      <Combobox<City>
        options={CITIES}
        optionValue="name"
        optionTextValue="name"
        itemComponent={(itemProps) => (
          <ComboboxItem item={itemProps.item}>
            <ComboboxItemLabel>{itemProps.item.rawValue.name}</ComboboxItemLabel>
          </ComboboxItem>
        )}
      >
        <ComboboxControl size="lg">
          <ComboboxInput aria-label="Город" />
        </ComboboxControl>
      </Combobox>
    ));

    expect(document.querySelector('[data-slot="combobox-control"]')?.className).toContain(
      "min-h-control-lg",
    );
  });
});

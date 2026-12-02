import { fireEvent, render, screen, waitFor, within } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { Field, FieldDescription, FieldError, FieldLabel } from "./field";
import {
  Select,
  SelectContent,
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemLabel,
  SelectGroup,
  SelectListbox,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "./select";

type Country = { code: string; name: string };

const COUNTRIES: Country[] = [
  { code: "ru", name: "Россия" },
  { code: "de", name: "Германия" },
  { code: "jp", name: "Япония" },
];

/** Типовой список — ровно то, что показывает демо в доке. */
function Countries(props: {
  onChange?: (value: Country | null) => void;
  disabled?: boolean;
  invalid?: boolean;
  rootClass?: string;
  triggerClass?: string;
  "aria-label"?: string;
  "data-testid"?: string;
}) {
  return (
    <Select
      options={COUNTRIES}
      optionValue="code"
      optionTextValue="name"
      placeholder="Выберите страну"
      onChange={props.onChange}
      disabled={props.disabled}
      invalid={props.invalid}
      class={props.rootClass}
      itemComponent={(itemProps) => (
        <SelectItem item={itemProps.item}>
          <SelectItemLabel>{itemProps.item.rawValue.name}</SelectItemLabel>
          <SelectItemIndicator />
        </SelectItem>
      )}
    >
      <SelectTrigger
        aria-label={props["aria-label"]}
        data-testid={props["data-testid"]}
        class={props.triggerClass}
      >
        <SelectValue<Country>>{(state) => state.selectedOption().name}</SelectValue>
        <SelectIcon />
      </SelectTrigger>
      <SelectContent>
        <SelectListbox />
      </SelectContent>
    </Select>
  );
}

/** Открывает список мышью так же, как это делает Kobalte: выбор идёт по pointerup. */
function openByPointer(trigger: HTMLElement) {
  fireEvent.pointerDown(trigger, { pointerId: 1, pointerType: "mouse", button: 0 });
}

describe("Select", () => {
  it("рендерит триггер с доступным именем и плейсхолдером", () => {
    render(() => <Countries />);

    // Пустое значение Kobalte объявляет именем триггера — плейсхолдером.
    const trigger = screen.getByRole("button", { name: "Выберите страну" });
    expect(trigger).toHaveAttribute("data-slot", "select-trigger");
    expect(trigger).toHaveAttribute("aria-haspopup", "listbox");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toBeEnabled();

    const value = document.querySelector('[data-slot="select-value"]');
    expect(value).toHaveAttribute("data-placeholder");
    expect(value?.className).toContain("data-[placeholder]:text-muted-foreground");
  });

  it("открывает список и выбирает пункт", async () => {
    const onChange = vi.fn();
    render(() => <Countries onChange={onChange} />);

    const trigger = screen.getByRole("button", { name: "Выберите страну" });
    openByPointer(trigger);

    const listbox = await screen.findByRole("listbox");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger.getAttribute("aria-controls")).toBe(listbox.id);
    expect(within(listbox).getAllByRole("option")).toHaveLength(COUNTRIES.length);

    const option = within(listbox).getByRole("option", { name: "Япония" });
    fireEvent.pointerUp(option, { pointerId: 1, pointerType: "mouse" });

    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    expect(onChange.mock.calls[0]?.[0]).toStrictEqual(COUNTRIES[2]);
    // После выбора триггер показывает значение и объявляет его именем.
    expect(screen.getByRole("button", { name: "Япония" })).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
  });

  it("выбирает пункт с клавиатуры", async () => {
    const onChange = vi.fn();
    render(() => <Countries onChange={onChange} />);

    const trigger = screen.getByRole("button");
    fireEvent.keyDown(trigger, { key: "ArrowDown" });

    await screen.findByRole("listbox");
    // Фокус клавиатурного открытия Kobalte ставит на первый пункт.
    const option = document.activeElement as HTMLElement;
    expect(option).toHaveAttribute("role", "option");

    fireEvent.keyDown(option, { key: "Enter" });

    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    expect(onChange.mock.calls[0]?.[0]).toStrictEqual(COUNTRIES[0]);
  });

  it("не открывается в состоянии disabled", () => {
    render(() => <Countries disabled />);

    const trigger = screen.getByRole("button");
    expect(trigger).toBeDisabled();
    expect(trigger).toHaveAttribute("data-disabled");

    openByPointer(trigger);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("позволяет переопределить классы и пробрасывает произвольные атрибуты", async () => {
    render(() => (
      <Countries
        rootClass="root-class"
        triggerClass="custom-class"
        aria-label="Страна"
        data-testid="country"
      />
    ));

    const trigger = screen.getByTestId("country");
    expect(trigger.className).toContain("custom-class");
    expect(trigger.className).toContain("h-control-md");
    expect(trigger).toHaveAttribute("aria-label", "Страна");
    expect(document.querySelector('[data-slot="select"]')?.className).toContain("root-class");

    openByPointer(trigger);
    const listbox = await screen.findByRole("listbox");
    expect(listbox).toHaveAttribute("data-slot", "select-listbox");
  });

  it("поддерживает группы пунктов", async () => {
    const onChange = vi.fn();
    render(() => (
      <Select
        options={[
          { region: "Европа", items: [{ code: "de", name: "Германия" }] },
          { region: "Азия", items: [{ code: "jp", name: "Япония" }] },
        ]}
        optionValue="code"
        optionTextValue="name"
        optionGroupChildren="items"
        onChange={onChange}
        itemComponent={(itemProps) => (
          <SelectItem item={itemProps.item}>
            <SelectItemLabel>{itemProps.item.rawValue.name}</SelectItemLabel>
            <SelectItemIndicator />
          </SelectItem>
        )}
        sectionComponent={(sectionProps) => (
          <SelectGroup>{sectionProps.section.rawValue.region}</SelectGroup>
        )}
      >
        <SelectTrigger aria-label="Страна">
          <SelectValue<Country>>{(state) => state.selectedOption().name}</SelectValue>
          <SelectIcon />
        </SelectTrigger>
        <SelectContent>
          <SelectListbox />
        </SelectContent>
      </Select>
    ));

    openByPointer(screen.getByRole("button"));
    const listbox = await screen.findByRole("listbox");

    const groupLabel = within(listbox).getByText("Европа");
    expect(groupLabel).toHaveAttribute("data-slot", "select-group-label");
    expect(groupLabel.parentElement).toHaveAttribute("data-slot", "select-group");

    fireEvent.pointerUp(within(listbox).getByRole("option", { name: "Япония" }), {
      pointerId: 1,
      pointerType: "mouse",
    });
    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    expect(onChange.mock.calls[0]?.[0]).toStrictEqual({ code: "jp", name: "Япония" });
  });

  it("поддерживает выбор нескольких значений", async () => {
    const onChange = vi.fn();
    render(() => (
      <Select
        multiple
        options={COUNTRIES}
        optionValue="code"
        optionTextValue="name"
        onChange={onChange}
        itemComponent={(itemProps) => (
          <SelectItem item={itemProps.item}>
            <SelectItemLabel>{itemProps.item.rawValue.name}</SelectItemLabel>
            <SelectItemIndicator />
          </SelectItem>
        )}
      >
        <SelectTrigger aria-label="Страны">
          <SelectValue<Country>>
            {(state) => state.selectedOptions().map((country) => country.name).join(", ")}
          </SelectValue>
          <SelectIcon />
        </SelectTrigger>
        <SelectContent>
          <SelectListbox />
        </SelectContent>
      </Select>
    ));

    openByPointer(screen.getByRole("button"));
    const listbox = await screen.findByRole("listbox");

    fireEvent.pointerUp(within(listbox).getByRole("option", { name: "Россия" }), {
      pointerId: 1,
      pointerType: "mouse",
    });
    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    expect(onChange.mock.calls[0]?.[0]).toStrictEqual([COUNTRIES[0]]);
  });

  it("внутри Field получает id, описание и признак ошибки", () => {
    render(() => (
      <Field invalid>
        <FieldLabel>Страна</FieldLabel>
        <Select
          options={COUNTRIES}
          optionValue="code"
          optionTextValue="name"
          itemComponent={(itemProps) => (
            <SelectItem item={itemProps.item}>
              <SelectItemLabel>{itemProps.item.rawValue.name}</SelectItemLabel>
            </SelectItem>
          )}
        >
          <SelectTrigger>
            <SelectValue<Country>>{(state) => state.selectedOption().name}</SelectValue>
            <SelectIcon />
          </SelectTrigger>
          <SelectContent>
            <SelectListbox />
          </SelectContent>
        </Select>
        <FieldDescription>Гражданство из паспорта</FieldDescription>
        <FieldError>Страна не выбрана</FieldError>
      </Field>
    ));

    const trigger = screen.getByRole("button");
    const describedBy = trigger.getAttribute("aria-describedby") ?? "";

    expect(trigger).toHaveAttribute("id", screen.getByText("Страна").getAttribute("for"));
    expect(trigger).toHaveAttribute("aria-invalid", "true");
    expect(trigger).toHaveAttribute("data-invalid");
    expect(describedBy.split(" ")).toContain(screen.getByText("Гражданство из паспорта").id);
    expect(describedBy.split(" ")).toContain(screen.getByRole("alert").id);
  });

  it("внутри `<Field>` триггер носит имя метки, а не только значение", () => {
    // `aria-labelledby` от Kobalte перебивает нативный `label[for]`, поэтому
    // без склейки с id метки скринридер объявляет только выбранное значение
    // и поле остаётся безымянным. Проверяем именно доступное имя, а не
    // совпадение id: раньше тест смотрел на `id` и дефект не ловил.
    render(() => (
      <Field>
        <FieldLabel>Страна</FieldLabel>
        <Select<Country>
          options={COUNTRIES}
          optionValue="code"
          optionTextValue="name"
          defaultValue={COUNTRIES[0]}
          itemComponent={(itemProps) => (
            <SelectItem item={itemProps.item}>
              <SelectItemLabel>{itemProps.item.rawValue.name}</SelectItemLabel>
            </SelectItem>
          )}
        >
          <SelectTrigger>
            <SelectValue<Country>>{(state) => state.selectedOption().name}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectListbox />
          </SelectContent>
        </Select>
      </Field>
    ));

    // Имя = метка поля + текущее значение, как у нативного `<select>`.
    expect(screen.getByRole("button", { name: "Страна Россия" })).toBeInTheDocument();
  });

  it("принимает размер триггера и держит шкалу кита", () => {
    render(() => (
      <Select<Country>
        options={COUNTRIES}
        optionValue="code"
        optionTextValue="name"
        itemComponent={(itemProps) => (
          <SelectItem item={itemProps.item}>
            <SelectItemLabel>{itemProps.item.rawValue.name}</SelectItemLabel>
          </SelectItem>
        )}
      >
        <SelectTrigger size="sm" aria-label="Страна">
          <SelectValue<Country>>{(state) => state.selectedOption().name}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectListbox />
        </SelectContent>
      </Select>
    ));

    // 28px — та же ступень, что у `Input size="sm"`.
    expect(screen.getByRole("button", { name: /Страна/ }).className).toContain("h-control-sm");
  });

  it("гасит кольцо фокуса на списке: признак фокуса — подсвеченный пункт", async () => {
    render(() => <Countries aria-label="Страна" />);

    fireEvent.pointerDown(screen.getByRole("button", { name: /Страна/ }), {
      button: 0,
      ctrlKey: false,
    });
    const listbox = await screen.findByRole("listbox");

    // Kobalte переносит фокус на сам `<ul>`; общее правило темы нарисовало бы
    // вокруг поповера кадр 2px цветом `--ring` — в светлой теме чёрный.
    expect(listbox.className).toContain("outline-none");
    expect(listbox.tabIndex).toBe(0);
  });

  it("подсвечивает триггер в состоянии invalid вне Field и рендерит SelectSeparator", () => {
    render(() => (
      <div>
        <Countries invalid aria-label="Страна" />
        <SelectSeparator class="custom-sep" data-testid="sep" />
      </div>
    ));

    const trigger = screen.getByRole("button", { name: /Страна/ });
    expect(trigger).toHaveAttribute("data-invalid");
    expect(trigger.className).toContain("data-[invalid]:border-destructive");

    const sep = screen.getByTestId("sep");
    expect(sep).toHaveAttribute("data-slot", "select-separator");
    expect(sep.className).toContain("border-border");
    expect(sep.className).toContain("custom-sep");
  });
});

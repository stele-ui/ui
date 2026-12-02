import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import {
  RadioGroup,
  RadioGroupDescription,
  RadioGroupErrorMessage,
  RadioGroupItem,
  RadioGroupItemControl,
  RadioGroupItemDescription,
  RadioGroupItemIndicator,
  RadioGroupItemLabel,
  RadioGroupLabel,
} from "./radio-group";
import { Field, FieldDescription, FieldError, FieldLabel } from "./field";

const DENSITIES = [
  { value: "compact", label: "Плотно", hint: "32px по вертикали" },
  { value: "cozy", label: "Свободно", hint: "44px по вертикали" },
];

/** Группа из двух пунктов: без неё тесты превращаются в копипасту разметки. */
function Density() {
  return (
    <RadioGroup aria-label="Плотность">
      {DENSITIES.map((item) => (
        <RadioGroupItem value={item.value}>
          <RadioGroupItemControl>
            <RadioGroupItemIndicator />
          </RadioGroupItemControl>
          <RadioGroupItemLabel>{item.label}</RadioGroupItemLabel>
          <RadioGroupItemDescription>{item.hint}</RadioGroupItemDescription>
        </RadioGroupItem>
      ))}
    </RadioGroup>
  );
}

describe("RadioGroup", () => {
  it("рендерит группу с пунктами и доступными именами", () => {
    render(() => <Density />);

    expect(screen.getByRole("radiogroup", { name: "Плотность" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Плотно" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Свободно" })).toBeInTheDocument();
    expect(document.querySelector("[data-slot='radio-group-item-control']")).not.toBeNull();
    expect(document.querySelector("[data-slot='radio-group-item-description']")).not.toBeNull();
  });

  it("выбирает пункт по клику и раздаёт data-state", () => {
    render(() => <Density />);

    const compact = screen.getByRole("radio", { name: "Плотно" });
    const cozy = screen.getByRole("radio", { name: "Свободно" });
    const items = document.querySelectorAll("[data-slot='radio-group-item']");

    expect(items[0]).toHaveAttribute("data-state", "unchecked");
    expect(items[1]).toHaveAttribute("data-state", "unchecked");

    fireEvent.click(cozy);

    expect(cozy).toBeChecked();
    expect(compact).not.toBeChecked();
    expect(items[0]).toHaveAttribute("data-state", "unchecked");
    expect(items[1]).toHaveAttribute("data-state", "checked");
    expect(document.querySelector("[data-slot='radio-group-item-control']")).toHaveAttribute(
      "data-state",
      "unchecked",
    );
  });

  it("ставит выбранное значение по defaultValue", () => {
    render(() => (
      <RadioGroup defaultValue="cozy" aria-label="Плотность">
        {DENSITIES.map((item) => (
          <RadioGroupItem value={item.value}>
            <RadioGroupItemControl>
              <RadioGroupItemIndicator />
            </RadioGroupItemControl>
            <RadioGroupItemLabel>{item.label}</RadioGroupItemLabel>
          </RadioGroupItem>
        ))}
      </RadioGroup>
    ));

    expect(screen.getByRole("radio", { name: "Свободно" })).toBeChecked();
  });

  it("не меняет выбор, пока контролируемый проп не обновлён", () => {
    render(() => (
      <RadioGroup value="compact" onChange={() => {}} aria-label="Плотность">
        {DENSITIES.map((item) => (
          <RadioGroupItem value={item.value}>
            <RadioGroupItemControl>
              <RadioGroupItemIndicator />
            </RadioGroupItemControl>
            <RadioGroupItemLabel>{item.label}</RadioGroupItemLabel>
          </RadioGroupItem>
        ))}
      </RadioGroup>
    ));

    const compact = screen.getByRole("radio", { name: "Плотно" });
    const cozy = screen.getByRole("radio", { name: "Свободно" });

    fireEvent.click(cozy);

    expect(cozy).not.toBeChecked();
    expect(compact).toBeChecked();
    expect(document.querySelectorAll("[data-slot='radio-group-item']")[1]).toHaveAttribute(
      "data-state",
      "unchecked",
    );
  });

  it("выбирает пункт по Space и держит фокус на input", () => {
    render(() => <Density />);

    const compact = screen.getByRole("radio", { name: "Плотно" });
    const control = document.querySelector("[data-slot='radio-group-item-control']") as HTMLElement;

    compact.focus();
    expect(compact).toHaveFocus();

    // В браузере Space обрабатывает сам `<input>`; Kobalte дублирует обработчик
    // на кружке, поэтому в jsdom зовём его напрямую.
    fireEvent.keyDown(control, { key: " " });
    expect(compact).toBeChecked();
  });

  it("разворачивает горизонтальную группу в строку", () => {
    render(() => (
      <RadioGroup orientation="horizontal" aria-label="Плотность">
        <RadioGroupItem value="compact">
          <RadioGroupItemControl>
            <RadioGroupItemIndicator />
          </RadioGroupItemControl>
          <RadioGroupItemLabel>Плотно</RadioGroupItemLabel>
        </RadioGroupItem>
      </RadioGroup>
    ));

    const group = screen.getByRole("radiogroup", { name: "Плотность" });
    expect(group).toHaveAttribute("aria-orientation", "horizontal");
    expect(group.className).toContain("flex-row");
  });

  it("отдаёт выбранное значение в onChange", () => {
    const onChange = vi.fn();
    render(() => (
      <RadioGroup onChange={onChange} aria-label="Плотность">
        {DENSITIES.map((item) => (
          <RadioGroupItem value={item.value}>
            <RadioGroupItemControl>
              <RadioGroupItemIndicator />
            </RadioGroupItemControl>
            <RadioGroupItemLabel>{item.label}</RadioGroupItemLabel>
          </RadioGroupItem>
        ))}
      </RadioGroup>
    ));

    fireEvent.click(screen.getByRole("radio", { name: "Плотно" }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("compact");
  });

  it("недоступна для выбора в состоянии disabled", () => {
    render(() => (
      <RadioGroup disabled aria-label="Плотность">
        {DENSITIES.map((item) => (
          <RadioGroupItem value={item.value}>
            <RadioGroupItemControl>
              <RadioGroupItemIndicator />
            </RadioGroupItemControl>
            <RadioGroupItemLabel>{item.label}</RadioGroupItemLabel>
          </RadioGroupItem>
        ))}
      </RadioGroup>
    ));

    const compact = screen.getByRole("radio", { name: "Плотно" });
    expect(compact).toBeDisabled();

    fireEvent.click(compact);
    expect(compact).not.toBeChecked();
  });

  it("помечает ошибку через aria-invalid и показывает текст ошибки", () => {
    render(() => (
      <RadioGroup invalid aria-label="Плотность">
        <RadioGroupItem value="compact">
          <RadioGroupItemControl>
            <RadioGroupItemIndicator />
          </RadioGroupItemControl>
          <RadioGroupItemLabel>Плотно</RadioGroupItemLabel>
        </RadioGroupItem>
        <RadioGroupErrorMessage>Выберите плотность</RadioGroupErrorMessage>
      </RadioGroup>
    ));

    const group = screen.getByRole("radiogroup", { name: "Плотность" });
    const control = document.querySelector("[data-slot='radio-group-item-control']");
    const error = screen.getByRole("alert");

    expect(group).toHaveAttribute("aria-invalid", "true");
    expect(control).toHaveAttribute("data-invalid");
    expect(control?.className).toContain("data-[invalid]:border-destructive");
    expect(group.getAttribute("aria-describedby")?.split(" ")).toContain(error.id);
    expect(error.className).toContain("text-destructive");
  });

  it("связывает заголовок и описание группы с пунктами", () => {
    render(() => (
      <RadioGroup>
        <RadioGroupLabel>Плотность списка</RadioGroupLabel>
        <RadioGroupDescription>Влияет на высоту строк</RadioGroupDescription>
        <RadioGroupItem value="compact">
          <RadioGroupItemControl>
            <RadioGroupItemIndicator />
          </RadioGroupItemControl>
          <RadioGroupItemLabel>Плотно</RadioGroupItemLabel>
        </RadioGroupItem>
      </RadioGroup>
    ));

    const group = screen.getByRole("radiogroup", { name: "Плотность списка" });
    const radio = screen.getByRole("radio", { name: "Плотно" });

    expect(group).toHaveAttribute(
      "aria-describedby",
      screen.getByText("Влияет на высоту строк").id,
    );
    expect(radio.getAttribute("aria-describedby")?.split(" ")).toContain(
      screen.getByText("Влияет на высоту строк").id,
    );
  });

  it("позволяет переопределить класс и пробрасывает произвольные атрибуты", () => {
    render(() => (
      <RadioGroup class="custom-class" data-testid="density" aria-label="Плотность" />
    ));

    const group = screen.getByTestId("density");
    expect(group.className).toContain("custom-class");
    expect(screen.getByRole("radiogroup", { name: "Плотность" })).toBeInTheDocument();
  });

  it("внутри Field получает id, описание и признак ошибки", () => {
    render(() => (
      <Field invalid>
        <FieldLabel>Плотность</FieldLabel>
        <RadioGroup>
          <RadioGroupItem value="compact">
            <RadioGroupItemControl>
              <RadioGroupItemIndicator />
            </RadioGroupItemControl>
            <RadioGroupItemLabel>Плотно</RadioGroupItemLabel>
          </RadioGroupItem>
        </RadioGroup>
        <FieldDescription>Влияет на высоту строк</FieldDescription>
        <FieldError>Выберите плотность</FieldError>
      </Field>
    ));

    const group = screen.getByRole("radiogroup");
    const radio = screen.getByRole("radio", { name: "Плотно" });
    const describedBy = radio.getAttribute("aria-describedby") ?? "";

    expect(group).toHaveAttribute("aria-invalid", "true");
    expect(describedBy.split(" ")).toContain(screen.getByText("Влияет на высоту строк").id);
    expect(describedBy.split(" ")).toContain(screen.getByRole("alert").id);
    expect(group).toHaveAttribute("id", screen.getByText("Плотность").getAttribute("for") ?? "");
  });

  it("рисует точку выбранного пункта 8px", () => {
    render(() => (
      <RadioGroup defaultValue="md" aria-label="Плотность">
        <RadioGroupItem value="md">
          <RadioGroupItemControl>
            <RadioGroupItemIndicator />
          </RadioGroupItemControl>
          <RadioGroupItemLabel>Свободно</RadioGroupItemLabel>
        </RadioGroupItem>
      </RadioGroup>
    ));

    expect(document.querySelector('[data-slot="radio-group-item-indicator"]')?.className).toContain(
      "size-2",
    );
  });
});

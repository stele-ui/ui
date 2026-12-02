import { render, screen } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { describe, expect, it } from "vitest";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "./field";
import { Input } from "./input";

describe("Field", () => {
  it("связывает метку с контролом и подставляет id автоматически", () => {
    render(() => (
      <Field>
        <FieldLabel>Почта</FieldLabel>
        <Input type="email" />
      </Field>
    ));

    const input = screen.getByRole("textbox", { name: "Почта" });
    expect(input.id).not.toBe("");
    expect(screen.getByText("Почта")).toHaveAttribute("for", input.id);
  });

  it("собирает aria-describedby из подсказки и ошибки", () => {
    render(() => (
      <Field invalid>
        <FieldLabel>Почта</FieldLabel>
        <Input type="email" />
        <FieldDescription>Только рабочий адрес</FieldDescription>
        <FieldError>Адрес уже занят</FieldError>
      </Field>
    ));

    const input = screen.getByRole("textbox", { name: "Почта" });
    const ids = (input.getAttribute("aria-describedby") ?? "").split(" ");

    expect(ids).toContain(screen.getByText("Только рабочий адрес").id);
    expect(ids).toContain(screen.getByRole("alert").id);
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("group")).toHaveAttribute("data-invalid");
  });

  it("не ссылается на id, которых нет в разметке", () => {
    render(() => (
      <Field>
        <FieldLabel>Имя</FieldLabel>
        <Input />
      </Field>
    ));

    expect(screen.getByRole("textbox", { name: "Имя" })).not.toHaveAttribute("aria-describedby");
  });

  it("не рендерит пустой текст ошибки", () => {
    render(() => (
      <Field>
        <FieldLabel>Имя</FieldLabel>
        <Input />
        <FieldError>{undefined}</FieldError>
      </Field>
    ));

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("добавляет ошибку в aria-describedby, когда текст появился после отрисовки", () => {
    const [error, setError] = createSignal<string | undefined>(undefined);

    render(() => (
      <Field>
        <FieldLabel>Имя</FieldLabel>
        <Input />
        <FieldError>{error()}</FieldError>
      </Field>
    ));

    const input = screen.getByRole("textbox", { name: "Имя" });
    expect(input).not.toHaveAttribute("aria-describedby");

    setError("Поле обязательно");
    expect(input.getAttribute("aria-describedby")).toBe(screen.getByRole("alert").id);
  });

  it("передаёт disabled контролу внутри поля", () => {
    render(() => (
      <Field disabled>
        <FieldLabel>Имя</FieldLabel>
        <Input />
      </Field>
    ));

    expect(screen.getByRole("textbox", { name: "Имя" })).toBeDisabled();
    expect(screen.getByRole("group")).toHaveAttribute("data-disabled");
  });

  it("позволяет переопределить классы и пробрасывает произвольные атрибуты", () => {
    render(() => (
      <Field class="custom-class" data-testid="field" orientation="responsive">
        <FieldLabel>Имя</FieldLabel>
        <Input />
      </Field>
    ));

    const field = screen.getByTestId("field");
    expect(field.className).toContain("custom-class");
    expect(field.className).toContain("sm:flex-row");
    expect(field).toHaveAttribute("data-orientation", "responsive");
  });

  it("ставит data-orientation='vertical' по умолчанию", () => {
    render(() => (
      <Field data-testid="default-field">
        <FieldLabel>Имя</FieldLabel>
        <Input />
      </Field>
    ));

    expect(screen.getByTestId("default-field")).toHaveAttribute("data-orientation", "vertical");
  });

  it("выводит ошибки из массива errors в FieldError (одну текстом, несколько списком без дублей)", () => {
    const { unmount } = render(() => (
      <Field invalid>
        <FieldLabel>Пароль</FieldLabel>
        <Input type="password" />
        <FieldError errors={[{ message: "Минимум 8 символов" }, undefined, { message: "" }]} />
      </Field>
    ));

    const singleAlert = screen.getByRole("alert");
    expect(singleAlert).toHaveTextContent("Минимум 8 символов");
    expect(singleAlert.querySelector("ul")).toBeNull();
    unmount();

    render(() => (
      <Field invalid>
        <FieldLabel>Пароль</FieldLabel>
        <Input type="password" />
        <FieldError
          errors={[
            { message: "Минимум 8 символов" },
            { message: "Минимум 8 символов" },
            "Нужна хотя бы одна цифра",
          ]}
        />
      </Field>
    ));

    const multiAlert = screen.getByRole("alert");
    const items = multiAlert.querySelectorAll("li");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent("Минимум 8 символов");
    expect(items[1]).toHaveTextContent("Нужна хотя бы одна цифра");
    expect(multiAlert.querySelector("ul")?.className).toContain("list-disc");
  });

  it("собирает форму из fieldset, легенды, группы и разделителя (в том числе с подписью)", () => {
    render(() => (
      <FieldSet>
        <FieldLegend>Профиль</FieldLegend>
        <FieldGroup>
          <Field>
            <FieldLabel>Имя</FieldLabel>
            <Input />
          </Field>
          <FieldSeparator />
          <FieldSeparator>Или через SSO</FieldSeparator>
        </FieldGroup>
      </FieldSet>
    ));

    expect(screen.getByRole("group", { name: "Профиль" })).toBeInTheDocument();
    const separators = screen.getAllByRole("separator");
    expect(separators[0]).toHaveAttribute("data-slot", "field-separator");
    expect(separators[1]).toHaveAttribute("data-slot", "field-separator");

    const label = screen.getByText("Или через SSO");
    expect(label).toHaveAttribute("data-slot", "field-separator-content");
    expect(label.className).toContain("bg-background");
  });

  it("не отдаёт отступы подсказки и ошибки внешнему CSS", () => {
    render(() => (
      <Field>
        <FieldLabel>Почта</FieldLabel>
        <Input />
        <FieldDescription>Ответ придёт в течение дня</FieldDescription>
        <FieldError>Адрес без «@»</FieldError>
      </Field>
    ));

    // `m-0` обязателен: проза доки вешает на `<p>` свои 12px, и они
    // складывались с `gap` поля — 8px превращались в 20 и 32.
    expect(screen.getByText("Ответ придёт в течение дня").className).toContain("m-0");
    expect(screen.getByRole("alert").className).toContain("m-0");
  });
});

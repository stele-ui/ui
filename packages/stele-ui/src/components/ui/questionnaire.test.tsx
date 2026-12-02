import { render, screen } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { Questionnaire, QuestionnaireOption, QuestionnaireQuestion } from "./questionnaire";

function Form() {
  const [answers, setAnswers] = createSignal<Record<string, string[]>>({});
  return (
    <Questionnaire title="Уточню детали" onSubmit={setAnswers}>
      <QuestionnaireQuestion question="Какой формат ответа?" name="format">
        <QuestionnaireOption value="short">Коротко</QuestionnaireOption>
        <QuestionnaireOption value="full">Подробно</QuestionnaireOption>
      </QuestionnaireQuestion>
      <QuestionnaireQuestion question="Что добавить?" name="extra" multiple>
        <QuestionnaireOption value="sources">Источники</QuestionnaireOption>
        <QuestionnaireOption value="examples">Примеры</QuestionnaireOption>
      </QuestionnaireQuestion>
      <output data-testid="answers">{JSON.stringify(answers())}</output>
    </Questionnaire>
  );
}

describe("Questionnaire", () => {
  it("группирует вопросы в fieldset с legend и правильными ролями", () => {
    render(() => <Form />);

    expect(screen.getByRole("radiogroup", { name: "Какой формат ответа?" })).toHaveAttribute(
      "data-slot",
      "questionnaire-question",
    );
    expect(screen.getByRole("group", { name: "Что добавить?" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Коротко" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Источники" })).toBeInTheDocument();
  });

  it("собирает ответы и отправляет их по кнопке", async () => {
    render(() => <Form />);

    screen.getByRole("radio", { name: "Подробно" }).click();
    screen.getByRole("checkbox", { name: "Примеры" }).click();
    screen.getByRole("button", { name: "Отправить" }).click();

    expect(JSON.parse(screen.getByTestId("answers").textContent ?? "{}")).toEqual({
      format: ["full"],
      extra: ["examples"],
    });
  });

  it("исключает предвыбранный ответ из нативной отправки до монтирования", () => {
    const onSubmit = vi.fn();
    render(() => {
      const form = (
        <Questionnaire onSubmit={onSubmit}>
          <QuestionnaireQuestion question="Какой формат?" name="format">
            <QuestionnaireOption value="short" defaultChecked>
              Коротко
            </QuestionnaireOption>
          </QuestionnaireQuestion>
        </Questionnaire>
      ) as HTMLFormElement;

      expect(form.querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled).toBe(true);
      expect(Array.from(new FormData(form))).toEqual([]);
      return form;
    });

    const button = screen.getByRole("button", { name: "Отправить" });
    expect(button).toBeEnabled();
    button.click();
    expect(onSubmit).toHaveBeenCalledWith({ format: ["short"] });
  });

  it("в состоянии «отвечено» доступен только для чтения", () => {
    render(() => (
      <Questionnaire answered title="Готово">
        <QuestionnaireQuestion question="Какой формат?" name="format">
          <QuestionnaireOption value="short" checked>
            Коротко
          </QuestionnaireOption>
        </QuestionnaireQuestion>
      </Questionnaire>
    ));

    expect(screen.getByRole("radio", { name: "Коротко" })).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Отправить" })).not.toBeInTheDocument();
    expect(screen.getByText("Ответы отправлены")).toHaveAttribute(
      "data-slot",
      "questionnaire-answered",
    );
  });

  it("не отправляет форму повторно, когда анкета отвечена", () => {
    const onSubmit = vi.fn();
    render(() => (
      <Questionnaire answered onSubmit={onSubmit}>
        <QuestionnaireQuestion question="Вопрос" name="q">
          <QuestionnaireOption value="a">А</QuestionnaireOption>
        </QuestionnaireQuestion>
      </Questionnaire>
    ));

    const form = document.querySelector("[data-slot=questionnaire]");
    form?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("поддерживает предвыбранный вариант через defaultChecked в неуправляемом режиме", () => {
    const onSubmit = vi.fn();
    render(() => (
      <Questionnaire onSubmit={onSubmit}>
        <QuestionnaireQuestion question="Какой формат?" name="format">
          <QuestionnaireOption value="short" defaultChecked>
            Коротко
          </QuestionnaireOption>
          <QuestionnaireOption value="full">Подробно</QuestionnaireOption>
        </QuestionnaireQuestion>
      </Questionnaire>
    ));

    expect(screen.getByRole("radio", { name: "Коротко" })).toBeChecked();
    screen.getByRole("button", { name: "Отправить" }).click();
    expect(onSubmit).toHaveBeenCalledWith({ format: ["short"] });
  });

  it("переопределяет класс и пробрасывает атрибуты", () => {
    render(() => (
      <Questionnaire class="custom-class" data-testid="questionnaire" aria-label="Анкета" />
    ));
    const root = screen.getByTestId("questionnaire");
    expect(root.className).toContain("custom-class");
    expect(root).toHaveAttribute("aria-label", "Анкета");
    expect(root).toHaveAttribute("data-slot", "questionnaire");
  });
});

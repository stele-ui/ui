import { render, screen } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { Questionnaire, QuestionnaireOption, QuestionnaireQuestion } from "./questionnaire";

function Form() {
  const [answers, setAnswers] = createSignal<Record<string, string[]>>({});
  return (
    <Questionnaire title="I’ll get the details straight" onSubmit={setAnswers}>
      <QuestionnaireQuestion question="What’s the format of the answer?" name="format">
        <QuestionnaireOption value="short">Short</QuestionnaireOption>
        <QuestionnaireOption value="full">Detailed</QuestionnaireOption>
      </QuestionnaireQuestion>
      <QuestionnaireQuestion question="What do you want me to say?" name="extra" multiple>
        <QuestionnaireOption value="sources">Sources</QuestionnaireOption>
        <QuestionnaireOption value="examples">Examples</QuestionnaireOption>
      </QuestionnaireQuestion>
      <output data-testid="answers">{JSON.stringify(answers())}</output>
    </Questionnaire>
  );
}

describe("Questionnaire", () => {
  it("group questions in fieldset with legend and correct roles", () => {
    render(() => <Form />);

    expect(screen.getByRole("radiogroup", { name: "What’s the format of the answer?" })).toHaveAttribute(
      "data-slot",
      "questionnaire-question",
    );
    expect(screen.getByRole("group", { name: "What do you want me to say?" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Short" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Sources" })).toBeInTheDocument();
  });

  it("Gather answers and send them over the button", async () => {
    render(() => <Form />);

    screen.getByRole("radio", { name: "Detailed" }).click();
    screen.getByRole("checkbox", { name: "Examples" }).click();
    screen.getByRole("button", { name: "Send" }).click();

    expect(JSON.parse(screen.getByTestId("answers").textContent ?? "{}")).toEqual({
      format: ["full"],
      extra: ["examples"],
    });
  });

  it("excludes the selected response from the navigative shipment before the mounting", () => {
    const onSubmit = vi.fn();
    render(() => {
      const form = (
        <Questionnaire onSubmit={onSubmit}>
          <QuestionnaireQuestion question="What format?" name="format">
            <QuestionnaireOption value="short" defaultChecked>
              Short
            </QuestionnaireOption>
          </QuestionnaireQuestion>
        </Questionnaire>
      ) as HTMLFormElement;

      expect(form.querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled).toBe(true);
      expect(Array.from(new FormData(form))).toEqual([]);
      return form;
    });

    const button = screen.getByRole("button", { name: "Send" });
    expect(button).toBeEnabled();
    button.click();
    expect(onSubmit).toHaveBeenCalledWith({ format: ["short"] });
  });

  it("available only for reading", () => {
    render(() => (
      <Questionnaire answered title="Done">
        <QuestionnaireQuestion question="What format?" name="format">
          <QuestionnaireOption value="short" checked>
            Short
          </QuestionnaireOption>
        </QuestionnaireQuestion>
      </Questionnaire>
    ));

    expect(screen.getByRole("radio", { name: "Short" })).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Send" })).not.toBeInTheDocument();
    expect(screen.getByText("Replies sent")).toHaveAttribute(
      "data-slot",
      "questionnaire-answered",
    );
  });

  it("does not re-send the form when the questionnaire is answered", () => {
    const onSubmit = vi.fn();
    render(() => (
      <Questionnaire answered onSubmit={onSubmit}>
        <QuestionnaireQuestion question="Question" name="q">
          <QuestionnaireOption value="a">A</QuestionnaireOption>
        </QuestionnaireQuestion>
      </Questionnaire>
    ));

    const form = document.querySelector("[data-slot=questionnaire]");
    form?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("Supports the selected option via defaultChecked in unmanageable mode", () => {
    const onSubmit = vi.fn();
    render(() => (
      <Questionnaire onSubmit={onSubmit}>
        <QuestionnaireQuestion question="What format?" name="format">
          <QuestionnaireOption value="short" defaultChecked>
            Short
          </QuestionnaireOption>
          <QuestionnaireOption value="full">Detailed</QuestionnaireOption>
        </QuestionnaireQuestion>
      </Questionnaire>
    ));

    expect(screen.getByRole("radio", { name: "Short" })).toBeChecked();
    screen.getByRole("button", { name: "Send" }).click();
    expect(onSubmit).toHaveBeenCalledWith({ format: ["short"] });
  });

  it("Re-identifies class and drops attributes", () => {
    render(() => (
      <Questionnaire class="custom-class" data-testid="questionnaire" aria-label="Questionnaire" />
    ));
    const root = screen.getByTestId("questionnaire");
    expect(root.className).toContain("custom-class");
    expect(root).toHaveAttribute("aria-label", "Questionnaire");
    expect(root).toHaveAttribute("data-slot", "questionnaire");
  });
});

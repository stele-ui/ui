import { render, screen } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { PromptInput } from "./prompt-input";

function typeInto(field: HTMLElement, text: string) {
  field.textContent = text;
  (field as HTMLTextAreaElement).value = text;
  field.dispatchEvent(new InputEvent("input", { bubbles: true }));
}

describe("PromptInput", () => {
  it("renders field with a clue and an accessible dispatch button", () => {
    render(() => <PromptInput />);

    const textbox = screen.getByRole("textbox", { name: "Ask me something" });
    expect(textbox).toHaveAttribute("data-slot", "prompt-input-textarea");
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
    expect(screen.getByText("Enter")).toBeInTheDocument();
    expect(screen.getByText("Shift + Enter")).toBeInTheDocument();
  });

  it("allows a separate field name to be given via the inputLabel", () => {
    render(() => <PromptInput inputLabel="Model Prompto" placeholder="Enter question" />);
    expect(screen.getByRole("textbox", { name: "Model Prompto" })).toBeInTheDocument();
  });

  it("Sends the prompt on Enter and clears the field", async () => {
    const onSubmit = vi.fn();
    render(() => <PromptInput onSubmit={onSubmit} />);

    const field = screen.getByRole("textbox");
    typeInto(field, "Gather the report");
    field.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));

    expect(onSubmit).toHaveBeenCalledWith("Gather the report");
    expect(field).toHaveValue("");
  });

  it("On the Shift+Enter carries the string instead of sending", () => {
    const onSubmit = vi.fn();
    render(() => <PromptInput onSubmit={onSubmit} />);

    const field = screen.getByRole("textbox");
    typeInto(field, "First line");
    const event = new KeyboardEvent("keydown", {
      key: "Enter",
      shiftKey: true,
      bubbles: true,
      cancelable: true,
    });
    field.dispatchEvent(event);

    expect(onSubmit).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(false);
  });

  it("during generation lock field and show stop", () => {
    const onStop = vi.fn();
    render(() => <PromptInput busy onStop={onStop} defaultValue="As long as the answer goes on" />);

    const root = document.querySelector("[data-slot=prompt-input]");
    expect(root).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("textbox")).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Send" })).not.toBeInTheDocument();

    screen.getByRole("button", { name: "Stop Generator" }).click();
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it("Shows the meter when approaching the symbol limit", () => {
    render(() => <PromptInput maxLength={20} defaultValue="123456789012345" />);

    expect(screen.queryByText("15 / 20")).not.toBeInTheDocument();
    typeInto(screen.getByRole("textbox"), "12345678901234567");
    expect(screen.getByText("17 / 20")).toHaveAttribute("data-slot", "prompt-input-counter");
    expect(screen.getByRole("textbox")).toHaveAttribute("aria-describedby");
  });

  it("operating in a controlled way: value coming from outside", () => {
    const [value, setValue] = createSignal("Hey");
    render(() => <PromptInput value={value()} onValueChange={setValue} />);

    expect(screen.getByRole("textbox")).toHaveValue("Hey");
    typeInto(screen.getByRole("textbox"), "Hey, Steele");
    expect(value()).toBe("Hey, Steele");
  });

  it("holds the deposits in a separate slot", () => {
    render(() => <PromptInput attachments={<span>brief.pdf</span>} hint={false} />);

    expect(screen.getByText("brief.pdf").parentElement).toHaveAttribute(
      "data-slot",
      "prompt-input-attachments",
    );
    expect(document.querySelector("[data-slot=prompt-input-hint]")).not.toBeInTheDocument();
  });

  it("Re-identifies class and drops attributes", () => {
    render(() => <PromptInput class="custom-class" data-testid="prompt" aria-label="Prompte" />);
    const root = screen.getByTestId("prompt");
    expect(root.className).toContain("custom-class");
    expect(root).toHaveAttribute("data-slot", "prompt-input");
  });
});

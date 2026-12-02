import { createSignal } from "solid-js";
import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { Bold } from "lucide-solid";
import { Toggle } from "./toggle";

describe("Toggle", () => {
  it("рендерит кнопку-переключатель с доступным именем", () => {
    render(() => (
      <Toggle aria-label="Жирный">
        <Bold />
      </Toggle>
    ));

    const toggle = screen.getByRole("button", { name: "Жирный" });
    expect(toggle).toHaveAttribute("data-slot", "toggle");
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(toggle).toHaveAttribute("data-state", "off");
  });

  it("переключается по клику и сообщает новое состояние", () => {
    const onChange = vi.fn();
    render(() => <Toggle aria-label="Жирный" onChange={onChange} />);

    const toggle = screen.getByRole("button", { name: "Жирный" });
    fireEvent.click(toggle);

    expect(onChange).toHaveBeenCalledWith(true);
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(toggle).toHaveAttribute("data-state", "on");

    fireEvent.click(toggle);
    expect(onChange).toHaveBeenLastCalledWith(false);
    expect(toggle).toHaveAttribute("data-state", "off");
  });

  it("работает в контролируемом режиме и держит data-state синхронно с pressed", () => {
    const [pressed, setPressed] = createSignal(false);
    const onChange = vi.fn();
    render(() => <Toggle aria-label="Жирный" pressed={pressed()} onChange={onChange} />);

    const toggle = screen.getByRole("button", { name: "Жирный" });
    expect(toggle).toHaveAttribute("data-state", "off");

    // Клик вызывает onChange, но без обновления сигнала pressed атрибут data-state не должен рассинхронизироваться.
    fireEvent.click(toggle);
    expect(onChange).toHaveBeenCalledWith(true);
    expect(toggle).toHaveAttribute("data-state", "off");

    setPressed(true);
    expect(toggle).toHaveAttribute("data-state", "on");
  });

  it("применяет варианты и позволяет переопределить классы", () => {
    render(() => (
      <Toggle aria-label="Жирный" variant="outline" size="sm" class="custom-class" data-testid="t" />
    ));

    const toggle = screen.getByTestId("t");
    expect(toggle.className).toContain("border-border");
    expect(toggle.className).toContain("h-control-sm");
    expect(toggle.className).toContain("custom-class");
  });

  it("отличает включённое состояние от наведения рамкой", () => {
    render(() => <Toggle aria-label="Жирный" variant="outline" data-testid="t" />);

    // Наведение и включённое состояние делят одну ступень серого
    // (`--tag-bg` === `--accent`), поэтому у включённого есть ещё и рамка.
    expect(screen.getByTestId("t").className).toContain("data-[pressed]:border-ring");
  });

  it("иконочный размер совпадает по высоте с обычной кнопкой", () => {
    render(() => <Toggle aria-label="Жирный" size="icon" data-testid="t" />);
    expect(screen.getByTestId("t").className).toContain("size-control-md");
  });

  it("недоступен в состоянии disabled", () => {
    const onChange = vi.fn();
    render(() => <Toggle aria-label="Жирный" disabled onChange={onChange} />);

    const toggle = screen.getByRole("button", { name: "Жирный" });
    expect(toggle).toBeDisabled();
    fireEvent.click(toggle);
    expect(onChange).not.toHaveBeenCalled();
  });
});

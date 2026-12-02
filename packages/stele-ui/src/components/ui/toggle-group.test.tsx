import { createSignal } from "solid-js";
import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { ToggleGroup, ToggleGroupItem, ToggleGroupSeparator } from "./toggle-group";

describe("ToggleGroup", () => {
  it("рендерит группу с ролью group и доступным именем", () => {
    render(() => (
      <ToggleGroup aria-label="Начертание">
        <ToggleGroupItem value="bold">Ж</ToggleGroupItem>
        <ToggleGroupItem value="italic">К</ToggleGroupItem>
      </ToggleGroup>
    ));

    const group = screen.getByRole("group", { name: "Начертание" });
    expect(group).toHaveAttribute("data-slot", "toggle-group");
    expect(group).toHaveAttribute("data-orientation", "horizontal");
    expect(screen.getByRole("button", { name: "Ж" })).toHaveAttribute("data-state", "off");
  });

  it("переключает один пункт и снимает выделение с предыдущего", () => {
    const onChange = vi.fn();
    render(() => (
      <ToggleGroup defaultValue="bold" onChange={onChange}>
        <ToggleGroupItem value="bold">Ж</ToggleGroupItem>
        <ToggleGroupItem value="italic">К</ToggleGroupItem>
      </ToggleGroup>
    ));

    const bold = screen.getByRole("button", { name: "Ж" });
    const italic = screen.getByRole("button", { name: "К" });
    expect(bold).toHaveAttribute("data-state", "on");

    fireEvent.click(italic);

    expect(onChange).toHaveBeenLastCalledWith("italic");
    expect(italic).toHaveAttribute("data-state", "on");
    expect(italic).toHaveAttribute("aria-pressed", "true");
    expect(bold).toHaveAttribute("data-state", "off");
  });

  it("поддерживает множественный выбор", () => {
    const onChange = vi.fn();
    render(() => (
      <ToggleGroup multiple defaultValue={["bold"]} onChange={onChange}>
        <ToggleGroupItem value="bold">Ж</ToggleGroupItem>
        <ToggleGroupItem value="italic">К</ToggleGroupItem>
      </ToggleGroup>
    ));

    const bold = screen.getByRole("button", { name: "Ж" });
    const italic = screen.getByRole("button", { name: "К" });
    expect(bold).toHaveAttribute("data-state", "on");

    fireEvent.click(italic);

    expect(onChange).toHaveBeenLastCalledWith(["bold", "italic"]);
    expect(italic).toHaveAttribute("data-state", "on");
  });

  it("склеивает пункты общими границами", () => {
    render(() => (
      <ToggleGroup aria-label="Выравнивание" class="custom-class" data-testid="group">
        <ToggleGroupItem value="left">Л</ToggleGroupItem>
        <ToggleGroupItem value="center">Ц</ToggleGroupItem>
      </ToggleGroup>
    ));

    const group = screen.getByTestId("group");
    expect(group.className).toContain("custom-class");
    expect(screen.getByRole("button", { name: "Л" }).className).toContain("-ms-px");
  });

  it("в вертикальной раскладке склеивает пункты по вертикали", () => {
    render(() => (
      <ToggleGroup aria-label="Выравнивание" orientation="vertical">
        <ToggleGroupItem value="left">Л</ToggleGroupItem>
        <ToggleGroupItem value="right">П</ToggleGroupItem>
      </ToggleGroup>
    ));

    const item = screen.getByRole("button", { name: "П" });
    expect(item.className).toContain("-mt-px");
    expect(item.className).not.toContain("-ml-px");
    expect(item.className).toContain("rounded-t-none");
  });

  it("разворачивает разделитель по оси группы", () => {
    render(() => (
      <ToggleGroup aria-label="Формат" orientation="vertical">
        <ToggleGroupItem value="bold">Ж</ToggleGroupItem>
        <ToggleGroupSeparator />
      </ToggleGroup>
    ));

    const separator = screen.getByRole("separator");
    expect(separator).toHaveAttribute("aria-orientation", "horizontal");
    expect(separator.className).toContain("h-px");
  });

  it("показывает активный пункт рамкой, а не только заливкой", () => {
    render(() => (
      <ToggleGroup aria-label="Начертание" defaultValue="bold">
        <ToggleGroupItem value="bold">Ж</ToggleGroupItem>
      </ToggleGroup>
    ));

    // `hover:bg-tag` и `data-[pressed]:bg-accent` — одна и та же ступень
    // серого, поэтому включённый пункт обязан отличаться ещё и рамкой.
    expect(screen.getByRole("button", { name: "Ж" }).className).toContain(
      "data-[pressed]:border-ring",
    );
  });

  it("рисует разделитель между блоками", () => {
    render(() => (
      <ToggleGroup aria-label="Формат">
        <ToggleGroupItem value="bold">Ж</ToggleGroupItem>
        <ToggleGroupSeparator />
        <ToggleGroupItem value="code">Код</ToggleGroupItem>
      </ToggleGroup>
    ));

    expect(screen.getByRole("separator")).toHaveAttribute("data-slot", "toggle-group-separator");
  });

  it("блокирует всю группу", () => {
    const onChange = vi.fn();
    render(() => (
      <ToggleGroup aria-label="Формат" disabled onChange={onChange}>
        <ToggleGroupItem value="bold">Ж</ToggleGroupItem>
      </ToggleGroup>
    ));

    const item = screen.getByRole("button", { name: "Ж" });
    expect(item).toBeDisabled();
    fireEvent.click(item);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("держит data-state синхронно с контролируемым value", () => {
    const [val, setVal] = createSignal<string | null>("bold");
    const onChange = vi.fn();

    render(() => (
      <ToggleGroup aria-label="Начертание" value={val()} onChange={onChange}>
        <ToggleGroupItem value="bold">Ж</ToggleGroupItem>
        <ToggleGroupItem value="italic">К</ToggleGroupItem>
      </ToggleGroup>
    ));

    const bold = screen.getByRole("button", { name: "Ж" });
    const italic = screen.getByRole("button", { name: "К" });
    expect(bold).toHaveAttribute("data-state", "on");
    expect(italic).toHaveAttribute("data-state", "off");

    // Клик по "К" без смены сигнала val() не должен менять data-state
    fireEvent.click(italic);
    expect(onChange).toHaveBeenCalledWith("italic");
    expect(bold).toHaveAttribute("data-state", "on");
    expect(italic).toHaveAttribute("data-state", "off");

    setVal("italic");
    expect(bold).toHaveAttribute("data-state", "off");
    expect(italic).toHaveAttribute("data-state", "on");
  });
});

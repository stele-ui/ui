import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import {
  Switch,
  SwitchControl,
  SwitchDescription,
  SwitchErrorMessage,
  SwitchLabel,
  SwitchThumb,
} from "./switch";
import { Field, FieldDescription, FieldError, FieldLabel } from "./field";

/** Разметка тумблера: трек + бегунок + подпись. */
function Notifications(props: { label?: string; description?: string }) {
  return (
    <Switch>
      <SwitchControl>
        <SwitchThumb />
      </SwitchControl>
      <SwitchLabel>{props.label ?? "Уведомления"}</SwitchLabel>
      {props.description ? (
        <SwitchDescription>{props.description}</SwitchDescription>
      ) : null}
    </Switch>
  );
}

describe("Switch", () => {
  it("рендерит переключатель с доступным именем и частями по data-slot", () => {
    render(() => <Notifications />);

    const control = screen.getByRole("switch", { name: "Уведомления" });
    const root = control.closest("[data-slot='switch']");

    expect(root).not.toBeNull();
    expect(root).toHaveAttribute("data-state", "off");
    expect(root?.className).toContain("group/switch");
    expect(control.closest("[data-slot='switch-control']")).not.toBeNull();
    expect(document.querySelector("[data-slot='switch-thumb']")).not.toBeNull();
  });

  it("переключается по клику и меняет data-state на on/off", () => {
    render(() => <Notifications />);

    const control = screen.getByRole("switch", { name: "Уведомления" });
    const root = control.closest("[data-slot='switch']");
    const track = document.querySelector("[data-slot='switch-control']");

    fireEvent.click(control);
    expect(control).toBeChecked();
    expect(root).toHaveAttribute("data-state", "on");
    expect(track).toHaveAttribute("data-state", "on");

    fireEvent.click(control);
    expect(control).not.toBeChecked();
    expect(root).toHaveAttribute("data-state", "off");
  });

  it("переключается кликом по треку", () => {
    render(() => <Notifications />);

    const control = screen.getByRole("switch", { name: "Уведомления" });
    const track = document.querySelector("[data-slot='switch-control']") as HTMLElement;

    fireEvent.click(track);

    expect(control).toBeChecked();
    expect(track).toHaveAttribute("data-state", "on");
  });

  it("включается по defaultChecked", () => {
    render(() => (
      <Switch defaultChecked>
        <SwitchControl />
        <SwitchLabel>Автозапуск</SwitchLabel>
      </Switch>
    ));

    const control = screen.getByRole("switch", { name: "Автозапуск" });
    expect(control).toBeChecked();
    expect(control.closest("[data-slot='switch']")).toHaveAttribute("data-state", "on");
  });

  it("не переключается, пока контролируемый проп не обновлён", () => {
    render(() => (
      <Switch checked={false} onChange={() => {}}>
        <SwitchControl />
        <SwitchLabel>Автозапуск</SwitchLabel>
      </Switch>
    ));

    const control = screen.getByRole("switch", { name: "Автозапуск" });
    const root = control.closest("[data-slot='switch']");

    fireEvent.click(control);

    expect(control).not.toBeChecked();
    expect(root).toHaveAttribute("data-state", "off");
  });

  it("принимает фокус и переключается по Space", () => {
    render(() => <Notifications />);

    const control = screen.getByRole("switch", { name: "Уведомления" });
    const track = document.querySelector("[data-slot='switch-control']") as HTMLElement;

    control.focus();
    expect(control).toHaveFocus();

    // В браузере Space обрабатывает сам `<input>`; Kobalte дублирует обработчик
    // на треке, поэтому в jsdom зовём его напрямую.
    fireEvent.keyDown(track, { key: " " });
    expect(control).toBeChecked();
  });

  it("отдаёт состояние в onChange", () => {
    const onChange = vi.fn();
    render(() => (
      <Switch onChange={onChange}>
        <SwitchControl />
        <SwitchLabel>Автозапуск</SwitchLabel>
      </Switch>
    ));

    fireEvent.click(screen.getByRole("switch", { name: "Автозапуск" }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("недоступен для переключения в состоянии disabled", () => {
    render(() => (
      <Switch disabled>
        <SwitchControl />
        <SwitchLabel>Автозапуск</SwitchLabel>
      </Switch>
    ));

    const control = screen.getByRole("switch", { name: "Автозапуск" });
    expect(control).toBeDisabled();

    fireEvent.click(control);
    expect(control).not.toBeChecked();
  });

  it("помечает ошибку через aria-invalid и показывает текст ошибки", () => {
    render(() => (
      <Switch invalid>
        <SwitchControl />
        <SwitchLabel>Автозапуск</SwitchLabel>
        <SwitchErrorMessage>Недоступно в демо-режиме</SwitchErrorMessage>
      </Switch>
    ));

    const control = screen.getByRole("switch", { name: "Автозапуск" });
    const track = document.querySelector("[data-slot='switch-control']");
    const error = screen.getByRole("alert");

    expect(control).toHaveAttribute("aria-invalid", "true");
    expect(track).toHaveAttribute("data-invalid");
    expect(track?.className).toContain("data-[invalid]:border-destructive");
    expect(control.getAttribute("aria-describedby")?.split(" ")).toContain(error.id);
    expect(error.className).toContain("text-destructive");
  });

  it("позволяет переопределить класс и пробрасывает произвольные атрибуты", () => {
    render(() => (
      <Switch class="custom-class" data-testid="notify" aria-label="Уведомления">
        <SwitchControl />
      </Switch>
    ));

    const root = screen.getByTestId("notify");
    expect(root.className).toContain("custom-class");
    expect(screen.getByRole("switch", { name: "Уведомления" })).toBeInTheDocument();
  });

  it("внутри Field получает id, описание и признак ошибки", () => {
    render(() => (
      <Field invalid>
        <FieldLabel>Автозапуск</FieldLabel>
        <Switch>
          <SwitchControl />
        </Switch>
        <FieldDescription>Стартует вместе с системой</FieldDescription>
        <FieldError>Недостаточно прав</FieldError>
      </Field>
    ));

    const control = screen.getByRole("switch", { name: "Автозапуск" });
    const describedBy = control.getAttribute("aria-describedby") ?? "";

    expect(control).toHaveAttribute("aria-invalid", "true");
    expect(describedBy.split(" ")).toContain(screen.getByText("Стартует вместе с системой").id);
    expect(describedBy.split(" ")).toContain(screen.getByRole("alert").id);
    expect(screen.getByText("Автозапуск")).toHaveAttribute("for", control.id);
  });

  it("красит бегунок токенами, а не фиксированным светлым кругом", () => {
    render(() => (
      <Switch defaultChecked aria-label="Уведомления">
        <SwitchControl />
      </Switch>
    ));

    const thumb = document.querySelector('[data-slot="switch-thumb"]');
    // Пара `--foreground` / `--primary-foreground` переворачивается вместе с
    // темой: `bg-card` в тёмной теме сливался с выключенным треком.
    expect(thumb?.className).toContain("bg-foreground");
    expect(thumb?.className).toContain("data-[checked]:bg-primary-foreground");
    expect(thumb?.className).not.toContain("bg-card");
  });
});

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

/** Tumble marking: track + Runner + signature. */
function Notifications(props: { label?: string; description?: string }) {
  return (
    <Switch>
      <SwitchControl>
        <SwitchThumb />
      </SwitchControl>
      <SwitchLabel>{props.label ?? "Notifications"}</SwitchLabel>
      {props.description ? (
        <SwitchDescription>{props.description}</SwitchDescription>
      ) : null}
    </Switch>
  );
}

describe("Switch", () => {
  it("Resends the switch with an accessible name and parts by data-slot", () => {
    render(() => <Notifications />);

    const control = screen.getByRole("switch", { name: "Notifications" });
    const root = control.closest("[data-slot='switch']");

    expect(root).not.toBeNull();
    expect(root).toHaveAttribute("data-state", "off");
    expect(root?.className).toContain("group/switch");
    expect(control.closest("[data-slot='switch-control']")).not.toBeNull();
    expect(document.querySelector("[data-slot='switch-thumb']")).not.toBeNull();
  });

  it("Switches by click and changes the data-state to on/off", () => {
    render(() => <Notifications />);

    const control = screen.getByRole("switch", { name: "Notifications" });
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

  it("Switches by click on track", () => {
    render(() => <Notifications />);

    const control = screen.getByRole("switch", { name: "Notifications" });
    const track = document.querySelector("[data-slot='switch-control']") as HTMLElement;

    fireEvent.click(track);

    expect(control).toBeChecked();
    expect(track).toHaveAttribute("data-state", "on");
  });

  it("is active", () => {
    render(() => (
      <Switch defaultChecked>
        <SwitchControl />
        <SwitchLabel>Autostart</SwitchLabel>
      </Switch>
    ));

    const control = screen.getByRole("switch", { name: "Autostart" });
    expect(control).toBeChecked();
    expect(control.closest("[data-slot='switch']")).toHaveAttribute("data-state", "on");
  });

  it("Doesn’t switch until the controlled is up to date", () => {
    render(() => (
      <Switch checked={false} onChange={() => {}}>
        <SwitchControl />
        <SwitchLabel>Autostart</SwitchLabel>
      </Switch>
    ));

    const control = screen.getByRole("switch", { name: "Autostart" });
    const root = control.closest("[data-slot='switch']");

    fireEvent.click(control);

    expect(control).not.toBeChecked();
    expect(root).toHaveAttribute("data-state", "off");
  });

  it("Accepts focus and changes on Space", () => {
    render(() => <Notifications />);

    const control = screen.getByRole("switch", { name: "Notifications" });
    const track = document.querySelector("[data-slot='switch-control']") as HTMLElement;

    control.focus();
    expect(control).toHaveFocus();

    // Space handles it in the browser `<input>`; Kobalte duplicates the processor
    // On the track, so we call it jsdom directly.
    fireEvent.keyDown(track, { key: " " });
    expect(control).toBeChecked();
  });

  it("gives a fortune to onChange", () => {
    const onChange = vi.fn();
    render(() => (
      <Switch onChange={onChange}>
        <SwitchControl />
        <SwitchLabel>Autostart</SwitchLabel>
      </Switch>
    ));

    fireEvent.click(screen.getByRole("switch", { name: "Autostart" }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("not available for switching in disabled state", () => {
    render(() => (
      <Switch disabled>
        <SwitchControl />
        <SwitchLabel>Autostart</SwitchLabel>
      </Switch>
    ));

    const control = screen.getByRole("switch", { name: "Autostart" });
    expect(control).toBeDisabled();

    fireEvent.click(control);
    expect(control).not.toBeChecked();
  });

  it("Marks error through aria-invalid and shows text of error", () => {
    render(() => (
      <Switch invalid>
        <SwitchControl />
        <SwitchLabel>Autostart</SwitchLabel>
        <SwitchErrorMessage>Unaccessible in Demo Mode</SwitchErrorMessage>
      </Switch>
    ));

    const control = screen.getByRole("switch", { name: "Autostart" });
    const track = document.querySelector("[data-slot='switch-control']");
    const error = screen.getByRole("alert");

    expect(control).toHaveAttribute("aria-invalid", "true");
    expect(track).toHaveAttribute("data-invalid");
    expect(track?.className).toContain("data-invalid:border-destructive");
    expect(control.getAttribute("aria-describedby")?.split(" ")).toContain(error.id);
    expect(error.className).toContain("text-destructive");
  });

  it("allows the class to be re-defined and throws arbitrary attributes", () => {
    render(() => (
      <Switch class="custom-class" data-testid="notify" aria-label="Notifications">
        <SwitchControl />
      </Switch>
    ));

    const root = screen.getByTestId("notify");
    expect(root.className).toContain("custom-class");
    expect(screen.getByRole("switch", { name: "Notifications" })).toBeInTheDocument();
  });

  it("In Field receives id, description and error", () => {
    render(() => (
      <Field invalid>
        <FieldLabel>Autostart</FieldLabel>
        <Switch>
          <SwitchControl />
        </Switch>
        <FieldDescription>Starts with the system</FieldDescription>
        <FieldError>Not enough rights</FieldError>
      </Field>
    ));

    const control = screen.getByRole("switch", { name: "Autostart" });
    const describedBy = control.getAttribute("aria-describedby") ?? "";

    expect(control).toHaveAttribute("aria-invalid", "true");
    expect(describedBy.split(" ")).toContain(screen.getByText("Starts with the system").id);
    expect(describedBy.split(" ")).toContain(screen.getByRole("alert").id);
    expect(screen.getByText("Autostart")).toHaveAttribute("for", control.id);
  });

  it("Paints the runner with currents, not a fixed light circle", () => {
    render(() => (
      <Switch defaultChecked aria-label="Notifications">
        <SwitchControl />
      </Switch>
    ));

    const thumb = document.querySelector('[data-slot="switch-thumb"]');
    // Pair `--foreground` / `--primary-foreground` turned with
    // theme: `bg-card` In the dark, he was dangling with the track off.
    expect(thumb?.className).toContain("bg-foreground");
    expect(thumb?.className).toContain("data-checked:bg-primary-foreground");
    expect(thumb?.className).not.toContain("bg-card");
  });
});

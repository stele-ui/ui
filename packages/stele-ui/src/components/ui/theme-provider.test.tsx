import { render, screen } from "@solidjs/testing-library";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ThemeProvider, ThemeToggle, useTheme } from "./theme-provider";

/** The context user shows the theme and gives the buttons to switch. */
function ThemeProbe() {
  const theme = useTheme();
  return (
    <div>
      <span data-testid="theme">{theme.theme()}</span>
      <span data-testid="resolved">{theme.resolvedTheme()}</span>
      <button type="button" onClick={() => theme.setTheme("dark")}>
        Dark
      </button>
      <button type="button" onClick={() => theme.toggle()}>
        Switch
      </button>
    </div>
  );
}

beforeEach(() => {
  document.documentElement.classList.remove("dark");
  localStorage.clear();
});

afterEach(() => {
  document.documentElement.classList.remove("dark");
  localStorage.clear();
});

describe("ThemeProvider", () => {
  it("default follows the system theme", () => {
    render(() => (
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    ));

    expect(screen.getByTestId("theme")).toHaveTextContent("system");
    expect(screen.getByTestId("resolved")).toHaveTextContent("light");
  });

  it("Puts the dark class on html and saves the choice", () => {
    render(() => (
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    ));

    screen.getByRole("button", { name: "Dark" }).click();

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("stele-theme")).toBe("dark");
    expect(screen.getByTestId("resolved")).toHaveTextContent("dark");
  });

  it("Switches the subject back and forth", () => {
    render(() => (
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    ));

    screen.getByRole("button", { name: "Switch" }).click();
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    screen.getByRole("button", { name: "Switch" }).click();
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem("stele-theme")).toBe("light");
  });

  it("gives the value from the localStorage when downloading", () => {
    localStorage.setItem("stele-theme", "dark");

    render(() => (
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    ));

    expect(screen.getByTestId("theme")).toHaveTextContent("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("renders online script to drawing", () => {
    render(() => (
      <ThemeProvider storageKey="custom-theme">
        <span>Contact</span>
      </ThemeProvider>
    ));

    const script = document.querySelector("script")!;
    expect(script.textContent).toContain("custom-theme");
    expect(script.textContent).toContain("prefers-color-scheme: dark");
    expect(script.textContent).toContain("--background");
  });

  it("shieldes the corner brackets in key and reads the saved subject on the original key", () => {
    const storageKey = 'theme<"workspace">';
    localStorage.setItem(storageKey, "dark");
    render(() => <ThemeProvider storageKey={storageKey} />);

    const script = document.querySelector("script")!.textContent!;
    expect(script).toContain("\\u003c");
    expect(script).not.toContain("<");

    document.documentElement.classList.remove("dark");
    new Function(script)();
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("does not rewrite the-color by an empty value", () => {
    const meta = document.createElement("meta");
    meta.setAttribute("name", "theme-color");
    meta.setAttribute("content", "#f5f5f7");
    document.head.appendChild(meta);

    render(() => (
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    ));
    screen.getByRole("button", { name: "Dark" }).click();

    // jsdom does not use theme.css, so the calculated current is empty --
    // and the provider is obliged to leave the value behind, not write it down "".
    expect(meta.getAttribute("content")).toBe("#f5f5f7");
    meta.remove();
  });

  it("ThemeToggle changes the theme and announces the state", () => {
    render(() => (
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    ));

    const toggle = screen.getByRole("button", { name: "Switch to dark theme" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");

    toggle.click();

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(screen.getByRole("button", { name: "Switch to light theme" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("Sets the dark class to the drawing when the choice is saved", () => {
    localStorage.setItem("stele-theme", "dark");
    document.documentElement.classList.remove("dark");

    render(() => (
      <ThemeProvider>
        <span>Contact</span>
      </ThemeProvider>
    ));

    // Brouser does an online script until the first drawing -- repeat it here
    // And make sure the flash isn’t bright.
    new Function(document.querySelector("script")!.textContent!)();

    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("does not lose wood condition when changing subject", () => {
    render(() => (
      <ThemeProvider>
        <input aria-label="Blackberries" />
        <ThemeProbe />
      </ThemeProvider>
    ));

    const input = screen.getByLabelText("Blackberries") as HTMLInputElement;
    input.value = "Draft";

    screen.getByRole("button", { name: "Switch" }).click();

    // The same node, not a repainted one: the theme changes the class to html, not the tree.
    expect(screen.getByLabelText("Blackberries")).toBe(input);
    expect(input.value).toBe("Draft");
  });

  it("ThemeToggle uses the user aria-label as a default number", () => {
    render(() => (
      <ThemeProvider>
        <ThemeToggle aria-label="Switch theme" />
      </ThemeProvider>
    ));

    const toggle = screen.getByRole("button", { name: "Switch theme" });
    expect(toggle).toHaveAttribute("title", "Switch theme");
  });
});

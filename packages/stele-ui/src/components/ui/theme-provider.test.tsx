import { render, screen } from "@solidjs/testing-library";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ThemeProvider, ThemeToggle, useTheme } from "./theme-provider";

/** Потребитель контекста: показывает тему и даёт кнопки для переключения. */
function ThemeProbe() {
  const theme = useTheme();
  return (
    <div>
      <span data-testid="theme">{theme.theme()}</span>
      <span data-testid="resolved">{theme.resolvedTheme()}</span>
      <button type="button" onClick={() => theme.setTheme("dark")}>
        Тёмная
      </button>
      <button type="button" onClick={() => theme.toggle()}>
        Переключить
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
  it("по умолчанию следует системной теме", () => {
    render(() => (
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    ));

    expect(screen.getByTestId("theme")).toHaveTextContent("system");
    expect(screen.getByTestId("resolved")).toHaveTextContent("light");
  });

  it("ставит класс dark на html и сохраняет выбор", () => {
    render(() => (
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    ));

    screen.getByRole("button", { name: "Тёмная" }).click();

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("stele-theme")).toBe("dark");
    expect(screen.getByTestId("resolved")).toHaveTextContent("dark");
  });

  it("переключает тему туда и обратно", () => {
    render(() => (
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    ));

    screen.getByRole("button", { name: "Переключить" }).click();
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    screen.getByRole("button", { name: "Переключить" }).click();
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem("stele-theme")).toBe("light");
  });

  it("отдаёт значение из localStorage при загрузке", () => {
    localStorage.setItem("stele-theme", "dark");

    render(() => (
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    ));

    expect(screen.getByTestId("theme")).toHaveTextContent("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("рендерит инлайн-скрипт до отрисовки", () => {
    render(() => (
      <ThemeProvider storageKey="custom-theme">
        <span>Контент</span>
      </ThemeProvider>
    ));

    const script = document.querySelector("script")!;
    expect(script.textContent).toContain("custom-theme");
    expect(script.textContent).toContain("prefers-color-scheme: dark");
    expect(script.textContent).toContain("--background");
  });

  it("экранирует угловые скобки в ключе и читает сохранённую тему по исходному ключу", () => {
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

  it("не перезаписывает theme-color пустым значением", () => {
    const meta = document.createElement("meta");
    meta.setAttribute("name", "theme-color");
    meta.setAttribute("content", "#f5f5f7");
    document.head.appendChild(meta);

    render(() => (
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    ));
    screen.getByRole("button", { name: "Тёмная" }).click();

    // jsdom не применяет theme.css, поэтому вычисленный токен пуст —
    // и провайдер обязан оставить прежнее значение, а не записать "".
    expect(meta.getAttribute("content")).toBe("#f5f5f7");
    meta.remove();
  });

  it("ThemeToggle переключает тему и объявляет состояние", () => {
    render(() => (
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    ));

    const toggle = screen.getByRole("button", { name: "Включить тёмную тему" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");

    toggle.click();

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(screen.getByRole("button", { name: "Включить светлую тему" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("ставит класс dark до отрисовки, когда выбор уже сохранён", () => {
    localStorage.setItem("stele-theme", "dark");
    document.documentElement.classList.remove("dark");

    render(() => (
      <ThemeProvider>
        <span>Контент</span>
      </ThemeProvider>
    ));

    // Браузер выполняет инлайн-скрипт до первой отрисовки — повторяем это здесь
    // и проверяем, что вспышки светлым не будет.
    new Function(document.querySelector("script")!.textContent!)();

    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("не теряет состояние дерева при смене темы", () => {
    render(() => (
      <ThemeProvider>
        <input aria-label="Черновик" />
        <ThemeProbe />
      </ThemeProvider>
    ));

    const input = screen.getByLabelText("Черновик") as HTMLInputElement;
    input.value = "черновик";

    screen.getByRole("button", { name: "Переключить" }).click();

    // Тот же узел, а не перерисованный: тема меняет класс на html, а не дерево.
    expect(screen.getByLabelText("Черновик")).toBe(input);
    expect(input.value).toBe("черновик");
  });

  it("ThemeToggle использует пользовательский aria-label в качестве title по умолчанию", () => {
    render(() => (
      <ThemeProvider>
        <ThemeToggle aria-label="Switch theme" />
      </ThemeProvider>
    ));

    const toggle = screen.getByRole("button", { name: "Switch theme" });
    expect(toggle).toHaveAttribute("title", "Switch theme");
  });
});

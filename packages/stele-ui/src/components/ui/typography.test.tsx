import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Typography } from "./typography";

describe("Typography", () => {
  it("рендерит текст статьи базовым кеглем кита", () => {
    render(() => (
      <Typography data-testid="typography">
        <h2>Установка</h2>
        <p>Компонент ставится одной командой.</p>
      </Typography>
    ));

    const typography = screen.getByTestId("typography");
    expect(typography).toHaveAttribute("data-slot", "typography");
    expect(typography.className).toContain("text-sm");
    expect(screen.getByRole("heading", { name: "Установка", level: 2 })).toBeInTheDocument();
  });

  it("оформляет списки, инлайновый код и таблицы", () => {
    render(() => (
      <Typography data-testid="typography">
        <ul>
          <li>Первый пункт</li>
        </ul>
        <p>
          Флаг <code>--background</code>
        </p>
        <table>
          <thead>
            <tr>
              <th>Проп</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>size</td>
            </tr>
          </tbody>
        </table>
      </Typography>
    ));

    expect(screen.getByRole("list")).toBeInTheDocument();
    expect(screen.getByText("--background").tagName).toBe("CODE");
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Проп" })).toBeInTheDocument();
  });

  it("помечает ссылки и блоки с логической осью", () => {
    render(() => (
      <Typography data-testid="typography">
        <p>
          <a href="/docs">Документация</a>
        </p>
        <blockquote>Цитата из контракта</blockquote>
      </Typography>
    ));

    expect(screen.getByRole("link", { name: "Документация" })).toBeInTheDocument();
    expect(screen.getByTestId("typography").className).toContain("[&_blockquote]:border-s-2");
    expect(screen.getByTestId("typography").className).toContain("[&_a]:underline");
  });

  it("позволяет переопределить класс снаружи и пробрасывает атрибуты", () => {
    render(() => <Typography class="custom" aria-label="Описание компонента" data-testid="t" />);

    const typography = screen.getByTestId("t");
    expect(typography.className).toContain("custom");
    expect(typography).toHaveAttribute("aria-label", "Описание компонента");
  });
});

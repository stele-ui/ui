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

  it("держит ступени заголовков h1–h6 без спуска ниже 14px", () => {
    render(() => (
      <Typography data-testid="typography">
        <h1>Первый</h1>
        <h2>Второй</h2>
        <h3>Третий</h3>
        <h4>Четвёртый</h4>
        <h5>Пятый</h5>
        <h6>Шестой</h6>
      </Typography>
    ));

    const className = screen.getByTestId("typography").className;
    expect(className).toContain("[&_h1]:text-2xl");
    expect(className).toContain("[&_h2]:text-xl");
    expect(className).toContain("[&_h3]:text-h3");
    // Ниже третьего уровня кегль не растёт: h4–h6 остаются 14px.
    expect(className).toContain("[&_h4]:text-sm");
    expect(className).toContain("[&_h5]:text-sm");
    expect(className).toContain("[&_h6]:text-sm");
    expect(className).toContain("[&_h6]:text-muted-foreground");
  });

  it("не отбивает первый блок сверху и держит шаг 20px между блоками", () => {
    render(() => <Typography data-testid="typography" />);

    const className = screen.getByTestId("typography").className;
    expect(className).toContain("[&>*:first-child]:mt-0");
    expect(className).toContain("[&>*+*]:mt-5");
    // После заголовка текст стоит ближе, чем блоки друг к другу.
    expect(className).toContain(
      "[&_:is(h1,h2,h3,h4,h5,h6)+:is(p,ul,ol,blockquote,pre,table,figure)]:mt-2.5",
    );
  });

  it("даёт вложенному списку свой отступ и прокрутку блоку кода", () => {
    render(() => (
      <Typography data-testid="typography">
        <ul>
          <li>
            Внешний пункт
            <ul>
              <li>Вложенный пункт</li>
            </ul>
          </li>
        </ul>
        <pre>
          <code>const value = 1;</code>
        </pre>
      </Typography>
    ));

    const className = screen.getByTestId("typography").className;
    expect(className).toContain("[&_li>ul]:ps-5.5");
    expect(className).toContain("[&_pre]:overflow-x-auto");
    // Длинный инлайновый код переносится, а не растягивает страницу.
    expect(className).toContain("wrap-break-word");
    expect(className).not.toContain("[&_code]:whitespace-nowrap");
  });
});

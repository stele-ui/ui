import { render, screen } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { Pagination } from "./pagination";

describe("Pagination", () => {
  it("рендерит навигацию с доступным именем и кнопками страниц", () => {
    render(() => <Pagination count={5} defaultPage={1} />);

    const nav = screen.getByRole("navigation", { name: "Пагинация" });
    expect(nav).toHaveAttribute("data-slot", "pagination");
    expect(screen.getByRole("button", { name: "Назад" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Вперёд" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Страница 5" })).toBeInTheDocument();
  });

  it("помечает текущую страницу aria-current", () => {
    render(() => <Pagination count={5} defaultPage={2} />);

    expect(screen.getByRole("button", { name: "Страница 2" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("button", { name: "Страница 3" })).not.toHaveAttribute("aria-current");
  });

  it("усекает длинный диапазон многоточием", () => {
    render(() => <Pagination count={20} defaultPage={10} />);

    expect(document.querySelector('[data-slot="pagination-ellipsis"]')).not.toBeNull();
    expect(screen.getByRole("button", { name: "Страница 1" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Страница 20" })).toBeInTheDocument();
  });

  it("сообщает о смене страницы наружу", () => {
    const onPageChange = vi.fn();
    render(() => <Pagination count={5} defaultPage={1} onPageChange={onPageChange} />);

    screen.getByRole("button", { name: "Страница 3" }).click();
    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it("переключает страницу в контролируемом режиме", () => {
    const [page, setPage] = createSignal(1);
    render(() => <Pagination count={5} page={page()} onPageChange={setPage} />);

    screen.getByRole("button", { name: "Вперёд" }).click();
    expect(page()).toBe(2);
    expect(screen.getByRole("button", { name: "Страница 2" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("блокирует «назад» на первой странице и пробрасывает атрибуты", () => {
    render(() => <Pagination count={5} defaultPage={1} data-testid="pagination" />);

    expect(screen.getByRole("button", { name: "Назад" })).toBeDisabled();
    expect(screen.getByTestId("pagination")).toHaveAttribute("data-slot", "pagination");
  });

  it("позволяет переопределить класс снаружи", () => {
    render(() => <Pagination count={3} defaultPage={1} class="custom" data-testid="pagination" />);
    expect(screen.getByTestId("pagination").className).toContain("custom");
  });

  it("локализует подписи, включая скрытую у многоточия и номера страниц", () => {
    render(() => (
      <Pagination
        count={20}
        defaultPage={10}
        labels={{
          navigation: "Pagination",
          previous: "Previous",
          next: "Next",
          ellipsis: "More pages",
          page: (p) => `Page ${p}`,
        }}
      />
    ));

    expect(screen.getByRole("navigation", { name: "Pagination" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page 10" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("button", { name: "Page 1" })).toBeInTheDocument();
    // Многоточий в диапазоне два, и оба получают одну локализованную подпись.
    expect(screen.getAllByText("More pages")).toHaveLength(2);
    expect(screen.queryByText("Пропущенные страницы")).not.toBeInTheDocument();
  });

  it("переносит ряд и снимает маркеры списка, пришедшие от типографики", () => {
    render(() => <Pagination count={20} defaultPage={10} data-testid="pagination" />);

    const root = screen.getByTestId("pagination");
    // Список строит Kobalte, поэтому его вид задаётся селектором по потомку:
    // иначе `.prose` родителя вернул бы точки слева от номеров.
    expect(root.className).toContain("[&>ul]:list-none");
    expect(root.className).toContain("[&>ul]:p-0");
    expect(root.className).toContain("[&>ul]:flex-wrap");
  });
});

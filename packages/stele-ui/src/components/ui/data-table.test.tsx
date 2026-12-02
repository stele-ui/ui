import { createSignal } from "solid-js";
import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { DataTable, type DataTableColumn } from "./data-table";

type Model = { id: string; name: string; score: number };

const DATA: Model[] = [
  { id: "1", name: "Stele", score: 30 },
  { id: "2", name: "Rosherh", score: 10 },
  { id: "3", name: "Kobalte", score: 20 },
];

const COLUMNS: DataTableColumn<Model>[] = [
  { accessorKey: "name", header: "Модель" },
  { accessorKey: "score", header: "Голоса" },
];

const getRowId = (row: Model) => row.id;

describe("DataTable", () => {
  it("рендерит строки и шапку таблицы", () => {
    render(() => <DataTable data={DATA} columns={COLUMNS} getRowId={getRowId} />);

    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: /Модель/ })).toBeInTheDocument();
    // Подпись колонки скрыта только классами, поэтому имя ячейки ищем по вхождению.
    expect(screen.getByRole("cell", { name: /Rosherh/ })).toBeInTheDocument();
    expect(screen.getAllByRole("row")).toHaveLength(DATA.length + 1);
  });

  it("сортирует по клику и сообщает направление через aria-sort", () => {
    const { container } = render(() => (
      <DataTable data={DATA} columns={COLUMNS} getRowId={getRowId} />
    ));

    const head = screen.getByRole("columnheader", { name: /Модель/ });
    expect(head).toHaveAttribute("aria-sort", "none");

    fireEvent.click(screen.getByRole("button", { name: /Модель/ }));

    expect(head).toHaveAttribute("aria-sort", "ascending");
    const firstRow = container.querySelector("[data-slot=data-table-row]");
    expect(firstRow?.textContent).toContain("Kobalte");
  });

  it("выделяет строки чекбоксами", () => {
    const { container } = render(() => (
      <DataTable data={DATA} columns={COLUMNS} selectable getRowId={getRowId} />
    ));

    const checkbox = screen.getByRole("checkbox", { name: "Выбрать Строку 2" });
    fireEvent.click(checkbox);

    const rows = container.querySelectorAll("[data-slot=data-table-row]");
    expect(rows[1]).toHaveAttribute("data-state", "selected");
    expect(container.querySelector("[data-slot=data-table-pagination]")).toHaveTextContent(
      "Выбрано 1 из 3",
    );
  });

  it("листает страницы и отключает края", () => {
    const { container } = render(() => (
      <DataTable data={DATA} columns={COLUMNS} pageSize={2} getRowId={getRowId} />
    ));

    expect(container.querySelector("[data-slot=data-table-pagination]")).toHaveTextContent(
      "Страница 1 из 2",
    );
    expect(screen.getByRole("button", { name: "Предыдущая страница" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Следующая страница" }));

    expect(screen.getByRole("cell", { name: /Kobalte/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Следующая страница" })).toBeDisabled();
  });

  it("показывает пустое состояние и скелетон загрузки", () => {
    const { unmount } = render(() => (
      <DataTable data={[]} columns={COLUMNS} emptyMessage="Моделей нет" />
    ));
    expect(screen.getByText("Моделей нет")).toBeInTheDocument();
    unmount();

    const { container } = render(() => (
      <DataTable data={[]} columns={COLUMNS} loading loadingRows={2} />
    ));
    expect(container.querySelectorAll(".animate-pulse").length).toBeGreaterThan(0);
    expect(screen.queryByText("Ничего не найдено")).toBeNull();
  });

  it("разворачивает строки в карточки на мобильных и оставляет шапку для скринридера", () => {
    const { container } = render(() => (
      <DataTable data={DATA} columns={COLUMNS} getRowId={getRowId} class="custom" />
    ));

    expect(container.querySelector("[data-slot=data-table]")?.className).toContain("custom");
    expect(container.querySelector("thead")?.className).toContain("max-md:sr-only");
    expect(container.querySelector("[data-slot=table]")?.className).toContain("max-md:block");
    expect(container.querySelector("[data-slot=data-table-cell-label]")).toHaveTextContent("Модель");
    expect(container.querySelector("[data-slot=data-table-row]")?.className).toContain("max-md:");
  });

  it("пробрасывает произвольные атрибуты и рендерит caption с data-slot", () => {
    render(() => (
      <DataTable
        data={DATA}
        columns={COLUMNS}
        caption="Рейтинг за март"
        data-testid="models"
        aria-label="Модели"
      />
    ));

    expect(screen.getByTestId("models")).toHaveAttribute("aria-label", "Модели");
    expect(screen.getByText("Рейтинг за март")).toHaveAttribute("data-slot", "table-caption");
  });

  it("синхронизирует pageSize при динамическом изменении пропа", () => {
    const [size, setSize] = createSignal(2);
    const { container } = render(() => (
      <DataTable data={DATA} columns={COLUMNS} pageSize={size()} getRowId={getRowId} />
    ));

    expect(container.querySelectorAll("[data-slot=data-table-row]")).toHaveLength(2);
    setSize(1);
    expect(container.querySelectorAll("[data-slot=data-table-row]")).toHaveLength(1);
  });
});
